/* Module 4 · Beat Plans & Field Tracking */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const S = (P.S.bt = P.S.bt || { sel: null, mq: '', pb: { i: 0, playing: false }, rp: {}, log: [], cmp: {} });
  const hm = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.round(t % 60)).padStart(2, '0');
  const sm = (n, w = 14) => P.ic(n).replace('<svg ', `<svg style="width:${w}px;height:${w}px;vertical-align:-2px" `);
  const PLAN_ST = { published: ['Published', 'pos'], pending: ['Pending review', 'warn'], generated: ['Generated', 'info'], changes: ['Needs changes', 'crit'], unplanned: ['Unplanned', ''] };
  const V_ST = { done: ['Done', 'pos'], missed: ['Missed', 'crit'], skipped: ['Skipped', 'warn'], inprogress: ['In progress', 'info'], planned: ['Planned', ''], moved: ['Moved', ''] };
  const onDuty = (s) => s.att.status === 'in' || s.att.status === 'late';
  /* Beat Plans & Field (and its Field Activity map) shows the Manager’s own field team: ~48 SEs spread across the dark stores in scope
     (sample data · a Manager oversees about 50 SEs). The same set feeds the KPIs, issues, map, list and table so every count matches. */
  const TEAM_N = 48; let teamIds = null;
  const teamSet = () => { if (teamIds) return teamIds; const all = D.ses.slice().sort((a, b) => a.store.localeCompare(b.store) || a.id.localeCompare(b.id)); const n = all.length; teamIds = new Set();
    if (n <= TEAM_N) { all.forEach((s) => teamIds.add(s.id)); return teamIds; }
    for (let k = 0; k < TEAM_N; k++) teamIds.add(all[Math.floor(((k + 0.5) * n) / TEAM_N)].id);
    // keep the demo cases in the team (the Manager’s own profile SE and the SEs who checked out early), swapping out someone from the same store
    const must = all.filter((s) => s.isKaran || s.att.out);
    must.forEach((m) => { if (teamIds.has(m.id)) return; const out = all.find((x) => teamIds.has(x.id) && x.store === m.store && !must.includes(x)) || all.find((x) => teamIds.has(x.id) && !must.includes(x)); if (out) teamIds.delete(out.id); teamIds.add(m.id); });
    return teamIds; };
  const teamSes = () => P.ses((s) => teamSet().has(s.id));
  P.beatTeam = teamSes;

  /* ---------- plan helpers ---------- */
  const snapOf = (b) => b.visits.map((v) => ({ mech: v.mech, time: v.time, prio: v.prio }));
  function initPlan(b) {
    if (b._init) return b; b._init = true; b.snaps = {}; b.dirty = false;
    if (b.status !== 'published' && b.status !== 'unplanned') b.visits.forEach((v) => { if (v.source === 'AI' && v.status === 'planned') v.rec = 'suggested'; });
    const cur = snapOf(b);
    if (b.version > 1) { const v1 = cur.slice(0, -1); if (v1.length > 2) { const t = v1[0]; v1[0] = v1[1]; v1[1] = t; } b.snaps[1] = v1; if (!b.history.some((h) => h.v === 2)) b.history.push({ v: 2, at: '07:20', by: 'System', note: 'Regenerated after order cancellation' }); }
    b.snaps[b.version] = cur;
    return b;
  }
  const plan = (id) => initPlan(D.beats[id]);
  // beat plans are AI-owned (client, 12 Nov; brief, 16 Nov): no visit is ever “added by the Manager” and the CM never publishes · normalise the sample seed
  Object.values(D.beats || {}).forEach((b) => { (b.visits || []).forEach((v) => { if (v.source === 'Manager') v.source = 'AI'; }); b.history = (b.history || []).filter((h) => h.by === 'System'); });
  function retime(b) {
    let t = 9 * 60 + 30;
    b.visits.forEach((v) => {
      if (v.status === 'planned') { if (t < D.nowMin + 10 && b.visits.some((x) => x.status !== 'planned')) t = Math.max(t, D.nowMin + 10); t = Math.ceil(t / 5) * 5; v.tMin = t; v.time = hm(t); } else t = v.tMin;
      t += 40;
    });
  }
  function bump(b, note, by) {
    b.version++; b.history.push({ v: b.version, at: P.clock(), by: by || D.manager.name, note });
    b.snaps = b.snaps || {}; b.snaps[b.version] = snapOf(b);
    if (b.status === 'published') { b.ack = false; b.dirty = true; }
    if (b.status === 'unplanned' && b.visits.length) b.status = 'pending';
    P.log('Beat plan ' + D.seById[b.se].name + ': ' + note);
  }
  const lastOrder = (m) => (m.lastOrderDays == null ? 'Never' : P.daysAgo(m.lastOrderDays));
  const lastVisit = (m) => (m.lastVisitDays == null ? 'Never' : P.daysAgo(m.lastVisitDays));
  const plans = () => teamSes().map((s) => plan(s.id));

  /* ---------- shared field-rule helpers (also used by mod-interactions) ---------- */
  const toMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  // visit/call length in seconds · deterministic, so "under 60 s" vs "under 5 min" can be switched in settings
  P.ixDurSec = P.ixDurSec || ((i) => { if (i._ds != null) return i._ds; const r = D.seeded('ds' + i.id); i._ds = i.type === 'visit' && i.dur <= 2 && r() < 0.55 ? 28 + Math.floor(r() * 30) : Math.max(20, i.dur * 60 - Math.floor(r() * 45)); return i._ds; });
  P.isShortVisit = P.isShortVisit || ((i) => i.type === 'visit' && P.ixDurSec(i) < (P.cfg('short_visit') === 'lt60s' ? 60 : 300));
  P.shortVisitLabel = P.shortVisitLabel || (() => (P.cfg('short_visit') === 'lt60s' ? 'Short visit (< 60 s)' : 'Short visit (< 5 min)'));
  P.fmtDur = P.fmtDur || ((sec) => (sec < 60 ? sec + ' s' : Math.floor(sec / 60) + ' min' + (sec % 60 && sec < 600 ? ' ' + (sec % 60) + ' s' : '')));

  /* ---------- off-plan visits (visits done today that were not in the beat plan) ---------- */
  if (!D.offPlanBuilt) {
    D.offPlanBuilt = true; let n = 0;
    D.ses.forEach((s) => {
      if (!onDuty(s)) return; const r = D.seeded('off' + s.id); if (r() > 0.32) return;
      const inPlan = new Set(D.beats[s.id].visits.map((v) => v.mech));
      const cand = s.mechs.filter((id) => !inPlan.has(id)); const k = 1 + (r() < 0.3 ? 1 : 0);
      for (let j = 0; j < k && cand.length; j++) {
        const m = D.mechById[cand[Math.floor(r() * cand.length)]]; const t = 9 * 60 + 40 + Math.floor(r() * 55);
        const it = { id: 'VIS-9' + String(1000 + n++), type: 'visit', se: s.id, mech: m.id, store: s.store, city: s.city, cluster: s.cluster, day: 0, time: hm(t), dur: 4 + Math.floor(r() * 18), outcome: ['Order placed', 'Interested', 'Follow-up', 'Not interested'][Math.floor(r() * 4)], rec: r() < 0.6, flags: [], review: 'Not needed', gps: { acc: 8 + Math.floor(r() * 20), inRadius: true }, beat: null, order: null, conf: 0.8, offPlan: true };
        D.interactions.push(it); D.intById[it.id] = it;
      }
    });
  }
  const offPlan = (ids) => D.interactions.filter((i) => i.day === 0 && i.type === 'visit' && !i.beat && ids.has(i.se));

  /* ---------- our visit types → client tracker types (illustrative mapping, editable) ---------- */
  D.trackerTypes = D.trackerTypes || ['First order', 'Reactivation', 'Repeat order', 'Partnr switch', 'Add product line', 'Intro (transferred)', 'Service recovery', 'New customer', 'Other'];
  D.visitTypeMap = D.visitTypeMap || { first_order: 'First order', reactivation: 'Reactivation', repeat: 'Repeat order', partnr_switch: 'Partnr switch', add_line: 'Add product line', intro: 'Intro (transferred)', service_recovery: 'Service recovery', new_mechanic: 'New customer' };

  /* ================= Today’s execution · Field Activity map =================
     Base map: the same real map as Customers & Opportunities → Customer Coverage Map (pre-rendered OpenStreetMap tiles + place names
     that appear by zoom, P.osmBase in mod-geomap.js); the Census 2011 district outlines stay only if the tiles are not bundled.
     Team map: one small location marker per SE at their latest recorded location (sample data). SEs whose markers would overlap at the
     current zoom share one marker with a “+N” badge (N = the other SEs at that spot); zooming in separates them. Selecting an SE (list or
     marker) flies to the marker and opens the snapshot anchored to it; other markers stay where they are; no route on the team map.
     Track Activity: the same card switches to a tracking workspace (Live Tracking pattern: itinerary + planned vs recorded route + time
     scrubber). The recorded path only joins GPS points actually logged today (check-in, visit check-ins, latest ping); nothing is invented
     between them, and an SE with no GPS today gets the planned route only. */
  const STORE_LL = { 'DEL-OKH': [28.5311, 77.2762], 'DEL-ROH': [28.7366, 77.1132], 'DEL-DWK': [28.5823, 77.05], 'DEL-MYP': [28.6304, 77.129], 'DEL-SHD': [28.6735, 77.2894], 'NOI-63': [28.627, 77.379], 'NOI-18': [28.57, 77.326], GNO: [28.4744, 77.504], 'GZB-SBD': [28.674, 77.356], 'GZB-RJN': [28.685, 77.435], GGN: [28.472, 77.045], 'GGN-UV': [28.502, 77.085], 'GGN-SR': [28.41, 77.042], 'GGN-PV': [28.505, 77.03], 'FBD-NIT': [28.39, 77.3], 'FBD-BLB': [28.34, 77.32], SNP: [28.9931, 77.0151], MNS: [28.355, 76.938] };
  const CITY_LL = { DEL: [28.62, 77.2], NOI: [28.54, 77.39], GZB: [28.67, 77.44], GGN: [28.46, 77.03], FBD: [28.4, 77.31], SNP: [28.99, 77.02], MNS: [28.36, 76.94] };
  const clampU = (v) => Math.max(-8, Math.min(8, v));
  // schematic sample positions (x/y units ≈ 0.55 km, same scale as the planned-distance figures) → lat/lng around the SE’s dark store
  const posLL = (p, stId) => { const st = D.storeById[stId]; const b = STORE_LL[stId]; if (!st || !b || !p) return null; return [b[0] - clampU(p.y - st.y) * 0.55 / 111, b[1] + clampU(p.x - st.x) * 0.55 / 97.5]; };
  const kmLL = (a, b) => { const r = Math.PI / 180; const dA = (b[0] - a[0]) * r, dO = (b[1] - a[1]) * r; const h = Math.sin(dA / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dO / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
  const llKm = (lls) => lls.reduce((a, p, i) => (i ? a + kmLL(lls[i - 1], p) : 0), 0);
  const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const fmHM = (m) => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, '0')}m`;
  // one SE’s day on the map: planned stops (plan order), GPS records in time order and the latest recorded position
  function trk(s) {
    const NVTRK = !!(P.R && ((P.R.name === 'team' && P.R.q && P.R.q.nv === '1') || (P.R.name === 'beat' && P.R.arg))); /* 18 Nov: also the SE's beat plan page */ const mk = s.id + (NVTRK ? '|nv' : ''); // 18 Nov (My Team new): dark store pin near the first stop, so the map isn't zoomed out
    fresh3(); memo.trk = memo.trk || {}; if (memo.trk[mk]) return memo.trk[mk];
    const r = route(s.id); const e = ex(s); let home = STORE_LL[s.store] || CITY_LL[s.city] || [28.6, 77.2];
    const byV = new Map(r.stops.filter((p) => p.v && p.v.id).map((p) => [p.v.id, p]));
    // sample customer positions for the map: every stop sits inside the beat’s ONE locality (real street points of that area when the map
    // data is loaded), visited as a short loop; only the first and last legs connect to the dark store
    const rnd = D.seeded('trk' + s.id); const vs0 = e.vs.slice().sort((a, b) => a.tMin - b.tMin); const n = vs0.length;
    const bArea = (D.beats[s.id] || {}).area || e.area; const AR = window.PGEO_META && window.PGEO_META.areas && window.PGEO_META.areas[s.city + '|' + bArea];
    const ctr = AR ? AR.ll : [home[0] + (rnd() - 0.5) * 0.025, home[1] + (rnd() - 0.5) * 0.03];
    const kmTo = (p) => kmLL(ctr, p); let cand = AR && AR.p && AR.p.length ? AR.p.filter((p) => kmTo(p) <= 0.9) : [];
    if (cand.length < n) cand = AR && AR.p ? AR.p.slice().sort((a, b) => kmTo(a) - kmTo(b)).slice(0, Math.max(n * 3, 30)) : [];
    const pts = []; const used = new Set();
    for (let k = 0; k < n; k++) { let p = null; for (let tries = 0; tries < 40 && cand.length; tries++) { const q = Math.floor(rnd() * cand.length); if (!used.has(q) && pts.every((x) => kmLL(x, cand[q]) > 0.12)) { used.add(q); p = cand[q]; break; } }
      if (!p) { const a = rnd() * Math.PI * 2, r = 0.15 + rnd() * 0.6; p = [ctr[0] + (r * Math.sin(a)) / 111, ctr[1] + (r * Math.cos(a)) / 97.5]; } pts.push([p[0], p[1]]); }
    // order as a loop: start with the stop nearest the dark store, then go round the area centre
    const ang = (p) => Math.atan2(p[0] - ctr[0], p[1] - ctr[1]); const sorted = pts.slice().sort((a, b) => ang(a) - ang(b));
    const s0 = sorted.reduce((bi, p, k) => (kmLL(home, p) < kmLL(home, sorted[bi]) ? k : bi), 0); const loop = sorted.slice(s0).concat(sorted.slice(0, s0));
    if (NVTRK && loop.length && kmLL(home, loop[0]) > 1.2) { const a = loop[0], c = ctr; const dx = a[0] - c[0], dy = a[1] - c[1], d = Math.hypot(dx, dy) || 1; home = [a[0] + (dx / d) * 0.004, a[1] + (dy / d) * 0.0045]; } // ~0.5 km outside the loop, beside the first stop
    const at = (f, j, i) => loop[i] || ctr;
    const stops = vs0.map((v, i) => {
      const m = D.mechById[v.mech]; const p = byV.get(v.id) || {}; const it = v.interaction ? D.intById[v.interaction] : null;
      const dur = it ? Math.max(1, Math.round((P.ixDurSec ? P.ixDurSec(it) : (it.dur || 0) * 60) / 60)) : null;
      return { n: i + 1, v, m, ll: at(0, 0, i), it, t: it ? toMin(it.time) : null, dur, gpsOff: !!p.gpsOff };
    });
    const off = r.stops.filter((p) => p.offPlan && p.it).map((p) => { const t = toMin(p.it.time); const near = stops.slice().sort((a, b) => Math.abs((a.t != null ? a.t : a.v.tMin) - t) - Math.abs((b.t != null ? b.t : b.v.tMin) - t))[0]; const b0 = near ? near.ll : home;
      return { m: p.m, it: p.it, t, ll: [b0[0] + (rnd() - 0.5) * 0.008, b0[1] + (rnd() - 0.5) * 0.009] }; });
    const on = onDuty(s) && !!s.att.time; const ci = on ? toMin(s.att.time) : null; const rec = [];
    if (on) rec.push({ t: ci, ll: home, l: 'Check-in at ' + ((D.storeById[s.store] || {}).short || 'dark store') });
    stops.forEach((x) => { if (x.it && (x.v.status === 'done' || x.v.status === 'inprogress')) rec.push({ t: x.t, ll: x.ll, l: x.m.name, st: x }); });
    off.forEach((x) => rec.push({ t: x.t, ll: x.ll, l: x.m.name + ' (unplanned visit)', off: x }));
    rec.sort((a, b) => a.t - b.t);
    let cur = null;
    if (on && s.act.gpsAgo != null) {
      const last = rec[rec.length - 1]; const out = s.att.out ? toMin(s.att.out) : null;
      const tL = Math.max(last.t, out != null ? out : D.nowMin - s.act.gpsAgo);
      const ip = stops.find((x) => x.v.status === 'inprogress'); const nx = stops.find((x) => x.v.status === 'planned');
      let ll = last.ll; let l = out != null ? 'Checked out near ' + last.l : 'Near ' + last.l;
      if (out == null) { if (s.act.status === 'visit' && ip) { ll = ip.ll; l = 'At ' + ip.m.name; } else if (s.act.status === 'store') { ll = home; l = 'At the dark store'; } else if (s.act.status === 'travel' && nx) { ll = lerp(last.ll, nx.ll, 0.5); l = 'Travelling towards ' + nx.m.name; } }
      if (tL > last.t || ll !== last.ll) rec.push({ t: Math.max(tL, last.t + 1), ll, l, ping: 1 });
      cur = rec[rec.length - 1];
    }
    const res = { s, e, home, stops, off, rec, cur, ci, plannedKm: llKm([home].concat(stops.map((x) => x.ll))), recKm: cur && rec.length > 1 ? llKm(rec.map((x) => x.ll)) : null };
    (memo.trk = memo.trk || {})[mk] = res; return res; // the memo can be reset mid-build (fresh3 after 400 ms): recreate it rather than crash
  }
  const llOf = (s) => { const t = trk(s); return t.cur ? t.cur.ll : posLL(s.pos, s.store); };
  P.bxLL = llOf;
  const stale = (s) => s.act.gpsAgo == null || s.act.gpsAgo > 30;
  const locTxt = (s) => (s.att.out ? 'Checked out ' + s.att.out : 'Location ' + P.ago(s.act.gpsAgo));
  const MF2 = [['all', 'All', () => true], ['visit', 'On visit', (s) => onDuty(s) && s.act.status === 'visit'], ['call', 'Calling', (s) => onDuty(s) && s.act.status === 'call'], ['travel', 'Travelling', (s) => onDuty(s) && s.act.status === 'travel'], ['store', 'At dark store', (s) => onDuty(s) && s.act.status === 'store'], ['behind', 'Behind schedule', (s) => xSt(s)[0] === 'Behind schedule' || (xSt(s)[0] === 'Not started' && xSt(s)[1] === 'crit')], ['stale', 'No recent location', (s) => onDuty(s) && stale(s)], ['nci', 'Not checked in', (s) => s.att.status === 'nci']];
  P.C.bxMfC = (v) => { X.mf = v; };
  const LCOL = { visit: '#5cb88e', call: '#3d63b8', travel: '#9db7ec', store: '#8a93a6', idle: '#efa266', done: '#5b6475', offline: '#a3acc4' };
  const whyAttn = (s) => { const e = ex(s); return e.prOD ? `${e.prOD} priority visit${e.prOD === 1 ? '' : 's'} past planned time` : e.st[0] === 'Behind schedule' ? 'Behind schedule' : s.att.status === 'nci' ? 'Not checked in · visits due' : ''; };
  const onMapOK = (s) => onDuty(s) && s.act.gpsAgo != null && !!trk(s).cur;
  function bxLive(ses, sw) {
    // Map and Table share one set of filters: Status, Activity and the search text (switching views keeps them)
    const q = ((P.S.t['bx-exec'] || {}).q || '').toLowerCase(); const { Q, qf } = bxExecRows(ses);
    const list = bxExecRows(ses).rows.filter((s) => !q || (s.name + ' ' + s.id + ' ' + P.storeName(s.store)).toLowerCase().includes(q)).sort(tierSort);
    if (X.sel && !D.seById[X.sel]) X.sel = null;
    if (X.trk && !D.seById[X.trk]) X.trk = null;
    LV.rows = list;
    if (X.trk && X.trkAt === 'beat') return bxTrack(D.seById[X.trk]);
    // list order: critical first (red wash), then needs attention (amber line), then progressing normally · each flagged card says the broad status and the reason
    const li = list.slice(0, 150).map((s, ix) => { const e = ex(s); const tr = tierOf(s); const cs = caseOf(s); const at = tr === 0 && ix < 2; /* 16 Nov comment: only the 2 most critical cards are red */ const on = X.sel === s.id;
      const nogps = onDuty(s) && gpsNone(s);
      const act = onDuty(s) ? (nogps ? 'Location unavailable' : (P.ACT[s.act.status] || ['—'])[0]) : ATTX[s.att.status] || '—';
      const loc = !onDuty(s) ? '' : s.act.gpsAgo == null ? 'Location unavailable' : locTxt(s);
      // Card (design-system §6.31): name + status as the heading, visits done vs due with a pace-coloured bar, dark store muted; location only when stale (rest on hover)
      const pace = e.due ? (e.done + (e.inprog || 0)) / e.due : null; const flag = tr < 2; // 16 Nov user: ONE colour logic per card · red wash ⇒ red number/bar/warning; flagged without the wash ⇒ amber; only unflagged cards can be green
      const tone = at ? 'bad' : flag ? 'wn' : pace == null ? 'nt' : pace >= 0.9 ? 'ok' : 'wn';
      const stTone = onDuty(s) ? (nogps ? 'off' : s.act.status === 'idle' ? 'wn' : s.act.status === 'visit' ? 'ok' : 'nt') : (s.att.status === 'nci' || s.att.status === 'absent' ? 'bad' : 'off');
      return `<div role="button" tabindex="0" class="bx-li bx-c ${on ? 'on' : ''} ${at ? 'attn' : ''}" data-act="bxSel" data-se="${s.id}" id="bxli-${s.id}" title="${esc([P.storeName(s.store), loc].filter(Boolean).join(' · '))}">
        <span class="bx-c1">${P.av(s.name, s.photo, 'sm bx-cav')}<b>${esc(s.name)}</b><span class="bx-st ${stTone}"><i></i>${esc(act)}</span></span>
        ${e.planned ? `<span class="bx-c2"><span class="bx-cv ${tone}"><b class="num">${e.done}</b><small>/${e.planned} visits</small></span><span class="bx-cbar"><i class="${tone}" style="width:${Math.min(100, e.done / e.planned * 100).toFixed(0)}%"></i>${e.due ? `<em style="left:${Math.min(100, e.due / e.planned * 100).toFixed(0)}%" title="Due by now: ${e.due}"><span class="bx-dl">${e.due} due</span></em>` : ''}</span></span>` : '<span class="bx-c2 bx-cnone">No beat plan today</span>'}
        <span class="bx-c3">${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}${loc && stale(s) ? ` · <span class="st">${esc(loc)}</span>` : ''}</span>
        ${tr < 2 ? `<span class="r4 ${at ? '' : 'wn'}">${P.ic(cs ? 'alert' : 'pin').replace('<svg ', '<svg style="width:12px;height:12px;flex:none" ')}${cs ? `<span title="${esc(cs.broad + ' · ' + cs.reason)}">${esc(String(cs.reason).replace(/^(Not checked in|Absent|Not started|Behind schedule)\s*[—·-]\s*/i, '').replace(/^./, (c) => c.toUpperCase()))}</span>` : `<span><b>${esc(gpsNone(s) ? 'Location unavailable' : 'Location out of date')}</b> · ${esc(gpsNone(s) ? 'no GPS recorded · activity unknown' : 'last GPS fix ' + P.ago(s.act.gpsAgo))}</span>`}</span>` : ''}
        ${`<span class="bx-cact" data-stop="1"><button class="btn xs icon" data-act="call" data-se="${s.id}" title="Call SE" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button class="btn xs icon" data-act="modal" data-n="nudge" data-ses="${s.id}" title="Send nudge" aria-label="Send nudge to ${esc(s.name)}">${P.ic('send')}</button></span>`}</div>`; }).join('') /* 16 Nov comment: Call + Send nudge icons on each Field Activity card */;
    const qv = (P.S.t['bx-exec'] || {}).q || ''; const qOpen = X.tsq || qv;
    const srch = qOpen ? `<label class="ts13-q bx-sq">${P.ic('search')}<span class="sr">Search SEs</span><input id="tq-bx-exec" data-in="tq" data-t="bx-exec" value="${esc(qv)}" placeholder="Search SE or ID"></label>` : `<button class="btn sm icon" data-act="bxTsq" title="Search SEs" aria-label="Search SEs">${P.ic('search')}</button>`;
    const dds = `${P.ddF('bxqf', 'Status', Q.map(([k, l, fn]) => [k, l, ses.filter(fn).length]), qf[0], 'bxQfC', { on: qf[0] !== 'all' })}${P.ddF('bxaf', 'Activity', XACF.map(([k, l]) => [k, l, k === 'all' ? ses.length : ses.filter((s) => afOK(s, k)).length]), X.af || 'all', 'bxAfC', { on: X.af && X.af !== 'all' })}`;
    const onMap = list.filter(onMapOK).length;
    return `<section class="card bx-live"><div class="bx-th"><div><h3>Field Activity</h3></div><span class="sp"></span><div class="bx-ctl">${srch}${dds}${sw}</div></div>
      <div class="bx-lg"><div class="bx-ll">${li || P.empty('No SEs match', 'Change the filter or search.', 'users')}${list.length > 150 ? `<div class="note">Showing 150 of ${list.length} · search to narrow.</div>` : ''}</div><div class="bx-lmap" id="bx-lmap-slot"></div></div></section>`;
  }
  // the same Field Activity map on My Team · Attendance & availability: rows = that list; tracking opens in place there too
  P.bxMapSlot = (rows) => { LV.rows = rows || []; return '<div class="bx-lmap" id="bx-lmap-slot"></div>'; };
  P.bxTrackHtml = (id) => { const s = D.seById[id]; return s ? bxTrack(s) : ''; };
  P.bxOnMap = (s) => onMapOK(s);
  P.A.bxMqO = () => { X.mqOpen = true; setTimeout(() => { const i = document.getElementById('bx-mq'); if (i) i.focus(); }, 30); };

  /* ---------- Track Activity workspace (in the same card; Live Tracking pattern) ---------- */
  const trT = (t) => (X.tt != null && t.cur ? Math.min(X.tt, t.cur.t) : null); // playback time, null = latest
  // status of each planned visit at playback time T (null = latest, which also shows missed / skipped / overdue)
  function trSt(t, T) {
    const rec = (x) => x.it && x.t != null && (T == null || x.t <= T);
    const nx = t.stops.find((x) => !rec(x) && (T != null || (x.v.status !== 'missed' && x.v.status !== 'skipped')));
    return t.stops.map((x) => {
      if (rec(x)) { if (T == null ? x.v.status === 'inprogress' : T < x.t + (x.dur || 0)) return ['Current', 'info', 'cur']; return ['Completed', 'pos', 'done']; }
      if (T == null) { if (x.v.status === 'missed' && D.nowMin >= END) return ['Missed', 'crit', 'miss']; if (x.v.status === 'skipped') return ['Skipped', 'warn', 'skip']; if (isOD(x.v)) return ['Overdue', 'crit', 'od']; } // overdue isn't missed until the field day ends
      return x === nx ? ['Next', 'next', 'next'] : ['Upcoming', '', 'up'];
    });
  }
  const TRC = { done: '#5cb88e', cur: '#9db7ec', next: '#9db7ec', up: '#c4ccd9', od: '#e3827a', miss: '#e3827a', skip: '#efa266' }; // 17 Nov user: a planned stop that hasn't happened is grey, never the dark blue of recorded activity
  // playback bar (Field Activity tracking and the individual beat plan page share it)
  function trkBar(s, t, T) {
    let bar;
    if (t.ci != null && t.cur) {
      const t0 = t.ci, t1 = t.cur.t, tv = T == null ? t1 : T; const pc = (m) => Math.max(0, Math.min(100, ((m - t0) / Math.max(1, t1 - t0)) * 100)).toFixed(1);
      const at = t.rec.filter((x) => x.t <= tv).slice(-1)[0];
      bar = `<div class="bx-mbar bx-tkb" data-stop="1"><button class="btn sm icon ${X.tplay ? '' : 'dark'}" data-act="bxTplay" title="${X.tplay ? 'Pause' : 'Play the day'}" aria-label="${X.tplay ? 'Pause' : 'Play the day'}">${P.ic(X.tplay ? 'pause' : 'play')}</button>
        <div class="tl"><span>${hm(t0)}</span><div class="tr"><div class="fill" style="width:${pc(tv)}%"></div>${t.rec.map((x) => `<i style="left:${pc(x.t)}%" title="${esc(x.l)} · ${hm(x.t)}"></i>`).join('')}<b class="now ${T == null ? '' : 'pb'}" style="left:${pc(tv)}%"><em>${hm(tv)}</em></b><input type="range" min="${t0}" max="${t1}" step="1" value="${tv}" data-ch="bxTt" aria-label="Move through today’s recorded activity"></div><span>${hm(t1)}</span></div>
        <div class="md">${T == null ? `<span class="bx-pill pos"><i class="lv"></i>Latest · ${hm(t1)}</span>` : `<span class="bx-pill warn">Playback · ${hm(tv)}</span><button class="linkbtn" data-act="bxTtNow">Back to latest</button>`}</div>
        <div class="at">${T == null ? `Latest recorded position: ${esc(at ? at.l : '—')} · ${hm(t1)}` : `Position at the last GPS record before ${hm(tv)}: ${esc(at ? at.l : '—')} (${at ? hm(at.t) : '—'})`}</div></div>`;
    } else bar = `<div class="bx-mbar bx-tkb na" data-stop="1">${P.ic('info')}<span><b>No GPS recorded today</b> · ${esc(ATTX[s.att.status] || 'No location yet')}. Showing the planned route only · playback needs recorded locations.</span></div>`;
    return bar;
  }
  function bxTrack(s) {
    const t = trk(s); const e = t.e; const T = trT(t); const sts = trSt(t, T); const live = !t.cur ? null : t.cur;
    const sto = P.storeName(s.store).replace(/ \(.*\)/, '');
    const act = onDuty(s) ? (P.ACT[s.act.status] || ['—'])[0] : ATTX[s.att.status] || '—';
    const tEnd = t.cur ? t.cur.t : null; const inField = t.ci != null && tEnd != null ? tEnd - t.ci : null;
    const tile = (l, v, sub, x) => `<div class="bx-tkt ${x || ''}"><span>${l}</span><b>${v}</b>${sub ? `<em>${sub}</em>` : ''}</div>`;
    // short, decision-oriented tiles: the number + one comparison
    const pctOf = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—');
    const tiles = tile('Planned', `${t.plannedKm.toFixed(1)} km`, `${t.stops.length} stops`)
      + tile('Travelled', t.recKm != null ? `${t.recKm.toFixed(1)} km` : '—', /* 24 Nov user: no ≈ sign */ t.recKm != null ? `${pctOf(t.recKm, t.plannedKm)} of plan` : 'No GPS today', t.recKm != null ? (t.recKm < 0.05 && t.plannedKm ? 'zero' : '') : 'na')
      + tile('In field', inField != null ? fmHM(inField) : '—', t.ci != null ? (s.att.out ? `Out at ${esc(s.att.out)}` : `Since ${esc(s.att.time)}`) : esc(ATTX[s.att.status] || 'Not checked in'))
      + tile('Visits', `${e.done}<i>/${e.planned}</i>`, e.remain ? `Still to visit · ${e.remain}` : 'All done', e.planned && !e.done ? 'zero' : '')
      + tile('Priority', `${e.prDone}<i>/${e.pr}</i>`, e.prOD ? `<span class="neg">${e.prOD} overdue</span>` : e.pr - e.prDone ? `Still to visit · ${e.pr - e.prDone}` : 'All done', e.pr && !e.prDone ? 'zero' : '')
      + tile('Now', esc(act), live ? (s.att.out ? 'Day ended' : esc(P.ago(s.act.gpsAgo))) : 'No location');
    const cards = t.stops.map((x, i) => { const st = sts[i]; const on = X.tv === x.v.id; const m = x.m;
      return `<div class="bx-ic bx-tkc ${st[2] === 'done' ? 'pos' : st[2] === 'next' ? 'next' : st[2] === 'cur' ? 'cur' : st[2] === 'miss' || st[2] === 'od' ? 'bad' : ''} ${on ? 'on' : ''}" data-act="bxTv" data-id="${x.v.id}" id="bxtv-${x.v.id}" role="button" tabindex="0">
        <span class="tt2 num">${esc(x.v.time)}</span><span class="ck" style="--c:${TRC[st[2]]}">${st[2] === 'done' ? sm('check', 14) : st[2] === 'miss' ? sm('x', 13) : ''}</span>
        <div class="b"><div class="tt"><b class="nm">${esc(m.name)}</b><span class="sx ${st[1]}">${st[0]}</span></div>
          <div class="ds">${esc(x.v.objective || VTL(x.v.type))} · ${esc(locM(m))}${x.v.prio === 'High' ? ' · <em>Priority</em>' : ''}</div>${x.v.why ? `<div class="ds">${esc(x.v.why)}</div>` : ''}</div></div>`; }).join(''); // 16 Nov user reference: planned visits as a vertical timeline
    const doneN = sts.filter((x) => x[2] === 'done').length;
    const bar = trkBar(s, t, T);
    return `<section class="card bx-live bx-trk"><div class="bx-tkh">
        <button class="btn sm icon bx-back" data-act="bxTrkX" title="Back to team map" aria-label="Back to team map">${sm('left', 16)}</button>
        <div class="who">${P.av(s.name, s.photo, '')}<div><b>${esc(s.name)}</b><span>${esc(sto)} · ${pill(s)}${(() => { const ph = pill(s); return ph.includes('>' + esc(act) + '<') ? '' : `<span class="bx-pill info">${esc(act)}</span>`; })()}</span></div></div>
        <span class="sp"></span><div class="a"><button class="btn sm icon" data-act="call" data-se="${s.id}" title="Call" aria-label="Call">${P.ic('phone')}</button><button class="btn sm icon" ${nAttr(s)} title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button><a class="btn sm" href="${P.L.se(s.id)}">View Profile</a><a class="btn sm" href="${P.L.beat(s.id)}">Beat plan calendar</a></div></div>
      <div class="bx-tkg"><aside class="bx-tkl">${bhBox(s)}<div class="bx-tkst"><div class="h"><b>Activity summary</b><span>Today · updated ${esc(live ? hm(live.t) : D.nowL)}</span></div><div class="g">${tiles}</div></div>
        <div class="bx-tkvh"><b>Planned visits</b><span>${t.stops.length} stops · ${doneN} completed${T == null ? '' : ' by ' + hm(T)}</span></div>
        <div class="bx-tkv">${cards || P.empty('No beat plan today', isUnav(s) ? UNAV[s.att.status] : 'Nothing was planned.', 'route')}</div></aside>
        <div class="bx-tkm"><div class="bx-lmap" id="bx-lmap-slot"></div>${bar}</div></div></section>`;
  }
  let tpTimer = null;
  const stopPlay = () => { X.tplay = false; if (tpTimer) { clearInterval(tpTimer); tpTimer = null; } };
  P.A.bxTrk = (d) => { if (LV.map && !X.trk) LV.saved = { c: LV.map.getCenter(), z: LV.map.getZoom() }; stopPlay(); X.trk = d.se; X.trkAt = P.R && P.R.name === 'team' ? 'team' : 'beat'; X.sel = d.se; X.tv = null; X.tt = null; LV.trkFit = null; if (LV.map) LV.map.closePopup();
    setTimeout(() => { const c = document.querySelector('.bx-trk'); if (c && c.getBoundingClientRect().top < 70) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };
  P.A.bxTrkX = () => { stopPlay(); X.trk = null; X.tv = null; X.tt = null; LV.back = true; };
  P.A.bxTv = (d) => { X.tv = X.tv === d.id ? null : d.id; LV.panTv = X.tv; };
  P.A.bxTvx = () => { X.tv = null; };
  P.C.bxTt = (v) => { stopPlay(); const s = D.seById[X.trk]; const t = s && trk(s); X.tt = t && t.cur && +v >= t.cur.t ? null : +v; };
  P.A.bxTtNow = () => { stopPlay(); X.tt = null; };
  P.A.bxTplay = () => {
    if (X.tplay) { stopPlay(); return; }
    const s = D.seById[X.trk]; const t = s && trk(s); if (!t || !t.cur || t.ci == null) return;
    X.tplay = true; if (X.tt == null || X.tt >= t.cur.t) X.tt = t.ci;
    const step = Math.max(3, Math.round((t.cur.t - t.ci) / 70));
    tpTimer = setInterval(() => { if (!X.tplay || !X.trk || !document.getElementById('bx-lmap-slot')) { stopPlay(); return; } const t2 = trk(D.seById[X.trk]); if (!t2.cur) { stopPlay(); return; }
      X.tt += step; if (X.tt >= t2.cur.t) { X.tt = null; stopPlay(); } P.render(); }, 380);
  };

  /* ---------- the Leaflet map (one instance, moved between the team view and the tracking workspace) ---------- */
  const LV = { host: null, map: null, layers: {}, sig: '', fitted: false, markers: {}, tmk: {} };
  const PIN = (h, cls, sz, a) => window.L.divIcon({ className: cls, html: h, iconSize: [sz, sz], iconAnchor: a || [sz / 2, sz / 2] });
  function lvEnsure(slot) {
    if (LV.map || !window.L || !window.PGEO) return !!LV.map; const L = window.L;
    const host = document.createElement('div'); host.className = 'bx-lmh';
    host.innerHTML = `<div class="bx-lmm"></div><div class="gm-zoom bx-gz"><button type="button" class="btn sm icon" data-lv="in" aria-label="Zoom in" title="Zoom in">+</button><button type="button" class="btn sm icon" data-lv="out" aria-label="Zoom out" title="Zoom out">−</button><button type="button" class="btn sm icon" data-lv="all" aria-label="Fit to view" title="Fit to view">⤢</button></div>
      <div class="bx-lmk"><span><i style="background:${LCOL.visit}"></i>On visit</span><span><i style="background:${LCOL.call}"></i>Calling</span><span><i style="background:${LCOL.travel}"></i>Travelling</span><span><i style="background:${LCOL.store}"></i>At store</span><span><i style="background:${LCOL.idle}"></i>Idle</span><span><i class="o"></i>Location older than 30 min</span><span><i class="a"></i>Needs attention</span></div>
      <div class="bx-tlg"><span><i class="ln pl"></i>Planned route</span><span><i class="ln ac"></i><i class="gf"></i>Recorded GPS (fixes joined)</span><span><i class="ln rm"></i>Remaining route (planned)</span><span><i class="d" style="background:${TRC.done}"></i>Completed</span><span><i class="d" style="background:${TRC.cur}"></i>Current</span><span><i class="d" style="background:${TRC.next}"></i>Next</span><span><i class="d" style="background:${TRC.up}"></i>Upcoming</span><span><i class="d" style="background:${TRC.miss}"></i>Overdue / missed</span><span><i class="dia"></i>Unplanned visit</span></div>
      <div class="bx-lms">Boundaries: Census 2011</div>`;
    LV.host = host; slot.appendChild(host); const el = host.querySelector('.bx-lmm');
    const map = L.map(el, { zoomControl: false, attributionControl: false, minZoom: 9, maxZoom: 17, zoomSnap: 0.25, wheelPxPerZoomLevel: 90 }); LV.map = map; map.setView([28.6, 77.2], 9.75);
    map.createPane('base'); map.createPane('trkl').style.zIndex = 450; map.createPane('pts').style.zIndex = 620; map.createPane('trkp').style.zIndex = 630;
    // fallback base (until / unless the real map tiles load): NCR districts (real boundaries) and city labels
    const base = L.layerGroup().addTo(map);
    window.PGEO.ncr.forEach((d) => { const ll = d.p.map((r) => [r.map(([x, y]) => [y, x])]); L.polygon(ll, { pane: 'base', fillRule: 'nonzero', color: '#ffffff', weight: 1.4, fillColor: d.c ? '#e6ebf5' : '#f3f4f7', fillOpacity: 1, interactive: false }).addTo(base); });
    Object.entries(CITY_LL).forEach(([k, ll]) => { const c = D.cityById[k]; if (c) L.marker(ll, { pane: 'base', interactive: false, icon: L.divIcon({ className: 'bx-lml', html: `<span>${esc(c.name)}</span>`, iconSize: [120, 16], iconAnchor: [60, 8] }) }).addTo(base); });
    // the real base map shared with Customers & Opportunities → Customer Coverage Map
    if (P.osmBase) P.osmBase(map).then(() => { map.removeLayer(base); LV.sig = ''; LV.trkFit = null; memo.t = 0; setTimeout(() => P.render(), 0); host.classList.add('osm'); host.querySelector('.bx-lms').innerHTML = 'Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'; }).catch(() => { /* tiles not bundled: keep the outline base */ });
    LV.layers.stores = L.layerGroup().addTo(map);
    D.stores.forEach((st) => { const ll = STORE_LL[st.id]; if (ll) L.marker(ll, { pane: 'base', icon: PIN('<i></i>', 'bx-lmst', 10) }).bindTooltip(`Dark store · ${esc(st.short)}`, { direction: 'top', className: 'bx-ltt' }).addTo(LV.layers.stores); });
    LV.layers.pts = L.layerGroup().addTo(map); LV.layers.trk = L.layerGroup().addTo(map);
    host.addEventListener('click', (e) => {
      const z = e.target.closest('[data-lv]'); if (z) { e.preventDefault(); e.stopPropagation(); const v = z.dataset.lv; if (v === 'in') map.zoomIn(); else if (v === 'out') map.zoomOut(); else if (LV.trkOn) lvFitTrk(true); else { X.sel = null; map.closePopup(); P.render(); lvFitAll(true); } return; }
      const b = e.target.closest('[data-bxa]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const d = Object.assign({}, b.dataset); const act = d.bxa; delete d.bxa;
      if (act === 'close') { X.sel = null; map.closePopup(); P.render(); return; }
      if (P.A[act]) { P.A[act](d); P.render(); }
    }, true);
    map.on('zoomend', () => { if (!LV.trkOn) lvDraw(); });
    // closing a visit snapshot on the map (map click / ✕) also clears the highlight in the visit list
    map.on('popupclose', () => { if (LV.drawing || !LV.trkOn || !X.tv) return; X.tv = null; P.render(); });
    return true;
  }
  function lvFitAll(anim) { const pts = LV.rows.filter(onMapOK).map(llOf).filter(Boolean); if (pts.length) LV.map.fitBounds(window.L.latLngBounds(pts).pad(0.08), { padding: [30, 30], maxZoom: 13, animate: !!anim }); }
  function lvFitTrk(anim) { const s = D.seById[X.trk]; if (!s) return; const t = trk(s); const pts = [t.home].concat(t.stops.map((x) => x.ll), t.rec.map((x) => x.ll), t.off.map((x) => x.ll));
    LV.map.fitBounds(window.L.latLngBounds(pts), { paddingTopLeft: [60, 90], paddingBottomRight: [80, 150], maxZoom: 15.5, animate: !!anim, duration: 0.6 }); } /* 24 Nov user: the current-location pin and its label are always inside the map */
  function lvDraw(zoomOnly) {
    const map = LV.map; if (!map) return; LV.drawing = true;
    try {
      LV.host.classList.toggle('trk', !!LV.trkOn);
      if (LV.trkOn) { LV.layers.pts.clearLayers(); LV.markers = {}; if (map.hasLayer(LV.layers.stores)) map.removeLayer(LV.layers.stores); lvDrawTrk(D.seById[X.trk]); return; }
      LV.layers.trk.clearLayers(); LV.tmk = {}; const stOn = map.getZoom() >= 12; if (stOn && !map.hasLayer(LV.layers.stores)) LV.layers.stores.addTo(map); if (!stOn && map.hasLayer(LV.layers.stores)) map.removeLayer(LV.layers.stores); // dark stores only once zoomed in (keeps the overview clean)
      lvDrawTeam(zoomOnly);
    } finally { LV.drawing = false; }
  }
  function lvDrawTeam(zoomOnly) {
    const L = window.L, map = LV.map; const g = LV.layers.pts; g.clearLayers(); LV.markers = {};
    const z = map.getZoom(); const rows = LV.rows.filter(onMapOK).map((s) => { const ll = llOf(s); return { s, ll, p: map.project(ll, z) }; });
    // group markers that would overlap at this zoom (seeded by the most urgent SE; only groups of 3+ get a badge); the selected SE is always drawn on its own
    const R = z >= 16 ? 0 : 24; const groups = [];
    rows.filter((x) => x.s.id !== X.sel).sort((a, b) => attn(b.s) - attn(a.s) || a.s.id.localeCompare(b.s.id)).forEach((x) => { const gg = R ? groups.find((q) => q.p.distanceTo(x.p) < R) : null; if (gg) gg.xs.push(x); else groups.push({ p: x.p, ll: x.ll, xs: [x] }); });
    const one = (s, ll) => { const sel = X.sel === s.id; const c = LCOL[s.act.status] || '#8a93a6'; const at = attn(s);
      const m = L.marker(ll, { pane: 'pts', zIndexOffset: sel ? 1000 : at ? 200 : 0, icon: PIN(`<span class="${stale(s) ? 'st' : ''}" style="--c:${c}">${sel ? `<img src="${P.avSrc(s.name, s.photo)}" alt="">` : ''}</span>${at ? '<em></em>' : ''}`, 'bx-lpt' + (sel ? ' sel' : ''), sel ? 28 : 14) }).addTo(g);
      if (!sel) m.bindTooltip(`<b>${esc(s.name)}</b><br>${esc((P.ACT[s.act.status] || ['—'])[0])} · ${esc(locTxt(s).toLowerCase())}`, { direction: 'top', offset: [0, -6], className: 'bx-ltt' });
      m.on('click', () => { X.sel = s.id; X.fly = s.id; P.render(); });
      LV.markers[s.id] = m; };
    groups.forEach((gp) => {
      if (gp.xs.length < 3) { gp.xs.forEach((x) => one(x.s, x.ll)); return; } // only 3+ SEs at one spot are grouped (badge “+2” or more); a pair stays as two pins
      const n = gp.xs.length; const lead = gp.xs[0].s;
      const m = L.marker(gp.ll, { pane: 'pts', zIndexOffset: 300, icon: PIN(`<span style="--c:${LCOL[lead.act.status] || '#8a93a6'}"></span><b>+${n - 1}</b>`, 'bx-lgp', 14) }).addTo(g);
      m.bindTooltip(`<b>${n} SEs here</b><br>${gp.xs.slice(0, 5).map((x) => esc(x.s.name)).join(', ')}${n > 5 ? ` +${n - 5} more` : ''}<br><i>Select to zoom in and separate</i>`, { direction: 'top', offset: [0, -14], className: 'bx-ltt' });
      m.on('click', () => { const b = L.latLngBounds(gp.xs.map((x) => x.ll)); const tz = Math.min(15.5, Math.max(map.getBoundsZoom(b.pad(0.6)), z + 1.5)); map.flyTo(b.getCenter(), tz, { duration: 0.6 }); });
    });
    if (X.sel) { const s = D.seById[X.sel]; const x = rows.find((r) => r.s.id === X.sel); if (x) one(s, x.ll); }
    if (X.sel && !zoomOnly) lvPopup(D.seById[X.sel]); // 16 Nov user: selecting a card always opens its map card (centred when the SE has no location today)
  }
  function lvPopup(s) {
    const e = ex(s); const m = LV.markers[s.id]; if (!m && !LV.map) return; const cs = caseOf(s);
    const html = `<div class="bx-lpp"><div class="h">${P.av(s.name, s.photo, 'sm')}<div><b>${esc(s.name)}</b><span>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))} · ${esc((P.ACT[s.act.status] || ['—'])[0])}</span><span class="bx-lpu ${stale(s) ? 'warn-t' : ''}">${sm('pin', 11)}${esc(gpsNone(s) ? 'Location unavailable' : String(locTxt(s)).replace(/^Location\s*/i, 'Updated '))}</span></div><span class="bx-lpi"><button class="btn xs icon" data-bxa="call" data-se="${s.id}" title="Call" aria-label="Call">${P.ic('phone')}</button><button class="btn xs icon" data-bxa="modal" data-n="nudge" data-ses="${s.id}" title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button></span></div>
      <div class="k"><div><span>Visits</span><b>${e.done}/${e.planned}</b></div><div><span>Priority</span><b>${e.prDone}/${e.pr}</b></div><div><span>Status</span><b class="${xSt(s)[1] === 'pos' ? 'pos' : xSt(s)[1] ? 'neg' : ''}">${esc(xSt(s)[0])}</b></div></div>
      ${cs || (e.due && e.done < e.due) ? `<div class="bx-lai">${sm('sparkle', 13)}<span>${e.due ? `<b>${P.num(e.due)} visit${e.due === 1 ? '' : 's'}</b> should have been completed by now · <b>${P.num(e.done)}</b> done` : esc(cs.reason)}${e.prOD ? ` · <b>${P.num(e.prOD)}</b> priority overdue` : ''}${s.att.status === 'nci' ? ' · not checked in' : ''}</span></div>` : ''}
      <div class="a"><a class="btn xs" href="${P.L.beat(s.id)}">Beat plan calendar</a><button class="btn xs dark" data-bxa="bxTrk" data-se="${s.id}">Track activity</button></div></div>`; // 16 Nov comment: Call/Nudge icons top-right, no close ×, no View profile; one secondary + one primary on the right
    const pop = window.L.popup({ className: 'bx-lpop', closeButton: false, autoClose: true, maxWidth: 450, minWidth: 430, offset: [0, -12], autoPanPaddingTopLeft: [20, 60], autoPanPaddingBottomRight: [20, 20] }).setContent(html);
    if (m) m.bindPopup(pop).openPopup(); else { pop.setContent(html).setLatLng(LV.map.getCenter()).openOn(LV.map); }
    keepPopClear(pop, 56);
  }
  // keep an open snapshot clear of the controls / legend at the top of the map (nudges the map down when needed)
  function keepPopClear(pop, top) { setTimeout(() => { const el = pop && pop.getElement && pop.getElement(); if (!el || !LV.map) return; const r = el.getBoundingClientRect(), mr = LV.map.getContainer().getBoundingClientRect(); const dy = Math.min(0, r.top - mr.top - top); const dl = r.left - mr.left - 16, dr = mr.right - 16 - r.right; const dx = dl < 0 ? dl : dr < 0 ? -dr : 0; if (dx || dy) LV.map.panBy([dx, dy], { animate: true, duration: 0.3 }); }, 40); }
  // compact visit snapshot (map marker or visit list)
  function visitPop(x, st, T) {
    const v = x.v, m = x.m, it = x.it;
    const actual = it && T != null && x.t > T ? `Not yet at ${hm(T)} · checked in later at ${esc(it.time)}` : it ? `${esc(it.time)} – ${hm(x.t + (x.dur || 0))} · ${x.dur} min${x.gpsOff ? ' · <span class="warn-t">GPS outside geofence</span>' : ''}` : v.status === 'missed' && D.nowMin >= END ? 'Missed · no check-in' : v.status === 'skipped' ? 'Skipped by the SE' : isOD(v) ? 'Overdue · not visited yet' : 'Not visited yet';
    return `<div class="bx-vpp"><div class="h"><span class="n" style="background:${TRC[st[2]]}">${x.n}</span><div><a class="bx-vpn" href="${P.L.mech(m.id)}"><b>${esc(m.name)}</b></a><span>${esc(locM(m))} · <span class="bx-pill ${st[1]}">${st[0]}</span>${v.prio === 'High' ? ' <span class="bx-pill bp-hp">High priority</span>' : ''}</span></div><button class="x" data-bxa="bxTvx" title="Close" aria-label="Close">${P.ic('x')}</button></div>
      <dl><div><dt>Objective</dt><dd>${esc(VTL(v.type))} visit${v.objective ? ' · ' + esc(v.objective) : ''}</dd></div><div><dt>Planned</dt><dd>${esc(v.time)}</dd></div><div><dt>Actual</dt><dd>${actual}</dd></div><div><dt>Why this visit?</dt><dd><b>${esc(whyV(v).k)}</b> · ${esc(whyV(v).t)}</dd></div></dl>
      ${it ? `<div class="a"><a class="btn xs" href="${P.L.int(it.id)}">Visit record</a></div>` : ''}</div>`;
  }
  function lvDrawTrk(s) {
    const L = window.L, map = LV.map; const g = LV.layers.trk; g.clearLayers(); LV.tmk = {};
    const t = trk(s); const T = trT(t); const sts = trSt(t, T);
    const recT = T == null ? t.rec : t.rec.filter((x) => x.t <= T); const pos = recT[recT.length - 1] || null;
    // planned route (plan order) · recorded GPS path up to the playback time · remaining route from the SE’s position through the stops still to do
    L.polyline([t.home].concat(t.stops.map((x) => x.ll)), { pane: 'trkl', color: '#a9a5e8', weight: 3, dashArray: '7 7', lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(g);
    if (recT.length > 1) { L.polyline(recT.map((x) => x.ll), { pane: 'trkl', color: '#ffffff', weight: 8, opacity: 0.85, lineJoin: 'round', interactive: false }).addTo(g); L.polyline(recT.map((x) => x.ll), { pane: 'trkl', color: '#163a7f', weight: 4.5, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(g); }
    // every recorded GPS fix is drawn as a point, so the solid line reads as "joined fixes", never as a road the SE was seen on
    recT.forEach((x) => L.circleMarker(x.ll, { pane: 'trkl', radius: 3.2, color: '#163a7f', weight: 2, fillColor: '#ffffff', fillOpacity: 1, interactive: false }).addTo(g));
    const rem = t.stops.filter((x, i) => ['next', 'up', 'od'].includes(sts[i][2])).map((x) => x.ll);
    if (rem.length && !(T == null && s.att.out)) L.polyline([pos ? pos.ll : t.home].concat(rem), { pane: 'trkl', color: '#3d63b8', weight: 3.5, dashArray: '1 8', lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(g);
    L.marker(t.home, { pane: 'trkp', icon: PIN(`<span>${'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" fill="#3d63b8"/></svg>'}</span>`, 'bx-thm', 30) }).bindTooltip(`<b>${esc((D.storeById[s.store] || {}).name || 'Dark store')}</b><br>Start of the beat${t.ci != null ? ' · check-in ' + esc(s.att.time) : ''}`, { direction: 'top', offset: [0, -14], className: 'bx-ltt' }).addTo(g);
    t.off.filter((x) => T == null || x.t <= T).forEach((x) => L.marker(x.ll, { pane: 'trkp', icon: PIN('<span></span>', 'bx-tdi', 14) }).bindTooltip(`<b>Unplanned visit</b><br>${esc(x.m.name)} · ${esc(x.it.time)}`, { direction: 'top', className: 'bx-ltt' }).addTo(g));
    t.stops.forEach((x, i) => { const st = sts[i]; const on = X.tv === x.v.id;
      const mk = L.marker(x.ll, { pane: 'trkp', zIndexOffset: on ? 1000 : st[2] === 'next' ? 300 : 0, icon: PIN(`<span style="--c:${TRC[st[2]]}">${x.n}</span>${x.v.prio === 'High' && st[2] !== 'done' ? '<em></em>' : ''}`, 'bx-tst' + (on ? ' on' : '') + (st[2] === 'next' ? ' nx' : ''), on ? 30 : 24) }).addTo(g);
      if (!on) mk.bindTooltip(`<b>${x.n}. ${esc(x.m.name)}</b><br>${esc(x.v.time)} · ${st[0]}`, { direction: 'top', offset: [0, -10], className: 'bx-ltt' });
      mk.on('click', () => { X.tv = x.v.id; LV.panTv = null; P.render(); });
      LV.tmk[x.v.id] = { mk, x, st }; });
    // SE position: latest recorded (live) or the last GPS record before the playback time (+ a faded marker for the latest)
    if (T != null && t.cur) L.marker(t.cur.ll, { pane: 'trkp', icon: PIN(`<span><img src="${P.avSrc(s.name, s.photo)}" alt=""></span>`, 'bx-tse ghost', 22) }).bindTooltip(`Latest recorded position · ${hm(t.cur.t)}`, { direction: 'top', className: 'bx-ltt' }).addTo(g);
    if (pos) L.marker(pos.ll, { pane: 'trkp', zIndexOffset: 2000, icon: PIN(`<span><img src="${P.avSrc(s.name, s.photo)}" alt=""></span><b>${T == null ? (s.att.out ? 'Checked out · ' : 'Latest · ') + hm(pos.t) : 'Playback · ' + hm(T)}</b>`, 'bx-tse ' + (T == null ? 'live' : 'pb'), 30) }).bindTooltip(`<b>${esc(s.name)}</b><br>${esc(pos.l)} · GPS ${hm(pos.t)}`, { direction: 'top', offset: [0, -16], className: 'bx-ltt' }).addTo(g);
    if (X.tv && LV.tmk[X.tv]) { const o = LV.tmk[X.tv]; o.mk.bindPopup(window.L.popup({ className: 'bx-lpop bx-vpop', closeButton: false, autoClose: true, maxWidth: 330, minWidth: 300, offset: [0, -14], autoPanPaddingTopLeft: [24, 96], autoPanPaddingBottomRight: [24, 120] }).setContent(visitPop(o.x, o.st, T))).openPopup(); keepPopClear(o.mk.getPopup(), 96); }
  }
  P.after.push(() => {
    if (typeof document === 'undefined') return; const slot = document.getElementById('bx-lmap-slot'); if (!slot) return;
    if (!lvEnsure(slot)) { slot.innerHTML = `<div class="bx-lmx">${P.empty('Map unavailable', 'The map library did not load. Use the Table view.', 'pin')}</div>`; return; }
    if (LV.host.parentNode !== slot) slot.appendChild(LV.host);
    LV.map.invalidateSize();
    // track mode only where the tracking workspace is on screen (Beat Plans · Field Activity or My Team · Attendance)
    { const pk = document.querySelector('.bp .bx-trk[data-se]'); if (pk && D.seById[pk.dataset.se] && X.trk !== pk.dataset.se) X.trk = pk.dataset.se; } // SE plan page: track this SE's route
    const T = !!(X.trk && D.seById[X.trk] && document.querySelector('.bx-trk')); if (T !== LV.trkOn) LV.sig = ''; LV.trkOn = T;
    const sig = (LV.rows || []).map((s) => s.id).join(',') + '|' + (X.sel || '') + '|' + (T ? X.trk : '') + '|' + (X.tt == null ? '' : X.tt) + '|' + (X.tv || '');
    if (T) {
      LV.lastTrkAt = X.trkAt;
      if (LV.trkFit !== X.trk) { LV.trkFit = X.trk; lvFitTrk(false); }
      if (sig !== LV.sig) { LV.sig = sig; lvDraw(); }
      const pv = LV.panTv; LV.panTv = null;
      if (pv && LV.tmk[pv]) { const ll = LV.tmk[pv].x.ll; if (!LV.map.getBounds().pad(-0.15).contains(ll)) LV.map.panTo(ll, { animate: true, duration: 0.4 }); }
      if (X.tv) { const li = document.getElementById('bxtv-' + X.tv); const box = li && li.closest('.bx-tkl'); if (li && box && pv) { const r = li.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.top < b.top + 140 || r.bottom > b.bottom) box.scrollTop += r.top - b.top - 160; } }
      return;
    }
    LV.trkFit = null;
    if (LV.lastTrkAt === 'plan') { LV.lastTrkAt = null; LV.sig = ''; if (!X.fly && slot.offsetWidth) lvFitAll(false); }
    if (LV.back) { LV.back = false; X.fly = null; LV.sig = ''; if (LV.saved) { LV.map.setView(LV.saved.c, LV.saved.z, { animate: false }); LV.saved = null; } }
    if (!LV.fitted && slot.offsetWidth) { LV.fitted = true; lvFitAll(false); }
    if (sig !== LV.sig || X.fly) { LV.sig = sig; const f = X.fly; X.fly = null;
      const fs = f && D.seById[f];
      if (fs && onMapOK(fs)) { const ll = llOf(fs); const fresh = !LV.flown; LV.flown = true; if (fresh) LV.map.setView(ll, 14.5, { animate: false }); else LV.map.flyTo(ll, Math.max(LV.map.getZoom(), 14.5), { duration: 0.7 }); lvDraw(true); clearTimeout(LV.tm); LV.tm = setTimeout(() => lvDraw(), fresh ? 50 : 760); }
      else { if (!X.sel) LV.map.closePopup(); lvDraw(); } }
    // keep the selected SE visible in the list
    if (X.sel) { const li = document.getElementById('bxli-' + X.sel); const box = li && li.closest('.bx-ll'); if (li && box) { const t = li.offsetTop - box.offsetTop; if (t < box.scrollTop || t > box.scrollTop + box.clientHeight - 60) box.scrollTop = Math.max(0, t - 40); } }
  });

  P.css(`
  .bx-lmh .bx-lmm,.bx-lmh .bx-lmm.leaflet-container{background:#efeee9}
  .app section.card.bx-trk{padding:16px 0 0!important;overflow:hidden}.bx-lmap{position:relative;min-width:0;isolation:isolate;z-index:0}
  .bx-lmh .bx-gz{top:12px;left:12px;right:auto;flex-direction:row;z-index:900}
  .bx-lmh .bx-gz .btn{background:#fff;width:32px;height:32px;padding:0;justify-content:center;font-size:16px}
  .bx-lgp{position:relative}
  .bx-lgp span{display:block;width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:var(--c);border:2px solid #fff;box-shadow:0 0 0 1.5px #163a7f,0 1px 3px rgba(20,34,74,.35);cursor:pointer}
  .bx-lgp b{position:absolute;left:50%;bottom:calc(100% + 4px);transform:translateX(-50%);background:#163a7f;color:#fff;font:700 10.5px/1 Inter,system-ui,sans-serif;padding:3px 6px;border-radius:999px;white-space:nowrap;border:1.5px solid #fff;box-shadow:0 1px 3px rgba(20,34,74,.3);cursor:pointer}
  .bx-lmk b.gp{background:#163a7f;color:#fff;font:700 10px/1 Inter,system-ui,sans-serif;padding:2px 5px;border-radius:999px}
  .r-beat .bx-li .r5{display:flex;align-items:center;gap:5px;font-size:12px;color:#6d7794}
  .bx-lmh .bx-tlg{display:none}
  .bx-lmh.trk .bx-lmk,.bx-lmh.trk .bx-lms{display:none}
  .bx-lmh.trk .bx-tlg{display:flex;position:absolute;top:12px;right:12px;z-index:900;flex-wrap:wrap;justify-content:flex-end;gap:4px 12px;max-width:min(600px,calc(100% - 150px));background:rgba(255,255,255,.95);border:1px solid #e3e7ef;border-radius:8px;padding:6px 10px;font-size:11.5px;color:#5b6475}
  .bx-tlg span{display:inline-flex;align-items:center;gap:5px}
  .bx-tlg .d{width:9px;height:9px;border-radius:50%;display:inline-block}
  .bx-tlg .ln{display:inline-block;width:20px;height:0}
  .bx-tlg .ln.pl{border-top:2.5px dashed #a9a5e8}
  .bx-tlg .ln.ac{border-top:3.5px solid #163a7f;border-radius:2px}
  .bx-tlg .ln.rm{border-top:3px dotted #3d63b8}
  .bx-tlg .dia{width:8px;height:8px;background:#3d63b8;transform:rotate(45deg);display:inline-block}
  .bx-lms a{color:inherit}
  .bx-trk .bx-tkh{display:flex;align-items:center;gap:16px;padding:0 20px 14px;flex-wrap:wrap}
  .bx-tkh .who{display:flex;align-items:center;gap:10px;min-width:0}
  .bx-tkh .who>div{display:flex;flex-direction:column;gap:3px;min-width:0}
  .bx-tkh .who b{font-size:16px;font-weight:600;color:#14224a}
  .bx-tkh .who>div>span{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;color:#6d7794}
  .bx-tkh .a{display:flex;gap:6px;align-items:center}
  .bx-tkg{display:grid;grid-template-columns:380px minmax(0,1fr);border-top:1px solid #eef0f4;height:680px}
  .bx-tkl{overflow:auto;border-right:1px solid #eef0f4;display:flex;flex-direction:column;min-height:0}
  .bx-tkst{padding:14px 14px 6px}
  .bx-tkst .h,.bx-tkvh{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
  .bx-tkst .h{margin-bottom:8px}
  .bx-tkst .h b,.bx-tkvh b{font-size:13.5px;font-weight:600;color:#14224a}
  .bx-tkst .h span,.bx-tkvh span{font-size:11.5px;color:#6d7794}
  .bx-tkst .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .bx-tkt{display:flex;flex-direction:column;gap:2px;padding:9px 11px;border:1px solid #eef0f4;border-radius:10px;background:#fafbfd;min-width:0}
  .bx-tkt>span{font-size:11.5px;color:#6d7794}
  .bx-tkt>b{font-size:17px;font-weight:600;color:#14224a;line-height:1.25}
  .bx-tkt>b i{font-style:normal;font-weight:500;color:#8a93a6;font-size:13px}
  .bx-tkt em{font-style:normal;font-size:11.5px;color:#6d7794;line-height:1.35}
  .bx-tkt em .neg{color:#c8423b}
  .bx-tkt.na>b{font-size:14px;color:#8a93a6}
  .bx-tkvh{padding:12px 14px 8px;position:sticky;top:0;background:#fff;z-index:1;border-top:1px solid #eef0f4;margin-top:8px}
  .bx-tkv{display:flex;flex-direction:column;gap:6px;padding:0 14px 14px}
  .bx-tkc .ck{border-color:var(--c)!important}
  .bx-tkc .ck i{color:var(--c)!important}
  .bx-tkc.pos .ck{background:#e9f7ef}
  .bx-tkc.cur{background:#eef4fe;border-color:#bcd2fa}
  .bx-tkc.bad .ck{background:#fdeeed}
  .bx-tkc .tt{justify-content:space-between;flex-wrap:nowrap}
  .bx-tkc .tt .nm{font-size:13.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .bx-tkc .ar b.pr{color:#c8423b;font-weight:600}
  .bx-tkc .ob{font-size:12px;color:#3a4256;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .bx-ic.bx-tkc.on{background:#f6f8fc;border-color:#9db7ec}
  .bx-tkm{position:relative;min-width:0}
  .bx-trk .bx-tkm>.bx-lmap,.r-beat .bx-trk .bx-tkm>.bx-lmap{position:absolute!important;inset:0;height:auto!important}
  .bx-mbar.bx-tkb{right:14px;z-index:950}
  .bx-tkb .md{display:flex;align-items:center;gap:8px}
  .bx-tkb .md .bx-pill{gap:5px}
  .bx-tkb .lv{width:7px;height:7px;border-radius:50%;background:#5cb88e;display:inline-block;box-shadow:0 0 0 3px rgba(23,137,92,.18)}
  .bx-tkb .tr .now.pb{border-color:#d98a1c}
  .bx-tkb .tr .now.pb em{background:#d98a1c}
  .bx-tkb.na{flex-wrap:nowrap;gap:10px;font-size:12.5px;color:#5b6475}
  .bx-tkb.na svg{width:16px;height:16px;color:#6d7794;flex:none}
  .bx-thm span{display:grid;place-items:center;width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#e6eefb;border:2px solid #3d63b8;box-shadow:0 1px 4px rgba(20,34,74,.3)}
  .bx-thm svg{width:15px;height:15px}
  .bx-tst{position:relative}
  .bx-tst span{display:grid;place-items:center;width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:var(--c);color:#fff;border:2px solid #fff;font:700 11px Inter,system-ui,sans-serif;box-shadow:0 1px 4px rgba(20,34,74,.35);cursor:pointer}
  .bx-tst.nx span{box-shadow:0 0 0 4px rgba(139,133,224,.35),0 1px 4px rgba(20,34,74,.35)}
  .bx-tst.on span{box-shadow:0 0 0 3px #fff,0 0 0 5px #14224a;font-size:12px}
  .bx-tst em{position:absolute;top:-3px;right:-3px;width:9px;height:9px;border-radius:50%;background:#dc2626;border:1.5px solid #fff}
  .bx-tdi span{display:block;width:100%;height:100%;box-sizing:border-box;background:#3d63b8;border:2px solid #fff;transform:rotate(45deg);box-shadow:0 1px 3px rgba(20,34,74,.3)}
  .bx-tse{position:relative}
  .bx-tse span{display:grid;place-items:center;width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#163a7f;color:#fff;border:3px solid #fff;font:700 10.5px Inter,system-ui,sans-serif;box-shadow:0 2px 6px rgba(20,34,74,.4)}
  .bx-tse.live span{animation:bxPulse 2.2s ease-out infinite}
  .bx-tse.pb span{background:#fff;color:#b26b0c;border-color:#e8a33a}
  .bx-tse.ghost span{background:#8a93a6;opacity:.6;border-width:2px;font-size:9px}
  .bx-tse b{position:absolute;left:50%;top:calc(100% + 4px);transform:translateX(-50%);white-space:nowrap;background:#fff;color:#14224a;font:600 11px Inter,system-ui,sans-serif;padding:2px 7px;border-radius:6px;box-shadow:0 1px 4px rgba(20,34,74,.25)}
  .bx-tse.pb b{background:#fff4e5;color:#b26b0c}
  .bx-tse span img,.bx-lpt.sel span img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}.bx-tse.pb span img{opacity:.85}
  @keyframes bxPulse{0%{box-shadow:0 0 0 0 rgba(22,58,127,.4),0 2px 6px rgba(20,34,74,.4)}70%{box-shadow:0 0 0 12px rgba(22,58,127,0),0 2px 6px rgba(20,34,74,.4)}100%{box-shadow:0 0 0 0 rgba(22,58,127,0),0 2px 6px rgba(20,34,74,.4)}}
  .bx-vpp .h{display:flex;gap:10px;align-items:flex-start}
  .bx-vpp .h .n{flex:none;width:26px;height:26px;border-radius:50%;color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px}
  .bx-vpp .h>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
  .bx-vpp .h b{font-size:14px;font-weight:600}
  .bx-vpp .h>div>span{font-size:12px;color:#6d7794;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
  .bx-vpp .x{flex:none;border:0;background:none;color:#8a93a6;cursor:pointer;padding:2px}
  .bx-vpp .x svg{width:14px;height:14px}
  .bx-vpp dl{margin:10px 0 0;padding-top:10px;border-top:1px solid #eef0f4;display:grid;gap:7px}
  .bx-vpp dl>div{display:grid;grid-template-columns:84px 1fr;gap:8px}
  .bx-vpp dt{font-size:11.5px;color:#6d7794}
  .bx-vpp dd{margin:0;font-size:12.5px;color:#14224a;line-height:1.4}
  .bx-vpp .a{display:flex;gap:6px;margin-top:12px}
  @media (max-width:1100px){.r-beat .bx-tkg{grid-template-columns:1fr;height:auto}.bx-tkl{border-right:0;max-height:none}.bx-tkm{height:560px}}
  `);

  /* ================= Live team map ================= */
  const ACOL = { visit: '#5cb88e', call: '#9db7ec', travel: '#9db7ec', store: '#c4ccd9', idle: '#efa266' };

  /* ================= Route playback drawer ================= */
  function route(seId) {
    const s = D.seById[seId]; const b = plan(seId); const st = D.storeById[s.store];
    const vs = b.visits.slice().sort((a, c) => a.tMin - c.tMin);
    const rnd = D.seeded('pb' + seId);
    const startT = s.att.time ? +s.att.time.slice(0, 2) * 60 + +s.att.time.slice(3) : 9 * 60;
    const stops = [{ kind: 'start', t: startT, x: st.x, y: st.y, label: 'Check-in at ' + st.short, ok: !!s.att.time }];
    vs.forEach((v) => {
      const m = D.mechById[v.mech]; const it = v.interaction ? D.intById[v.interaction] : null;
      const off = it && it.gps && (!it.gps.inRadius || it.gps.acc > P.cfg('geofence_m'));
      stops.push({ kind: v.status, v, m, t: v.tMin + (v.status === 'done' ? Math.round(rnd() * 14 - 4) : 0), x: m.pos.x + (off ? 0.8 : 0), y: m.pos.y + (off ? -0.6 : 0), dwell: it ? it.dur : null, outcome: it ? it.outcome : null, gpsOff: off, acc: it && it.gps ? it.gps.acc : null, it });
    });
    D.interactions.filter((i) => i.day === 0 && i.se === seId && !i.beat && i.type === 'visit').forEach((it) => { const m = D.mechById[it.mech]; stops.push({ kind: 'done', offPlan: true, v: { prio: 'Low', type: 'repeat' }, m, t: toMin(it.time), x: m.pos.x, y: m.pos.y, dwell: it.dur, outcome: it.outcome, gpsOff: false, acc: it.gps.acc, it }); });
    stops.sort((a, c) => (a.kind === 'start' ? -1 : c.kind === 'start' ? 1 : a.t - c.t));
    const actual = stops.filter((x) => x.kind === 'start' || x.kind === 'done' || x.kind === 'inprogress');
    const gapMin = +P.cfg('journey_gap_min'); const gaps = [];
    actual.forEach((p, i) => { const n = actual[i + 1]; if (!n) return; const g = n.t - (p.t + (p.dwell || 0)); if (g >= gapMin) gaps.push({ from: p.t + (p.dwell || 0), to: n.t, g }); });
    const last = actual[actual.length - 1]; if (last && onDuty(s) && D.nowMin - (last.t + (last.dwell || 0)) >= gapMin && s.act.status !== 'visit') gaps.push({ from: last.t + (last.dwell || 0), to: D.nowMin, g: D.nowMin - (last.t + (last.dwell || 0)), open: true });
    return { s, b, st, stops, actual, gaps };
  }
  P.drawers.playback = (d) => {
    const r = route(d.se); const pb = S.pb; if (pb.se !== d.se) { pb.se = d.se; pb.i = r.actual.length - 1; pb.playing = false; }
    const pts = r.stops.concat([{ x: r.st.x, y: r.st.y }]);
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const minx = Math.min(...xs) - 1.5, miny = Math.min(...ys) - 1.5, w = Math.max(6, Math.max(...xs) - minx + 1.5), h = Math.max(4, Math.max(...ys) - miny + 1.5);
    const sw = w / 120;
    const planned = r.stops.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2)).join(' ');
    const shown = r.actual.slice(0, pb.i + 1);
    const act = shown.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2)).join(' ');
    const cur = shown[shown.length - 1];
    const col = { start: '#163a7f', done: '#5cb88e', inprogress: '#9db7ec', missed: '#e3827a', skipped: '#efa266', planned: '#c4ccd9' };
    const svg = `<svg viewBox="${minx} ${miny} ${w} ${h}" preserveAspectRatio="xMidYMid meet" style="height:300px;width:100%;display:block;background:#eef3fb;border-radius:12px">
      <path d="${planned}" fill="none" stroke="#9aa6bf" stroke-width="${sw * 1.6}" stroke-dasharray="${sw * 5} ${sw * 4}"/>
      <path d="${act}" fill="none" stroke="#163a7f" stroke-width="${sw * 2.6}" stroke-linejoin="round" stroke-linecap="round"/>
      ${r.stops.map((p, i) => `<g><title>${esc(p.m ? p.m.name : p.label)} · ${hm(p.t)}</title><circle cx="${p.x}" cy="${p.y}" r="${sw * 5}" fill="${col[p.kind] || '#a3acc4'}" stroke="#fff" stroke-width="${sw * 1.2}"/>${p.gpsOff ? `<circle cx="${p.x}" cy="${p.y}" r="${sw * 9}" fill="none" stroke="#a35a00" stroke-width="${sw}" stroke-dasharray="${sw * 2}"/>` : ''}<text x="${p.x}" y="${p.y - sw * 8}" text-anchor="middle" style="font:700 ${sw * 9}px Inter;fill:#14224a">${i || 'S'}</text></g>`).join('')}
      ${cur ? `<circle cx="${cur.x}" cy="${cur.y}" r="${sw * 8}" fill="none" stroke="#f6cf37" stroke-width="${sw * 2.5}"/>` : ''}</svg>`;
    const tlx = r.stops.map((p, i) => ({ sortT: p.t, t: hm(p.t), c: { start: '', done: 'g', inprogress: '', missed: 'r', skipped: 'o', planned: 'n' }[p.kind], h: p.kind === 'start' ? `<b>${esc(p.label)}</b>${p.ok ? '' : ' <span class="muted">· no check-in</span>'}` : `<b>${i}. ${esc(p.m.name)}</b> ${P.badge(V_ST[p.kind][0], V_ST[p.kind][1])} ${p.v.prio === 'High' ? P.badge('High', 'crit') : ''}<div class="muted small">${esc(D.visitTypes[p.v.type] || p.v.type)}${p.dwell != null ? ' · dwell ' + P.fmtDur(p.it ? P.ixDurSec(p.it) : p.dwell * 60) : ''}${p.it && P.isShortVisit(p.it) ? ' ' + P.badge('Short visit', 'warn') : ''}${p.offPlan ? ' ' + P.badge('Off-plan', 'gold') : ''}${p.outcome ? ' · ' + esc(p.outcome) : ''}${p.gpsOff ? ' · <b class="warn-t">GPS ±' + p.acc + ' m, outside the ' + P.cfg('geofence_m') + ' m geofence</b>' : ''}${p.it ? ` · <a href="${P.L.int(p.it.id)}">evidence</a>` : ''}</div>` }));
    const tl = tlx.concat(r.gaps.map((g) => ({ sortT: g.from + 0.5, t: hm(g.from), c: 'o', h: `<b class="warn-t">Journey gap · ${g.g} min</b>${g.open ? ' ' + P.badge('Ongoing', 'warn') : ''}<div class="muted small">No visit or call ${hm(g.from)}–${hm(g.to)} · rule ${P.cfg('journey_gap_min')} min ${P.cfgBadge('journey_gap_min')}</div>` }))).sort((a, c) => a.sortT - c.sortT);
    const ex = r.stops.filter((p) => p.gpsOff).length, miss = r.stops.filter((p) => p.kind === 'missed' || p.kind === 'skipped').length;
    return {
      title: 'Route playback · ' + esc(r.s.name), sub: `Today · ${esc(r.st.name)} · planned (dashed) vs actual (solid)`, wide: true,
      body: `${svg}
        <div class="row gap12"><button class="btn sm ${pb.playing ? '' : 'dark'}" data-act="btPlay">${P.ic(pb.playing ? 'pause' : 'play')}${pb.playing ? 'Pause' : 'Play'}</button><input type="range" min="0" max="${Math.max(0, r.actual.length - 1)}" value="${pb.i}" data-ch="btPb" aria-label="Playback position" style="flex:1"><span class="num b">${cur ? hm(cur.t) : '—'}</span></div>
        <div class="mini-kpis"><div class="mk"><div class="mv">${r.stops.length - 1}</div><div class="ml">Planned stops</div></div><div class="mk"><div class="mv">${r.actual.length - 1}</div><div class="ml">Visited</div></div><div class="mk"><div class="mv neg">${miss}</div><div class="ml">Missed / skipped</div></div><div class="mk"><div class="mv warn-t">${ex}</div><div class="ml">GPS exceptions</div></div><div class="mk"><div class="mv warn-t">${r.gaps.length}</div><div class="ml">Gaps ≥ ${P.cfg('journey_gap_min')} min</div></div></div>
        ${ex ? P.err('GPS exceptions need review, not penalties: accuracy varies indoors and in dense markets. Check visit evidence first.', 'info') : ''}
        <div class="sec-t">Timeline</div>${P.timeline(tl)}`,
      foot: `${P.btn('View plan', { href: P.L.beat(r.s.id), cls: 'sm' })}${P.btn('Open SE', { href: P.L.se(r.s.id), cls: 'sm ghost' })}<span class="sp"></span><span class="note">${P.fresh('field')}</span>`,
    };
  };
  let timer = null;
  P.A.btPlay = () => {
    const pb = S.pb; pb.playing = !pb.playing;
    if (timer) { clearInterval(timer); timer = null; }
    if (pb.playing) {
      const r = route(pb.se); if (pb.i >= r.actual.length - 1) pb.i = 0;
      timer = setInterval(() => { const dr = P.S.drawer; if (!dr || dr.n !== 'playback' || !pb.playing) { clearInterval(timer); timer = null; pb.playing = false; return; } const n = route(pb.se).actual.length; if (pb.i >= n - 1) { pb.playing = false; clearInterval(timer); timer = null; } else pb.i++; P.render(); }, 800);
    }
  };
  P.C.btPb = (v) => { S.pb.i = +v; };

  /* =====================================================================================================
     Beat Plans & Field Tracking · field-operations workspace (v3)
     Plans are generated and delivered automatically; Managers inspect, edit and replan only when needed.
     Tabs: Today’s execution · Beat plans · Dark store coverage. Plans are AI-owned: no manual edits, reassignment or approval.
     One record set: D.beats (today’s effective plan), D.interactions (visit/call records), mechanics, SEs.
     Earlier days and future days are seeded illustrative history/schedules, labelled as such.
     ===================================================================================================== */
  // no review or approval states: anything generated is already delivered to the SE
  Object.values(D.beats).forEach((b) => { if (['pending', 'generated', 'changes'].includes(b.status)) b.status = b.visits.length ? 'published' : 'unplanned'; });
  // The SE app is sequential: the next stop opens only when the current one is resolved, so a stop is Completed, In progress or Pending.
  // Stops recorded as missed/skipped are re-queued as Pending after the work already done; plans with no work started keep their times.
  if (!D._bxSeq) { D._bxSeq = 1; Object.values(D.beats).forEach((b) => { if (!b.visits.some((v) => v.status === 'missed' || v.status === 'skipped')) return;
    const st = (v) => (v.status === 'done' ? 0 : v.status === 'inprogress' ? 1 : 2); b.visits.forEach((v) => { if (v.status === 'missed' || v.status === 'skipped') { v.status = 'planned'; v.requeued = 1; } });
    b.visits = b.visits.map((v, i) => [v, i]).sort((a, c) => st(a[0]) - st(c[0]) || (st(a[0]) < 2 ? a[0].tMin - c[0].tMin : (c[0].requeued || 0) - (a[0].requeued || 0) || a[1] - c[1])).map((x) => x[0]);
    if (b.visits.some((v) => v.status !== 'planned')) retime(b); }); }
  // 17 Nov user: "show 3 different issues" · sample seed: one on-pace SE skipped past a priority customer, so today has a "Priority visits overdue" case beside "Not started" and "Behind schedule"
  if (!D._bxPrOD) { D._bxPrOD = 1; let tm = null; try { tm = teamSet(); } catch (e) { tm = null; }
    const pick = Object.keys(D.beats).sort().find((id) => { const s = (D.ses || []).find((x) => x.id === id); const vs = (D.beats[id].visits || []); if (!s || s.att.status !== 'in' || (tm && !tm.has(id)) || !vs.length || vs.some((v) => v.status === 'inprogress')) return false;
      const pl = vs.filter((v) => v.status === 'planned'); const due = vs.filter((v) => v.tMin + 30 <= D.nowMin).length; const fin = vs.filter((v) => v.status === 'done' || v.status === 'skipped').length;
      return pl.length >= 2 && pl.length <= 4 && fin >= 3 && due <= fin && pl.some((v) => v.prio === 'High'); });
    if (pick) { const v = D.beats[pick].visits.find((x) => x.status === 'planned' && x.prio === 'High'); v.tMin = D.nowMin - 50; v.time = hm(v.tMin); } }
  P.PAGE_F.beat = ['band', 'cohort', 'att']; // 24 Nov user: Performance band added, standard order
  const X = (P.S.bx = P.S.bx || { qf: 'all', f: { st: [], act: [] }, full: false, bpd: 'today', sel: null, mq: '', mf: 'all', stop: null, covA: null, covQf: 'unc', issAll: false, prodT: 'prod', re: null, fut: {}, n7f: 'all' });
  const GRACE = 30, END = 18 * 60 + 30, SLOT = 40;
  const LIVE = () => P.S.f.period === 'today';
  const UNAV = { leave: 'On leave', off: 'Weekly off', absent: 'Absent' };
  const isUnav = (s) => !!UNAV[s.att.status];
  const isOD = (v) => v.status === 'missed' || (v.status === 'planned' && v.tMin + GRACE < D.nowMin);
  const isNow = (v) => v.status === 'inprogress' || (v.status === 'planned' && !isOD(v) && v.tMin <= D.nowMin + GRACE);
  const isLater = (v) => v.status === 'planned' && v.tMin > D.nowMin + GRACE;
  const isProd = (v) => { if (v.status !== 'done') return false; const i = v.interaction && D.intById[v.interaction]; return !!(i && (i.order || i.outcome === 'Order placed')); };
  const VTL = (t) => (P.spVT && P.spVT[t]) || D.visitTypes[t] || t;
  const MAXI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  const MINI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
  const dayName = (k) => { const d = new Date(D.now); d.setDate(d.getDate() + k); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const locM = (m) => (m && m.store ? P.storeName(m.store).replace(/ \(.*\)/, '') : '—'); // customer location line: dark store (no area level, client 12 Nov)
  const topArea = (ms) => { const g = P.groupBy(ms.filter(Boolean), (m) => m.area || '—'); return Object.entries(g).sort((a, c) => c[1].length - a[1].length).map(([k]) => k); };

  /* ---------- live execution record per SE (memoised per render) ---------- */
  let memo = { t: 0, ex: {}, calls: {} };
  const fresh3 = () => { const t = Date.now(); if (t - memo.t > 400) memo = { t, ex: {}, calls: {} }; };
  const callsOf = (s) => { fresh3(); if (!memo.calls[s.id]) { try { memo.calls[s.id] = P.spCallPlan ? P.spCallPlan(s.id) : []; } catch (e) { memo.calls[s.id] = []; } } return memo.calls[s.id]; };
  function ex(s) {
    fresh3(); if (memo.ex[s.id]) return memo.ex[s.id];
    const b = plan(s.id); const vs = b.visits;
    const c = (f) => vs.filter(f).length;
    const done = c((v) => v.status === 'done'), inprog = c((v) => v.status === 'inprogress'), skipped = c((v) => v.status === 'skipped');
    const od = c(isOD), pend = c((v) => v.status === 'planned' && !isOD(v)), added = c((v) => v.source === 'Manager');
    const pr = vs.filter((v) => v.prio === 'High');
    const prOD = pr.filter((v) => isOD(v) || v.status === 'skipped').length, prNow = pr.filter(isNow).length, prLater = pr.filter(isLater).length, prDone = pr.filter((v) => v.status === 'done').length;
    const due = c((v) => v.tMin + GRACE <= D.nowMin); const lag = Math.max(0, due - (done + inprog + skipped));
    // 18 Nov audit: field time left is per SE · slot capacity, capped by the SE's own pace since punch-in once visits are logged
    const slotCap = Math.max(0, Math.floor((END - D.nowMin) / SLOT)); const t0 = s.att.time ? toMin(s.att.time) : null; const busy = done + skipped;
    const cap = busy && t0 != null && D.nowMin - t0 >= 60 ? Math.min(slotCap, Math.max(0, Math.round(busy / (D.nowMin - t0) * Math.max(0, END - D.nowMin) - (inprog ? 0.5 : 0)))) : Math.max(0, slotCap - (inprog ? 1 : 0)); const remain = pend + od;
    const idle = !isUnav(s) && s.att.status !== 'nci' && vs.length > 0 && done + inprog + skipped === 0 && D.nowMin >= 12 * 60; // checked in, no visit logged by the afternoon
    const prod = c(isProd);
    const its = D.interactions.filter((i) => i.day === 0 && i.se === s.id).sort((a, d) => toMin(d.time) - toMin(a.time));
    const last = its[0] ? { t: its[0].time, l: (its[0].type === 'visit' ? 'Visit · ' : 'Call · ') + (D.mechById[its[0].mech] || {}).name } : s.att.time ? { t: s.att.time, l: 'Punch-in' } : null;
    let st;
    if (isUnav(s)) st = ['Unavailable', '', UNAV[s.att.status]];
    else if (!vs.length) st = ['No plan', '', 'No beat plan for today'];
    else if (remain + inprog === 0) st = ['Beat completed', 'pos', `${done} done${skipped ? ` · ${skipped} skipped` : ''}`];
    else if (s.att.status === 'nci') st = ['Not started', due ? 'crit' : '', 'Not checked in' + (prOD ? ` · ${prOD} priority visit${prOD === 1 ? '' : 's'} overdue` : due ? ` · ${due} visits due` : '')];
    else if (idle) st = ['Behind schedule', 'crit', `No visit logged by ${D.nowL} · ${remain} visits left · time for ${cap}`];
    else if (done + inprog + skipped === 0 && !due) st = ['Not started', '', 'First visit ' + vs[0].time];
    else if (lag >= 2 || remain > cap + 1) st = ['Behind schedule', 'warn', remain > cap + 1 ? `${remain} visits left · time for ${cap}` : `${done + inprog} of ${due} due visits done`];
    else st = ['On schedule', 'pos', `${done + inprog} of ${due} due visits done`];
    const areas = topArea(vs.filter((v) => v.status === 'planned' || v.status === 'inprogress').map((v) => D.mechById[v.mech]));
    const r = { b, vs, planned: vs.length, done, inprog, skipped, od, pend, added, remain, prod, pr: pr.length, prOD, prNow, prLater, prDone, prRem: prOD + prNow + prLater, due, lag, cap, idle, last, st, area: areas[0] || topArea(vs.map((v) => D.mechById[v.mech]))[0] || '—' };
    memo.ex[s.id] = r; return r;
  }

  /* ---------- illustrative history (earlier days) and schedule (future days), seeded per SE ---------- */
  function histRec(s, d) {
    const a = d < 30 && P.spAttHist ? P.spAttHist(s)[d] : { st: new Date(+D.now - d * 864e5).getDay() === 0 ? 'off' : 'in' };
    const r = D.seeded('bxh' + s.id + ':' + d);
    const z = { unav: null, planned: 0, done: 0, skipped: 0, missed: 0, prod: 0, prP: 0, prD: 0, cP: 0, cD: 0, worked: 0 };
    if (a.st === 'off' || a.st === 'leave') return Object.assign(z, { unav: a.st });
    const planned = 9 + Math.floor(r() * 5); const prP = Math.max(1, Math.round(planned * 0.26)); const cP = 4 + Math.floor(r() * 4);
    if (a.st === 'absent' || a.st === 'nci') return Object.assign(z, { unav: 'absent', planned, missed: planned, prP, cP });
    const rate = Math.max(0.45, Math.min(1, 0.72 + 0.24 * ((s.skill - 0.55) / 0.83) + (r() - 0.5) * 0.14 - (a.st === 'late' ? 0.08 : 0)));
    const done = Math.round(planned * rate); const skipped = 0;
    return Object.assign(z, { planned, done, skipped, missed: planned - done, prod: Math.round(done * (0.28 + 0.2 * r())), prP, prD: Math.min(prP, Math.round(prP * Math.min(1, rate + 0.05))), cP, cD: Math.round(cP * (0.7 + 0.3 * r())), worked: 1 });
  }
  const winDays = () => { const k = P.S.f.period; const n = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    return k === 'today' ? [0] : k === 'yday' ? [1] : k === 'l7' ? n(0, 6) : k === 'week' ? n(0, P.wk().day - 1) : k === 'mtd' ? n(0, new Date(D.now).getDate() - 1) : k === 'lm' ? n(new Date(D.now).getDate(), new Date(D.now).getDate() + 30) : n(0, 6); };
  function agg(s) {
    const o = { planned: 0, done: 0, skipped: 0, missed: 0, prod: 0, prP: 0, prD: 0, cP: 0, cD: 0, worked: 0, unav: 0 };
    winDays().forEach((d) => { let h;
      if (d === 0) { const e = ex(s); const cl = callsOf(s); h = { planned: e.done + e.skipped + e.od + e.inprog, done: e.done, skipped: e.skipped, missed: e.skipped + e.od + e.inprog /* 18 Nov audit: planned = completed + not completed */, prod: e.prod, prP: e.pr, prD: e.prDone, cP: cl.length, cD: cl.filter((c) => c.st === 'Completed' || c.st === 'Unanswered').length, worked: isUnav(s) ? 0 : 1, unav: isUnav(s) && s.att.status !== 'off' ? 1 : 0 }; }
      else { h = histRec(s, d); h.unav = h.unav && h.unav !== 'off' ? 1 : 0; } // 17 Nov audit: weekly offs aren't working days, so worked + unavailable = the period's working days
      Object.keys(o).forEach((k) => { o[k] += +h[k] || 0; }); });
    return o;
  }
  // forward schedule per SE: the AI spreads the SE’s own book across the rolling 14 days (no area level, client 12 Nov), weekly off, occasional leave
  const inDay = (m, k) => D.seeded('bxd' + m.id + ':' + k)() < 0.35;
  // weekly off: one fixed weekday per SE (an SE off today keeps today's weekday; most others take Sunday)
  const woDay = (s) => { const t = new Date(D.now).getDay(); if (s.att.status === 'off') return t; const o = [0, 0, 0, 1, 2, 3, 4, 5, 6].filter((x) => x !== t); return o[Math.floor(D.seeded('calwo' + s.id)() * o.length)]; };
  const lvTom = (s) => (D.leaveReqs || []).some((x) => x.se === s.id && x.date === 'Tomorrow' && x.status !== 'Rejected');
  function fut(s, k) {
    const key = s.id + ':' + k; const r = D.seeded('bxf' + key); const dt = new Date(D.now); dt.setDate(dt.getDate() + k);
    const fix = X.fut[key];
    let unav = dt.getDay() === woDay(s) ? 'off' : (s.att.status === 'leave' && k <= 2) || (k === 1 && lvTom(s)) || r() < 0.035 ? 'leave' : null;
    const planned = 9 + Math.floor(r() * 5), calls = 4 + Math.floor(r() * 4);
    const due = mechsBook(s).filter((m) => inDay(m, k) && dueReason(m)).length;
    const prio = Math.min(due, Math.max(1, Math.round(planned * 0.3)));
    const conflict = false; // leave is approved in Darwinbox and the AI plans around it · no cover to assign here (client, 12 Nov)
    return { k, dt, store: s.store, unav, planned: unav && !conflict ? 0 : planned, calls: unav && !conflict ? 0 : calls, prio: unav && !conflict ? 0 : prio, due, conflict, fixedTo: fix || null, st: unav ? (conflict ? 'Conflict' : 'Unavailable') : 'Scheduled' };
  }
  const mechsBook = (s) => s.mechs.map((id) => D.mechById[id]).filter(Boolean);
  function dueReason(m) {
    if (m.followUp && /Overdue/.test(m.followUp.due)) return ['Follow-up overdue', 'followup', 'High'];
    if (m.followUp && m.followUp.due === 'Today') return ['Follow-up due today', 'followup', m.potential === 'High' ? 'High' : 'Medium'];
    const f = P.spMechFlags ? P.spMechFlags(m) : {};
    if (f.reorder && m.potential === 'High') return ['Repeat order due', 'repeat', 'High'];
    if (f.first && m.regDaysAgo != null && m.regDaysAgo <= 14) return ['First order pending', 'first_order', 'High'];
    if (f.inactive && m.winback && m.potential === 'High') return ['Reactivation', 'reactivation', 'Medium'];
    return null;
  }

  /* ---------- route ---------- */
  const TABS = [['execution', 'Today’s execution'], ['plans', 'Beat plans'], ['coverage', 'Dark store coverage']];
  const LEG = { planning: 'plans', rota: 'plans', replan: 'execution', map: 'execution' }; // the Live team map is now the Map view of Today’s execution
  P.route('beat', {
    title: (R) => { R = R || P.R || {}; return R.arg ? '' : LIVE() ? `Today’s field execution across ${P.num(teamSes().length)} SEs` : `Field execution · ${esc(P.per().label)}`; },
    kicker: () => 'Beat Plans & Field',
    crumbs: (R) => { R = R || P.R || {}; return R.arg ? [['Beat Plans & Field', '#/beat?tab=plans'], [((D.seById[R.arg] || {}).name || R.arg) + ' · beat plan']] : []; },
    hdr2: true, periodSeg: true, filters: ['cluster', 'city', 'store'],
    actions: (R) => ((R && R.arg) ? '' : `<button class="btn sm" data-act="modal" data-n="pb2Focus">${P.ic('route')}Set focus day</button>`), // 2 Dec user (CM-23): focus day also from Beat Plans
    render: (R) => (R.arg ? bxPlanPage(R) : bxMain(R)),
  });

  // Live Tracking page (js/mod-live.js) reuses the same live team map + KPIs; selecting an SE is kept in X.sel
  // #/live shows the same Field Activity (list + Leaflet map, Status / Activity dropdowns, tracking) as Beat Plans › Today’s execution
  P.liveView = (R) => { if (R.q.se && D.seById[R.q.se] && X.liveH !== R.hash) { X.liveH = R.hash; X.sel = R.q.se; X.fly = R.q.se; X.qf = 'all'; X.af = 'all'; if (P.S.t['bx-exec']) P.S.t['bx-exec'].q = ''; } const ses = teamSes(); return `<div class="r-beat r-team bx bx-livep">${bxKpis(ses)}<div class="bx-body">${bxLive(ses, '')}</div></div>`; };
  P.liveSel = () => X.sel || null;

  function bxMain(R) {
    let tab = R.q.tab || 'execution'; if (LEG[tab]) { if (R.q.tab === 'rota') X.bpd = 'n7'; tab = LEG[tab]; } if (!TABS.some(([k]) => k === tab)) tab = 'execution';
    if (X.lastH !== R.hash) { X.lastH = R.hash; if (R.q.tab === 'map') { X.xv = 'map'; if (R.q.se) { X.sel = R.q.se; X.fly = R.q.se; X.mf = 'all'; X.mq = ''; X.qf = 'all'; X.af = 'all'; if (P.S.t['bx-exec']) P.S.t['bx-exec'].q = ''; } } if (R.q.view === 'table' || R.q.view === 'map') X.xv = R.q.view;
    if (R.q.qf) { X.qf = R.q.qf; if (!R.q.view) X.xv = 'table'; } }
    const ses = teamSes();
    const live = LIVE();
    const body = { execution: bxExec, plans: bxPlans, coverage: bxCov }[tab](R, ses);
    const per = P.per();
    const histNote = true ? '' /* 30 Nov user: internal note about sample history is not shown to the CM */ : `<div class="bx-hist">${P.ic('clock')}<span><b>${esc(per.label)}</b> · execution history. Live statuses, issues and the team map apply to Today. Days before today are sample history ${P.illus ? P.illus() : ''}.</span><button class="btn xs" data-act="fset" data-k="period" data-v="today">Show today (live)</button></div>`;
    const tabs = `<nav class="tabs bx-tabs" role="tablist">${TABS.map(([k, l]) => `<a role="tab" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}" href="#/beat?tab=${k}">${esc(l)}</a>`).join('')}${tab === 'plans' ? `<span class="sp"></span><button class="btn sm primary bx-tab-cta" data-act="bxCalOpen">${sm('calendar')} View all beat plans</button>` : ''}</nav>`; // 17 Nov user: day-wise plans CTA on the right of the tab switcher
    /* 24 Nov user: each tab has its own KPIs, so the tabs come first (same as Beat Plan Results) */ return `<div class="r-team bx">${histNote}${tabs}${bxKpis(ses)}<div class="bx-body">${body}</div>${X.full && tab === 'execution' ? bxExecFull(ses) : ''}</div>`;
  }

  /* ---------- AI summary strip above the KPIs (Command Centre pattern) · wording follows the tab and Today vs history ---------- */
  function bxSum(tab, ses) {
    if (!P.aiSum || !ses.length) return ''; const B = P.aiB;
    if (tab === 'plans') {
      // 17 Nov audit: plans are AI-owned · say what the AI changed and why, never "waiting for approval" or leave cover
      const ch = ses.map(aiChOf).filter(Boolean); const RW = { ordered: 'customers ordered on the app before the visit', ordered2: 'customers ordered on the app before the visit', ordnr: 'customers ordered on the app before the visit', nocheck: 'SEs had no check-in, so morning visits moved to the coming days' };
      const top = Object.entries(P.groupBy(ch, (c) => RW[c.k[0]] || 'routine re-sequencing')).sort((a, b) => b[1].length - a[1].length)[0];
      const withP = ses.filter(withPlan).length; /* 18 Nov audit: same denominator as the KPIs */ const tv = P.sum(ses.map((s) => fut(s, 1)), 'planned');
      return P.aiSum(ch.length ? `AI changed ${P.num(ch.length)} plan${ch.length === 1 ? '' : 's'} today` : 'Plans unchanged', ch.length ? '' : 'pos', [
        ch.length ? `mainly because ${esc(top[0])} (${B(P.num(top[1].length))})` : 'no AI changes since the plans were generated',
        `${B(P.num(withP))} of ${P.num(ses.length)} SEs have a plan today`, `tomorrow ${B(P.num(tv))} visits planned`]);
    }
    if (tab === 'coverage') {
      // 17 Nov audit: name the dark store, why it is uncovered, and the one lever the CM has (a focus day)
      const { rows } = covData(ses); const u = rows.filter(isUncov); const uH = u.filter((r) => r.prio === 'High').length;
      const worst = Object.entries(P.groupBy(u, (r) => r.m.store)).sort((a, b) => b[1].length - a[1].length)[0];
      const WHY = { followup: 'follow-ups not in any plan', repeat: 'reorders due but not planned', first_order: 'new customers without a first order', reactivation: 'lapsed customers not planned' };
      const cause = worst ? Object.entries(P.groupBy(worst[1], (r) => (r.cov === 'pnv' ? 'pnv' : r.kind))).sort((a, b) => b[1].length - a[1].length)[0] : null;
      const share = rows.length ? u.length / rows.length : 0;
      return P.aiSum(share <= 0.15 ? 'Well covered' : share <= 0.35 ? 'Coverage gaps' : 'Large coverage gaps', share <= 0.15 ? 'pos' : share <= 0.35 ? '' : 'neg', [
        `${B(P.num(u.length), u.length ? 'neg' : '')} of ${P.num(rows.length)} due customers uncovered${uH ? ` (${B(P.num(uH), 'neg')} high priority)` : ''}`,
        worst ? `biggest gap: ${B(esc(P.storeName(worst[0]).replace(/ \(.*\)/, '')))} · ${P.num(worst[1].length)} customers, mostly ${cause[0] === 'pnv' ? 'planned today but not visited yet' : esc(WHY[cause[0]] || 'due customers not planned')}` : '',
        worst ? '<button class="linkbtn" data-act="modal" data-n="bxFocus">Set focus day</button>' : '']);
    }
    if (true) return ''; // 18 Nov user: overview "Behind plan" summary removed
    if (LIVE()) {
      // 17 Nov audit: one reason (late starts / long visits / shops closed) and one action (nudge the SEs behind)
      const E = ses.map(ex); const T = (k) => P.sum(E, (e) => e[k]); const planned = T('planned'), done = T('done');
      const bs = ses.filter(withPlan).filter(XSTF[1][2]); const onPlan = ses.filter(withPlan).length; const sh = onPlan ? bs.length / onPlan : 0;
      const causeOf = (s) => { const e = ex(s); if (s.att.status === 'late' || s.att.status === 'nci' || s.att.status === 'absent' || !e.done) return 'late'; if (e.skipped) return 'closed'; return 'long'; };
      const CW = { late: 'late starts', closed: 'shops closed or skipped', long: 'long visits' };
      const top = bs.length ? Object.entries(P.groupBy(bs, causeOf)).sort((a, b) => b[1].length - a[1].length)[0] : null;
      return P.aiSum(sh <= 0.08 ? 'On track' : sh <= 0.2 ? 'Slipping' : 'Behind plan', sh <= 0.08 ? 'pos' : 'neg', [
        `${B(P.num(done))} of ${P.num(planned)} visits done`, bs.length ? `${B(P.num(bs.length), 'neg')} SEs behind, mainly ${CW[top[0]]} (${P.num(top[1].length)})` : 'no SE behind plan',
        bs.length ? `<button class="linkbtn" data-act="modal" data-n="nudge" data-ses="${bs.map((s) => s.id).join(',')}" data-pri="High">Nudge ${nOf(bs.length, 'SE')}</button>` : '']);
    }
    const A = ses.map(agg); const T = (k) => P.sum(A, (a) => a[k]); const pl = T('planned'), dn = T('done'); const c = pl ? dn / pl : 0;
    const below = A.filter((a) => a.planned && a.done / a.planned < 0.75).length; const prM = T('prP') - T('prD');
    return P.aiSum(c >= 0.9 ? 'On plan' : c >= 0.75 ? 'Slightly behind plan' : 'Behind plan', c >= 0.9 ? 'pos' : c >= 0.75 ? '' : 'neg', [
      `${esc(P.per().label)}: ${B(P.pct(c), c >= 0.9 ? 'pos' : c < 0.75 ? 'neg' : '')} of planned visits completed`, `${B(P.num(below), below ? 'neg' : '')} SEs below plan`,
      prM ? `${B(P.num(prM), 'neg')} priority visits missed` : 'no priority visits missed', dn ? `${B(P.pct(T('prod') / dn))} of visits converted to orders` : '']);
  }
  P.css(`.r-team.bx>.ai-sum{margin:0}`);
  /* ---------- four field-execution KPIs ---------- */
  // 17 Nov user: Customers-style KPI · dark number, one line under it, soft red gradient when it needs action, no bar;
  // clicking a card with an AI note opens the insight (its drawer/link moves to "See full breakdown" where it is a link)
  const kpiA = (o) => { const k = o.ai && P.kaiKey ? P.kaiKey(o.ai, o.href && o.href !== '#' ? o.href : null) : null;
    return `${k ? `<div role="button" tabindex="0" class="cc5 c5-kpi s3 kpi-ai ${o.tone || ''}" data-act="kaiOpen" data-k="${k}" ${o.t ? `title="${esc(o.t)}"` : ''}>` : `<a class="cc5 c5-kpi s3 ${o.tone || ''}" href="${o.href || '#'}" ${o.attr || ''} ${o.t ? `title="${esc(o.t)}"` : ''}>`}<div class="c5-kh"><span>${o.l}</span><span class="c5-ic">${P.ic(o.icon || 'activity')}</span></div><div class="c5-hero"><b class="num">${o.v}</b>${o.u ? `<span class="bx-u">${o.u}</span>` : ''}</div><div class="c5-pace">${(o.foot || []).map((x) => `<span>${x}</span>`).join('')}</div>${k ? '</div>' : '</a>'}`; };
  const withPlan = (s) => s.att.status !== 'leave' && s.att.status !== 'off' && ex(s).planned > 0;
  // one KPI component for all four cards: title + icon · value + unit · one indicator bar · one secondary line
  function bxKpis(ses) {
    const seg = (xs) => P.kbar(0, null, xs);
    // 1 Dec user: the number in each KPI line is coloured by how it is doing (green good, orange a little behind, red behind)
    const TC = { pos: '#0b7a47', warn: '#a35a00', neg: '#c0322a' }; const tn = (r, good, ok) => (r >= good ? 'pos' : r >= ok ? 'warn' : 'neg'); const cb = (t, v) => `<b style="color:${TC[t]}">${v}</b>`;
    if (LIVE()) {
      const E = ses.map(ex); const T = (k) => P.sum(E, (e) => e[k]);
      const planned = T('planned'), done = T('done'), inprog = T('inprog'), rem = T('pend') + T('od'), pendN = T('pend'), odN = T('od'), skip = T('skipped'), gen = T('prod');
      const behind = ses.filter(XSTF[1][2]).length; // same rule as the Status filter in Today’s Beat Execution
      const onPlan = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off' && ex(s).planned).length;
      return `<div class="c5-row tm-kpis6 bx-kpis">
        ${kpiA({ tone: planned && done / planned < (D.dayProgress || 0.6) * 0.85 ? 'crit' : '', ai: `<b>${P.num(done)}</b> of ${P.num(planned)} planned visits are done (${P.pct(planned ? done / planned : 0)}); about ${P.pct(D.dayProgress || 0.6)} should be done by now. ${P.num(pendN)} are still pending and ${P.num(odN)} overdue${behind ? `, mostly with the ${P.num(behind)} SEs behind schedule` : ''}.`, l: 'Visit progress', icon: 'route', href: '#/beat?tab=execution&qf=all', v: `${P.num(done)}<small> / ${P.num(planned)}</small>`, t: `Completed planned visits ÷ visits in today’s effective plans. ${P.num(done)} completed + ${P.num(inprog)} in progress + ${P.num(pendN)} pending + ${P.num(odN)} overdue (past planned time) = ${P.num(planned)} planned.`,
          bar: seg([{ v: done, c: '#5cb88e', l: 'Completed' }, { v: inprog, c: '#9db7ec', l: 'In progress' }, { v: odN, c: '#e3827a', l: 'Overdue' }, { v: pendN, c: '#c4ccd9', l: 'Pending' }]), // 18 Nov audit: overdue split from pending · 16 Nov user: pending is shown in the bar (soft red, like the red “pending” count), not as empty grey
          foot: [`Done · ${cb(tn(planned ? done / planned / Math.max(0.05, D.dayProgress || 0.6) : 1, 1, 0.85), P.pct(planned ? done / planned : 0))} · Overdue · ${odN ? cb('neg', P.num(odN)) : '<b>0</b>'}`] })}
        ${kpiA({ ai: behind ? `<b>${P.num(behind)}</b> of ${P.num(onPlan)} SEs with a plan are behind schedule: they have 2+ visits overdue or more visits left than time allows. Call or nudge them before the afternoon slots run out.` : 'Every SE with a plan is on schedule.', l: 'SEs behind schedule', icon: 'clock', tone: behind ? 'crit' : '', href: '#/beat?tab=execution&qf=behind', v: `${P.num(behind)}<small> / ${P.num(onPlan)}</small>`, t: 'Behind = 2+ visits due by now (30-min grace) not done, more visits left than the remaining field time allows, or not started with visits already due. A plan that simply isn’t finished yet is not “behind”.',
          bar: seg([{ v: behind, c: '#e3827a', l: 'Behind schedule' }, { v: Math.max(0, onPlan - behind), c: '#e3e7ef', l: 'Not behind' }]), foot: [`${cb(tn(1 - (onPlan ? behind / onPlan : 0), 0.9, 0.8), P.pct(onPlan ? behind / onPlan : 0))} of SEs with a plan today`] })}
      </div>`;
    }
    const A = ses.map(agg); const T = (k) => P.sum(A, (a) => a[k]); const pl = T('planned'), dn = T('done');
    const below = ses.filter((s, i) => A[i].planned && A[i].done / A[i].planned < 0.75).length; const withP = A.filter((a) => a.planned).length;
    return `<div class="c5-row tm-kpis6 bx-kpis">
      ${kpiA({ l: 'Visit progress', icon: 'route', href: '#/beat?tab=execution', v: `${P.num(dn)}<small> / ${P.num(pl)}</small>`, bar: seg([{ v: dn, c: '#5cb88e', l: 'Completed' }, { v: pl - dn, c: '#d5dbe6', l: 'Not completed by day end' }]), foot: [`${cb(tn(pl ? dn / pl : 1, 0.9, 0.8), P.pct(pl ? dn / pl : 0))} done · <b>${P.num(pl - dn)}</b> not completed by day end`] })}
      ${kpiA({ l: 'Visits generating orders', icon: 'cart', href: '#', attr: 'data-act="drawer" data-n="bxProd"', v: `${P.num(T('prod'))}<small> / ${P.num(dn)}</small>`, bar: P.kbar(dn ? T('prod') / dn : 0), foot: [`${cb(tn(dn ? T('prod') / dn : 0, 0.4, 0.34), P.pct(dn ? T('prod') / dn : 0))} of completed visits · goal 40%`] })}
      ${kpiA({ l: 'SEs below plan', icon: 'clock', href: '#/beat?tab=execution&qf=behind', v: `${P.num(below)}<small> / ${P.num(withP)}</small>`, t: 'Completed under 75% of their planned visits in the period', bar: seg([{ v: below, c: '#e3827a', l: 'Below plan' }, { v: Math.max(0, withP - below), c: '#e3e7ef', l: 'On plan' }]), foot: [`${cb(tn(1 - (withP ? below / withP : 0), 0.9, 0.8), P.pct(withP ? below / withP : 0))} of SEs with a plan`] })}
      ${kpiA({ l: 'Priority visits not completed', icon: 'flag', href: '#', attr: 'data-act="modal" data-n="bxPrio"', v: `${P.num(T('prP') - T('prD'))}<small> / ${P.num(T('prP'))}</small>`, bar: P.kbar(T('prP') ? T('prD') / T('prP') : 0), foot: [`${cb(tn(T('prP') ? T('prD') / T('prP') : 1, 0.95, 0.85), P.pct(T('prP') ? T('prD') / T('prP') : 0))} completed`] })}
    </div>`;
  }

  /* ================= Today’s execution ================= */
  const XQF = [['all', 'All', () => true], ['behind', 'Behind schedule', (s) => { const e = ex(s); return e.st[0] === 'Behind schedule' || (e.st[0] === 'Not started' && e.st[1] === 'crit'); }], ['prio', 'Priority visits at risk', (s) => ex(s).prOD + ex(s).prNow > 0 && !isUnav(s)], ['unav', 'Unavailable', (s) => isUnav(s)], ['done', 'Beat completed', (s) => ex(s).st[0] === 'Beat completed']];
  const HQF = [['all', 'All', () => true], ['behind', 'Below plan', (s) => { const a = agg(s); return a.planned && a.done / a.planned < 0.75; }], ['prio', 'Priority missed', (s) => { const a = agg(s); return a.prP - a.prD > 0; }], ['unav', 'Days unavailable', (s) => agg(s).unav > 0]];
  /* ---------- Who needs the CM, and the one direct intervention that fits (brief, 16 Nov 2026) ----------
     Beat plans are AI-owned (client, 12 Nov): the CM can't edit plans, reassign visits or change visit schedules · only Call SE or Send nudge.
     One case per SE (the most pressing), ranked by urgency, persistence, priority-customer impact and the field time left. */
  const fst = (s) => s.name.split(' ')[0];
  const nOf = (n, w, ws) => n + ' ' + (n === 1 ? w : ws || w + 's');
  const quietAt = (s) => { const e = ex(s); return e.last ? toMin(e.last.t) : null; };
  const noAct = (s) => { if (!LIVE() || !onDuty(s) || s.att.out) return false; const e = ex(s); if (!e.remain || e.inprog || s.act.status === 'visit' || s.act.status === 'call') return false; const q = quietAt(s); return q != null && D.nowMin - q >= 90; };
  const gpsOld = (s) => onDuty(s) && !s.att.out && (s.act.gpsAgo == null || s.act.status === 'offline' || s.act.gpsAgo > 30);
  const gpsNone = (s) => s.act.gpsAgo == null || s.act.status === 'offline';
  const locNote = (s) => (gpsNone(s) ? 'Location unavailable' : 'Location ' + P.ago(s.act.gpsAgo));
  const prLate = (e) => e.vs.filter((v) => v.prio === 'High' && (isOD(v) || v.status === 'skipped'));
  const mN = (v) => (D.mechById[v.mech] || {}).name || 'a customer';
  const persist = (s) => { const h = histRec(s, 1); return !h.unav && h.planned && h.done / h.planned < 0.75; };
  const callA = (s) => ['Call ' + fst(s), 'data-act="call" data-se="' + s.id + '"', 'phone'];
  const nudgeA = (s, txt) => ['Send nudge', 'data-act="modal" data-n="nudge" data-ses="' + s.id + '" data-pri="High" data-text="' + esc(String(txt || '').slice(0, 160)) + '"', 'send'];
  function caseOf(s) {
    if (!LIVE()) return null; const e = ex(s); const a = s.att.status;
    if (!e.planned || a === 'leave' || a === 'off' || (!e.remain && !e.inprog)) return null;
    memo.cs = memo.cs || {}; if (memo.cs[s.id] !== undefined) return memo.cs[s.id];
    const nm = fst(s); const pl = prLate(e); const prN = pl.length; const p0 = pl[0];
    const pn = pl.slice(0, 2).map((v) => mN(v) + ' (' + v.time + ')').join(', ') + (prN > 2 ? ' +' + (prN - 2) : '');
    const exp = 'Completed ' + e.done + ' of ' + e.planned + '; expected ' + e.due + ' by now';
    const noRec = !D.interactions.some((i) => i.day === 0 && i.se === s.id);
    let c = null;
    if (a === 'absent') c = { sev: 0, broad: 'Not started', head: 'Absent · ' + nOf(e.remain, 'visit') + ' planned', ev: prN ? nOf(prN, 'priority visit') + ' overdue' : 'First visit was due ' + e.vs[0].time, act: 'call', txt: 'Hi ' + nm + ', you are marked absent with ' + e.remain + ' visits planned today. Please call me.' };
    else if (a === 'nci') c = { sev: e.due ? 0 : 1, broad: 'Not started', head: 'Not checked in' + (prN ? ' · ' + nOf(prN, 'priority visit') + ' overdue' : e.due ? ' · ' + nOf(e.due, 'visit') + ' due' : ''), ev: noRec ? 'No visits recorded today' : exp, act: 'nudge',
      txt: 'Hi ' + nm + ', you haven’t checked in yet and ' + (prN ? nOf(prN, 'priority visit') + (prN === 1 ? ' is' : ' are') + ' overdue' : nOf(e.due || e.remain, 'visit') + ' are due') + '. Please check in now' + (p0 ? ' and start with ' + mN(p0) : '') + '.' };
    else if (e.idle) c = { sev: 0, broad: 'Behind schedule', head: 'No visit logged by ' + D.nowL, ev: 'Checked in' + (s.att.time ? ' at ' + s.att.time : '') + ' · ' + nOf(e.remain, 'visit') + ' left · time for ' + e.cap, act: 'call', txt: 'Hi ' + nm + ', no visit is logged yet today and ' + e.remain + ' visits are planned. Please start with ' + (p0 ? mN(p0) : 'the nearest stop') + ' now.' };
    else if (e.remain > e.cap + 1) c = { sev: e.remain > e.cap + 3 || e.prRem ? 0 : 1, broad: 'Behind schedule', head: e.remain + ' visits pending, time for ' + e.cap, ev: e.prRem ? nOf(e.prRem, 'priority visit') + ' still pending' : e.due > e.done + e.inprog ? exp : 'Completed ' + e.done + ' of ' + e.planned + ' · field day ends ' + hm(END), act: 'call',
      txt: 'Hi ' + nm + ', ' + e.remain + ' visits are left and there’s time for about ' + e.cap + '. Please do ' + (e.prRem ? 'your priority customers' : 'the nearest stops') + ' first.' };
    else if (prN) c = { sev: 0, broad: 'Priority visits overdue', head: nOf(prN, 'priority visit') + ' overdue', ev: pn, act: prN >= 2 ? 'call' : 'nudge', txt: 'Hi ' + nm + ', ' + mN(p0) + ' (priority) was due at ' + p0.time + ' and isn’t visited yet. Please go there next.' };
    else if (e.lag >= 2) c = { sev: e.lag >= 3 ? 0 : 1, broad: 'Behind schedule', head: 'Behind expected visit progress', ev: exp, act: e.lag >= 3 ? 'call' : 'nudge', txt: 'Hi ' + nm + ', you’ve done ' + e.done + ' of the ' + e.due + ' visits due by now and ' + e.remain + ' are left today. Please pick up the pace.' };
    else if (noAct(s)) { const q = quietAt(s); const long = D.nowMin - q >= 150; c = { sev: long ? 0 : 1, broad: 'No recent activity', head: 'No activity recorded since ' + hm(q), ev: nOf(e.remain, 'visit') + ' left · ' + locNote(s).toLowerCase(), act: long ? 'call' : 'nudge', txt: 'Hi ' + nm + ', no visit or call is recorded since ' + hm(q) + ' and ' + e.remain + ' visits are left. Is everything OK?' }; }
    if (c) {
      c.s = s; c.where = P.storeName(s.store).replace(/ \(.*\)/, ''); /* no area level (client, 12 Nov) */
      c.a = c.act === 'call' ? callA(s) : nudgeA(s, c.txt); c.b = c.act === 'call' ? nudgeA(s, c.txt) : callA(s);
      c.score = (c.sev ? 0 : 100) + prN * 12 + e.prRem * 2 + (a === 'nci' && e.due ? 15 : 0) + Math.max(0, e.remain - e.cap) * 4 + e.lag * 3 + (c.broad === 'No recent activity' ? (D.nowMin - quietAt(s)) / 15 : 0) + (persist(s) ? 6 : 0);
      c.reason = e.idle ? c.head : c.broad === 'Behind schedule' && e.remain > e.cap + 1 ? e.remain + ' visits left · time for ' + e.cap : c.broad === 'Not started' ? c.head.replace(' · ', ' · ') : c.broad === 'Behind schedule' ? exp : c.head;
    }
    memo.cs[s.id] = c; return c;
  }
  // Field Activity order: critical first, then needs attention, then progressing normally (missing GPS is a location note, never "idle" or "absent")
  const tierOf = (s) => { const c = caseOf(s); return c ? (c.sev ? 1 : 0) : gpsOld(s) && ex(s).remain ? 1 : 2; };
  const tierSort = (a, b) => tierOf(a) - tierOf(b) || ((caseOf(b) || {}).score || 0) - ((caseOf(a) || {}).score || 0) || a.name.localeCompare(b.name);
  const nAttr = (s) => { const c = caseOf(s); return 'data-act="modal" data-n="nudge" data-ses="' + s.id + '"' + (c ? ' data-pri="High" data-text="' + esc(c.txt.slice(0, 160)) + '"' : ''); };
  // "Why this visit?" from the customer record (reactivation · first order · repeat order · Partnr brand switch …)
  const whyV = (v) => { const m = D.mechById[v.mech] || {}; const lod = m.lastOrderDays; const w = v.why || '';
    const fq = (w.match(/ordered ([^;]+?) before/) || [])[1];
    if (v.type === 'reactivation') return { k: 'Reactivation', t: 'used to order ' + (fq || 'regularly') + ', now inactive' + (lod != null ? ' (no order in ' + lod + ' days)' : '') };
    if (v.type === 'first_order') return { k: 'First order', t: 'onboarded' + (m.regDaysAgo != null ? ' ' + m.regDaysAgo + ' days ago' : '') + ', hasn’t ordered yet' };
    if (v.type === 'repeat') return { k: 'Repeat order', t: (w ? w.charAt(0).toLowerCase() + w.slice(1) : 'usual reorder date passed') + (lod >= 3 ? ' (last order ' + lod + ' days ago)' : '') };
    if (v.type === 'partnr_switch') { const c = (w.match(/Buys ([^;]+)/) || [])[1]; return { k: 'Partnr brand switch', t: c ? 'buys ' + c + ' instead of Partnr' : 'buys competing products' }; }
    if (v.type === 'add_line') return { k: 'New product line', t: w ? w.charAt(0).toLowerCase() + w.slice(1) : 'room to add a product line' };
    if (v.type === 'intro') return { k: 'Introduction', t: 'transferred from another SE; first visit' };
    return { k: VTL(v.type), t: w || 'routine coverage' }; };
  const whyLine = (v) => { const w = whyV(v); return '<div class="bx-wv"><b>' + esc(w.k) + '</b> · ' + esc(w.t) + '</div>'; };
  const whyMix = (vs, n) => Object.entries(P.groupBy(vs, (v) => whyV(v).k)).sort((a, b) => b[1].length - a[1].length).slice(0, n || 3).map(([k, xs]) => xs.length + ' ' + k.toLowerCase()).join(' · ');
  // when an SE is behind: visits completed, remaining, priority pending and the field time left (Call / Nudge only)
  const bhBox = (s) => { const c = caseOf(s); if (!c) return ''; const e = ex(s); // 16 Nov comment: one plain sentence · who is behind and what share of today's visits should be done by now
    const pd = e.planned ? Math.round(e.due / e.planned * 100) : 0; const pdn = e.planned ? Math.round(e.done / e.planned * 100) : 0;
    const msg = e.due ? `<b>${esc(fst(s))} is ${esc(c.broad.toLowerCase())}</b> · should have completed <b>${pd}%</b> of today’s visits by now, has done <b>${pdn}%</b>.` : `<b>${esc(fst(s))}: ${esc(c.broad.toLowerCase())}</b> · ${esc(c.reason)}.`;
    return '<div class="bx-bh bx-bh1 ' + (c.sev ? 'wn' : '') + '"><div class="h">' + sm('alert', 14) + '<span>' + msg + '</span></div></div>'; };
  function bxIssues(ses) { return ses.map(caseOf).filter(Boolean).sort((a, b) => b.score - a.score || a.s.name.localeCompare(b.s.name)); }
  function bxExec(R, ses) {
    const live = LIVE();
    // A. Needs your intervention · three cards across, View All top-right (Command Centre pattern); today only
    let iss = '';
    if (live) {
      const all = bxIssues(ses); /* 17 Nov user: the 3 cards show 3 different issue types · top SE of each type first, then fill by score */ const shown = (() => { const seen = {}, out = []; all.forEach((x) => { if (out.length < 3 && !seen[x.broad]) { seen[x.broad] = 1; out.push(x); } }); all.forEach((x) => { if (out.length < 3 && out.indexOf(x) < 0) out.push(x); }); return out.sort((a, b) => b.score - a.score); })();
      iss = `<section class="card bx-iss"><div class="bx-ih"><h3>Needs Your Intervention</h3><span class="sp"></span>${all.length > 3 ? `<button class="bx-va" data-act="drawer" data-n="bxIss">View All ${sm('right', 11)}</button>` : ''}</div>
        ${all.length ? (() => { // 16 Nov: one big-number AI insight over the cards (§6.43), built from the same cases
          // 18 Nov audit: same definitions and denominators as the KPI cards · priority open = planned high-priority − completed (all SEs), behind = Status filter rule over SEs with a plan
          const xs = ses.map(ex); const prO = P.sum(xs, (e) => e.pr - e.prDone), prL = P.sum(xs, 'prOD'), prS = xs.filter((e) => e.prOD).length;
          const nBh = ses.filter(XSTF[1][2]).length, nPl = ses.filter(withPlan).length;
          const grp = Object.entries(P.groupBy(all, (x) => x.broad)).sort((a, b) => b[1].length - a[1].length); const [gk, gx] = grp[0];
          const GL = (k, n) => { const o = n === 1; return ({ 'Not started': o ? 'hasn’t started (not checked in or absent)' : 'haven’t started (not checked in or absent)', 'Behind schedule': o ? 'is behind schedule' : 'are behind schedule', 'Priority visits overdue': o ? 'has priority visits overdue' : 'have priority visits overdue', 'No recent activity': o ? 'has no visit or call logged recently' : 'have no visit or call logged recently' })[k] || esc(k.toLowerCase()); };
          const crit = all.filter((x) => !x.sev).length;
          return P.aiHero({ pill: 'Pattern found', num: P.num(prO || all.length), unit: prO ? 'priority visits still open' : nOf(all.length, 'SE') + ' need a call or a nudge',
            title: prL ? `${P.num(prL)} ${prL === 1 ? 'is' : 'are'} already overdue across ${nOf(prS, 'SE')}` : `${nOf(all.length, 'SE')} need you today, ${P.num(crit)} critical`,
            why: `<b>${P.num(nBh)}</b> of ${P.num(nPl)} SEs with a plan are behind schedule${all.length > nBh ? `; ${P.num(all.length - nBh)} more ${all.length - nBh === 1 ? 'needs' : 'need'} a call or nudge for overdue priority visits or no recent activity` : ''}.`,
            cta: { label: 'Review ' + nOf(all.length, 'SE'), attr: 'data-act="drawer" data-n="bxIss"' } }); })() : ''}
        ${all.length ? `<div class="bx-ig">${shown.map((x) => issCard(x)).join('')}</div>` : `<div class="note">${sm('check', 13)} No SE needs a call or a nudge right now.</div>`}</section>`;
    }
    // B. Table view (default) | Map view · same rows, same filters; switching never navigates
    /* 4 Dec user: every list is a table, so Today’s beat execution opens as the table; the map is one switch away */ const v = live && X.xv === 'map' ? 'map' : 'table';
    const sw = live ? `<span class="ts13-vw bx-vw" role="group" aria-label="View"><button class="${v === 'map' ? 'on' : ''}" data-act="bxXv" data-v="map" title="Map view" aria-label="Map view" aria-pressed="${v === 'map'}">${P.ic('pin')}</button><button class="${v === 'table' ? 'on' : ''}" data-act="bxXv" data-v="table" title="Table view" aria-label="Table view" aria-pressed="${v === 'table'}">${P.ic('list')}</button></span>` : '';
    return iss + (v === 'map' ? bxLive(ses, sw) : bxExecTable(ses, false, sw));
  }
  P.A.bxXv = (d) => { X.xv = d.v; P.S.pop = null; try { X.keepY = window.scrollY; } catch (e) { /* headless */ } };
  // switching Map ↔ Table never moves the page: keep the scroll position across the re-render
  P.after.push(() => { if (X.keepY == null || typeof window === 'undefined') return; const y = X.keepY; X.keepY = null; window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y)); });
  P.A.bxIssAll = () => { X.issAll = !X.issAll; };
  // one card per SE: name + dark store · one issue heading · one evidence line · the contextual Call / Nudge (the drawer adds the other contact action)
  const issCard = (x, full) => `<div class="bx-ic2 ${x.sev ? 'warn' : 'crit'}"><div class="w"><a href="${P.L.se(x.s.id)}"><b>${esc(x.s.name)}</b></a><span>${esc(x.where)}</span></div><b class="hd">${esc(x.head)}</b><p>${esc(x.ev)}</p><div class="ia"><button class="btn xs" ${x.a[1]}>${sm(x.a[2], 12)}${esc(x.a[0])}</button>${full ? `<button class="btn xs" ${x.b[1]}>${sm(x.b[2], 12)}${esc(x.b[0])}</button><a class="btn xs" href="${P.L.beat(x.s.id)}">Beat plan calendar</a>` : ''}</div></div>`;
  // 16 Nov user: the View-all drawer is a plain white list, ONE line per SE, icon-only Call / Nudge / Beat plan, and a filter for SEs with the most priority visits not done
  /* 23 Dec user: Figma approved (side sheet "Needs your intervention"): name + dark store, what is wrong on one line, one tag, Call and Nudge */
  const issRow = (x) => { const e = ex(x.s); const pl = Math.max(0, (e.pr || 0) - (e.prDone || 0)); const acts = [x.a, x.b].filter(Boolean);
    const callA = acts.find((t) => t[2] === 'phone'), nudA = acts.find((t) => t[2] === 'send') || acts.find((t) => t !== callA);
    const tg = pl ? P.badge(`${P.num(pl)} priority pending`, 'crit', true) : P.badge(esc(xSt(x.s)[0] || 'Behind schedule'), 'warn', true);
    return `<div class="bx-irow bx-irow2"><a class="bx-irn" href="${P.L.se(x.s.id)}">${P.av(x.s.name, x.s.photo, 'sm')}<span><span class="bx-irt"><b>${esc(x.s.name)}</b><i>${esc(x.where)}</i></span><em title="${esc(x.ev)}">${esc(x.head)}</em></span></a><span class="bx-irtg">${tg}</span><span class="bx-ira" data-stop="1">${callA ? `<button class="btn xs icon" ${callA[1]} title="${esc(callA[0])}" aria-label="${esc(callA[0])}">${sm('phone', 14)}</button>` : ''}${nudA ? `<button class="btn xs icon" ${nudA[1]} title="${esc(nudA[0])}" aria-label="${esc(nudA[0])}">${sm('send', 14)}</button>` : ''}</span></div>`; };
  P.A.bxIssF = (d) => { X.issF = d.v; };
  P.drawers.bxIss = () => { const all = bxIssues(teamSes()); const f = X.issF === 'prio' ? 'prio' : 'all';
    const pl = (x) => Math.max(0, (ex(x.s).pr || 0) - (ex(x.s).prDone || 0)); const nP = all.filter((x) => pl(x) > 0).length;
    const xs = f === 'prio' ? all.filter((x) => pl(x) > 0).sort((a, b) => pl(b) - pl(a)) : all;
    return { title: 'Needs your intervention', sub: `${all.length} SEs · ${f === 'prio' ? 'most priority visits not done first' : 'ordered by urgency'}`, wide: true,
      body: `<div class="bx-irf bx-irtabs" role="tablist">${[['all', 'All', all.length], ['prio', 'High priority', nP]].map(([k, l, n]) => `<button type="button" role="tab" aria-selected="${f === k}" class="${f === k ? 'on' : ''}" data-act="bxIssF" data-v="${k}">${l}<span>${P.num(n)}</span></button>`).join('')}</div><div class="bx-irl">${xs.map(issRow).join('') || P.empty('No SE has priority visits pending', '', 'check')}</div>`,
      foot: xs.length ? `<button type="button" class="btn primary" data-act="modal" data-n="nudge" data-ses="${xs.map((x) => x.s.id).join(',')}">Nudge all ${P.num(xs.length)}</button>` : '' }; };
  const actBadge = (s) => (isUnav(s) || s.att.status === 'nci' ? '<span class="faint">—</span>' : P.actB(s));
  // three distinct concepts: attendance · current activity · beat execution
  const ATTX = { nci: 'Not checked in', absent: 'Absent', leave: 'On leave', off: 'Weekly off' };
  const xSt = (s) => { const e = ex(s); const a = s.att.status;
    if (a === 'leave' || a === 'off' || !e.planned) return ['Not scheduled', '', a === 'leave' || a === 'off' ? ATTX[a] : 'No plan today'];
    if (e.remain + e.inprog === 0) return ['Completed', 'pos', `${e.done} of ${e.planned} visits done`];
    if (a === 'absent' || a === 'nci') return ['Not started', e.due ? 'crit' : '', ATTX[a] + (e.prOD ? ` · ${e.prOD} priority visit${e.prOD === 1 ? '' : 's'} overdue` : e.due ? ` · ${e.due} visits due` : '')];
    const st = e.st[0] === 'Beat completed' ? 'Completed' : e.st[0]; return [st, e.st[1], e.st[2]]; };
  P.bxXSt = xSt; P.bxEx = (s) => ex(s); /* 8 Dec: the beat numbers behind each status, for the VP Field pages */
  const callsDn = (s) => callsOf(s).filter((c) => c.st === 'Completed' || c.st === 'Unanswered').length;
  // recorded activity and GPS are separate facts: no GPS is a location note, never “no activity”
  const actK2 = (s) => (!onDuty(s) ? 'off' : noAct(s) ? 'none' : gpsNone(s) ? 'nogps' : s.act.status);
  const ACTL = { visit: 'On visit', call: 'Calling', travel: 'Travelling', store: 'At dark store', idle: 'Idle', none: 'No recent activity', nogps: 'Location unavailable', off: '—' };
  const XSTF = [['all', 'All SEs', () => true], ['behind', 'Behind schedule', (s) => xSt(s)[0] === 'Behind schedule' || (xSt(s)[0] === 'Not started' && xSt(s)[1] === 'crit')], ['on', 'On schedule', (s) => xSt(s)[0] === 'On schedule'], ['ns', 'Not started', (s) => xSt(s)[0] === 'Not started'], ['done', 'Completed', (s) => xSt(s)[0] === 'Completed'], ['prio', 'Priority visits at risk', (s) => ex(s).prOD + ex(s).prNow > 0 && !isUnav(s)], ['unsch', 'Not scheduled', (s) => xSt(s)[0] === 'Not scheduled']];
  const XACF = [['all', 'All'], ['visit', 'On visit'], ['call', 'Calling'], ['travel', 'Travelling'], ['store', 'At dark store'], ['none', 'No recent activity'], ['nogps', 'Location old or unavailable'], ['nci', 'Not checked in']];
  const afOK = (s, k) => (k === 'nci' ? s.att.status === 'nci' : k === 'nogps' ? gpsOld(s) : k === 'none' ? noAct(s) : actK2(s) === k);
  P.C.bxQfC = (v) => { X.qf = v; const t = P.S.t['bx-exec']; if (t) t.p = 0; };
  P.C.bxAfC = (v) => { X.af = v; const t = P.S.t['bx-exec']; if (t) t.p = 0; };
  function bxExecRows(ses) {
    const live = LIVE(); const Q = live ? XSTF : HQF; const qf = Q.find((x) => x[0] === X.qf) || Q[0];
    const af = live && X.af && X.af !== 'all' ? X.af : null;
    return { Q, qf, rows: ses.filter(qf[2]).filter((s) => !af || afOK(s, af)) };
  }
  function bxExecTable(ses, full, sw) {
    const live = LIVE(); const { Q, qf, rows } = bxExecRows(ses); const tid = 'bx-exec';
    const cols = live ? [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => P.who(s, s.id) },
      { k: 'store', l: 'Dark store', v: (s) => P.storeName(s.store), r: (s) => `${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}` }, /* no area level (client, 12 Nov) */
      { k: 'act', l: 'Current activity', v: (s) => actK2(s), r: (s) => { const k = actK2(s); if (k === 'off') return `<span class="faint">—</span>${ATTX[s.att.status] ? `<div class="muted small">${ATTX[s.att.status]}</div>` : ''}`; if (k === 'none') return `<span class="bx-pill crit">No recent activity</span><div class="muted small">Nothing recorded since ${hm(quietAt(s))}</div>`; if (k === 'nogps') return `<span class="bx-pill">Location unavailable</span><div class="muted small">No GPS · activity unknown</div>`; return `${P.actB(s)}${gpsOld(s) ? `<div class="warn-t small">${esc(locNote(s))}</div>` : ''}`; } },
      { k: 'vi', l: 'Visits', num: 1, v: (s) => ex(s).done, r: (s) => (ex(s).planned ? `<b>${ex(s).done}</b><span class="muted"> / ${ex(s).planned}</span>${ex(s).inprog ? `<div class="muted small">+${ex(s).inprog} underway</div>` : ''}` : '<span class="faint">—</span>'), tip: 'Completed / planned' },
      { k: 'ca', l: 'Calls', num: 1, v: (s) => callsDn(s), r: (s) => (callsOf(s).length ? `<b>${callsDn(s)}</b><span class="muted"> / ${callsOf(s).length}</span>` : '<span class="faint">—</span>'), tip: 'Completed / planned' },
      { k: 'pr', l: 'Priority visits', num: 1, v: (s) => ex(s).prDone, r: (s) => (ex(s).pr ? `<b>${ex(s).prDone}</b><span class="muted"> / ${ex(s).pr}</span>${ex(s).prOD && !isUnav(s) ? `<div class="neg small">${ex(s).prOD} past planned time</div>` : ''}` : '<span class="faint">—</span>'), tip: 'Completed / assigned' },
      { k: 'last', l: 'Last activity', v: (s) => (ex(s).last ? toMin(ex(s).last.t) : 0), r: (s) => (ex(s).last ? `${ex(s).last.t}<div class="muted small bx-ell">${esc(ex(s).last.l)}</div>` : '<span class="faint">None today</span>') },
      { k: 'st', l: 'Execution status', v: (s) => ['Behind schedule', 'Not started', 'On schedule', 'Completed', 'Not scheduled'].indexOf(xSt(s)[0]) + (xSt(s)[1] === 'crit' ? -0.5 : 0), r: (s) => { const x = xSt(s); return `<span title="${esc(x[2] || '')}">${P.badge(x[0], x[1], true)}</span>`; /* 16 Nov comment: no sub-text under the status; the reason is the hover */ } },
      { k: 'menu', l: '', nosort: 1, r: bxMenu },
    ] : [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => P.who(s, s.id) },
      { k: 'store', l: 'Dark store', v: (s) => P.storeName(s.store), r: (s) => esc(P.storeName(s.store).replace(/ \(.*\)/, '')) },
      { k: 'wd', l: 'Days worked', num: 1, v: (s) => agg(s).worked, r: (s) => { const a = agg(s); return `${a.worked}<small class="muted"> / ${a.worked + a.unav}</small>${a.unav ? `<div class="muted small">${a.unav} unavailable</div>` : ''}`; }, tip: 'Days worked out of the period’s working days (weekly offs excluded)' },
      { k: 'pl', l: 'Planned', num: 1, v: (s) => agg(s).planned, r: (x) => P.num(+(((s) => agg(s).planned)(x)) || 0) },
      { k: 'dn', l: 'Completed', num: 1, v: (s) => agg(s).done, r: (s) => `<b>${agg(s).done}</b>` },
      { k: 'sm', l: 'Not completed', num: 1, v: (s) => agg(s).missed, r: (s) => P.num(agg(s).missed) },
      { k: 'pd', l: 'With orders', num: 1, v: (s) => agg(s).prod, r: (x) => P.num(+(((s) => agg(s).prod)(x)) || 0) },
      { k: 'pr', l: 'Priority done / total', num: 1, v: (s) => agg(s).prD / Math.max(1, agg(s).prP), r: (s) => `${agg(s).prD} / ${agg(s).prP}` },
      { k: 'st', l: 'Completion', v: (s) => (agg(s).planned ? agg(s).done / agg(s).planned : -1), r: (s) => { const a = agg(s); if (!a.planned) return P.badge('Unavailable', '', true); const r = a.done / a.planned; return `${P.badge(r >= 0.9 ? 'Beat completed' : r >= 0.75 ? 'On plan' : 'Below plan', r >= 0.9 ? 'pos' : r >= 0.75 ? 'info' : 'warn', true)}<div class="muted small">${P.pct(r)} of planned</div>`; } },
      { k: 'menu', l: '', nosort: 1, r: bxMenu },
    ];
    const dd = live ? `${P.ddF('bxqf', 'Status', Q.map(([k, l, fn]) => [k, l, ses.filter(fn).length]), qf[0], 'bxQfC', { on: qf[0] !== 'all' })}${P.ddF('bxaf', 'Activity', XACF.map(([k, l]) => [k, l, k === 'all' ? ses.length : ses.filter((s) => afOK(s, k)).length]), X.af || 'all', 'bxAfC', { on: X.af && X.af !== 'all' })}`
      : P.ddF('bxqf', 'Show', Q.map(([k, l, fn]) => [k, l, ses.filter(fn).length]), qf[0], 'bxQfC', { on: qf[0] !== 'all' });
    const qv = (P.S.t[tid] || {}).q || ''; const sOpen = X.tsq || qv;
    const srch = sOpen ? `<label class="ts13-q bx-sq">${P.ic('search')}<span class="sr">Search SEs</span><input id="tq-${tid}${full ? '-f' : ''}" data-in="tq" data-t="${tid}" value="${esc(qv)}" placeholder="Search SE or ID"></label>` : `<button class="btn sm icon" data-act="bxTsq" title="Search SEs" aria-label="Search SEs">${P.ic('search')}</button>`;
    const ctl = `<div class="bx-ctl">${srch}${dd}
      ${full ? `<button class="btn sm icon" data-act="bxFull" title="Collapse" aria-label="Collapse table">${MINI}</button>` : ''}${sw && !full ? sw : ''}</div>`;
    const head = `<div class="bx-th"><div><h3>${live ? 'Today’s beat execution' : 'Beat execution history'}</h3>${live && P.R && P.R.name === 'beat' && !(P.role && P.role() === 'vp') ? '<p class="bx-sub">Done so far / planned or target</p>' : ''}</div><span class="sp"></span>${ctl}</div>`;
    const tbl = P.table({ id: tid, rows, cols, bar: false, noCols: true, select: false, rowGo: (s) => P.L.beat(s.id), search: (s) => s.name + ' ' + s.id + ' ' + P.storeName(s.store), noun: 'SEs', sort: { k: 'st', d: 1 }, pageSize: 25,
      empty: { t: 'No SEs match', s: 'Change the Status or Activity filter, or the search.' } });
    BXV = rows;
    // 16 Nov comment: rows that need the Manager (behind schedule, or not started with visits due) get the soft attention wash + red status, so they read as "act here"
    /* 17 Nov: only the SEs who need the CM now (the critical intervention cases) are marked · a red dot by the name and a red status, no row wash */ const needs = (sid) => { const s = D.seById[sid]; if (!s) return false; const c = caseOf(s); return !!(c && !c.sev); };
    const tblA = tbl.replace(/<tr class="click([^"]*)" data-act="go" data-href="#\/beat\/(SE-\d+)">/g, (m, c, sid) => (needs(sid) ? `<tr class="click bx-att${c}" data-act="go" data-href="#/beat/${sid}">` : m));
    return full ? head + tblA : `<section class="card bx-tbl">${head}${tblA}</section>`;
  }
  let BXV = [];
  const bxExecFull = (ses) => `<div class="ts9-full" role="dialog" aria-modal="true" aria-label="SE execution, expanded"><div class="ts9-fs" data-act="bxFull"></div><div class="ts9-fp bx-fullp">${bxExecTable(ses, true)}</div></div>`;
  P.A.bxOnMap = (d) => { P.S.pop = null; X.xv = 'map'; X.full = false; X.sel = d.se; X.fly = d.se; X.mf = 'all'; X.mq = ''; X.qf = 'all'; X.af = 'all'; if (P.S.t['bx-exec']) P.S.t['bx-exec'].q = ''; if (!P.R || P.R.name !== 'beat' || P.R.arg || (P.R.q.tab && P.R.q.tab !== 'execution')) P.go('#/beat?tab=execution'); return; };
  P.A.bxTsq = () => { X.tsq = true; setTimeout(() => { const i = document.getElementById('tq-bx-exec'); if (i) i.focus(); }, 30); };
  P.A.bxQf = (d) => { X.qf = d.v; const t = P.S.t['bx-exec']; if (t) t.p = 0; if (P.R && P.R.q && P.R.q.qf) { P.go('#/beat?tab=execution'); } };
  P.A.bxF = (d) => { const a = X.f[d.g]; const i = a.indexOf(d.v); if (i >= 0) a.splice(i, 1); else a.push(d.v); P.keepPop = true; };
  P.A.bxFx = () => { X.f = { st: [], act: [] }; P.keepPop = true; };
  P.A.bxFull = () => { X.full = !X.full; P.S.pop = null; };
  if (typeof document !== 'undefined' && !P._bxEsc) { P._bxEsc = 1; document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && X.full && !P.S.drawer && !P.S.modal) { X.full = false; P.render(); } }); }
  P.A.bxCsv = () => {
    const t = P.S.t['bx-exec'] || {}; let rows = BXV; if (t.q) { const q = t.q.toLowerCase(); rows = rows.filter((s) => (s.name + ' ' + s.id + ' ' + P.storeName(s.store)).toLowerCase().includes(q)); }
    const live = LIVE();
    const head = live ? ['SE', 'ID', 'Dark store', 'Activity', 'Planned', 'Completed', 'Underway', 'Pending', 'Overdue', 'Priority done', 'Priority total', 'Last activity', 'Status'] : ['SE', 'ID', 'Dark store', 'Days worked', 'Planned', 'Completed', 'Skipped', 'Missed', 'Visits with orders', 'Priority done', 'Priority total'];
    const csv = [head].concat(rows.map((s) => { if (live) { const e = ex(s); return [s.name, s.id, P.storeName(s.store), (P.ACT[s.act.status] || [''])[0], e.planned, e.done, e.inprog, e.pend, e.od, e.prDone, e.pr, e.last ? e.last.t + ' ' + e.last.l : '', e.st[0]]; } const a = agg(s); return [s.name, s.id, P.storeName(s.store), a.worked, a.planned, a.done, a.skipped, a.missed, a.prod, a.prD, a.prP]; }))
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `beat-execution-${P.S.f.period}.csv`; document.body.appendChild(a); a.click(); a.remove(); P.toast(`Downloaded ${rows.length} SEs as CSV`, { icon: 'download' }); } catch (e) { P.toast('Download not available here', { err: 1 }); }
    return false;
  };
  function bxMenu(s) {
    const id = 'bxm-' + s.id; const open = P.S.pop === id; const e = ex(s);
    const c = caseOf(s); const call = [`${sm('phone')} Call SE`, `href="#" data-act="call" data-se="${s.id}"`], ndg = [`${sm('send')} Send nudge`, `href="#" ${nAttr(s)}`];
    // the CM's only levers are Call SE and Send nudge (contextual one first); the rest is navigation
    const items = c && c.act === 'call' ? [call, ndg] : [ndg, call]; items.push([`${sm('route')} Beat plan calendar`, `href="${P.L.beat(s.id)}"`]);
    if (onDuty(s)) items.push([`${sm('pin')} View on map`, `href="#" data-act="bxOnMap" data-se="${s.id}"`]); items.push([`${sm('users')} View profile`, `href="${P.L.se(s.id)}"`]);
    return `<span class="bx-mw" data-stop="1"><button class="btn xs icon" data-act="pop" data-id="${open ? '' : id}" aria-label="Actions for ${esc(s.name)}" aria-expanded="${open}">${P.ic('more')}</button>${open ? `<div class="pop r tm-menu" data-stop="1">${items.map(([l, a]) => `<a ${a}>${l}</a>`).join('')}</div>` : ''}</span>`;
  }

  /* ---------- KPI drill-down drawers ---------- */
  P.drawers.bxProd = () => {
    const ses = teamSes();
    if (!LIVE()) { const A = ses.map(agg); const T = (k) => P.sum(A, (a) => a[k]); return { title: 'Visits with orders · ' + esc(P.per().label), sub: 'Sample history for earlier days', body: `<div class="bx-sum">${[['Completed', T('done')], ['With an order', T('prod')], ['No order', T('done') - T('prod')]].map(([l, v]) => `<div><span>${l}</span><b>${P.num(v)}</b></div>`).join('')}</div><div class="note">Visit-level records are available for Today. Switch the period to Today to open individual visits.</div>` }; }
    const vs = []; ses.forEach((s) => plan(s.id).visits.filter((v) => v.status === 'done').forEach((v) => vs.push({ s, v, i: v.interaction && D.intById[v.interaction] })));
    // an order the same customer placed later today (never counted as the visit's order; shown as possibly influenced, using the attribution rule)
    const later = (x) => { if (!x.i) return null; const t = toMin(x.i.time); return D.orders.find((o) => o.mech === x.v.mech && o.daysAgo === 0 && toMin(o.time) >= t && o.id !== x.i.order) || null; };
    const INF = { assisted: 'placed by the SE', influenced: 'possibly influenced by this visit', organic: 'organic' };
    const ISS = (k) => String(k).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    const P1 = vs.filter((x) => isProd(x.v)), N1 = vs.filter((x) => !isProd(x.v)); const t = X.prodT === 'non' ? 'non' : 'prod'; const list = t === 'prod' ? P1 : N1; const NL = N1.filter(later).length;
    const row = (x) => { const m = D.mechById[x.v.mech]; const o = x.i && x.i.order ? D.orderById[x.i.order] : null; const lo = isProd(x.v) ? null : later(x);
      const out = !x.i ? '<span class="faint">No visit record</span>' : isProd(x.v) ? `${x.i.outcome === 'Order placed' ? P.badge('Order taken at the visit', 'pos', true) : P.badge('Order linked to the visit', 'info', true)}<div class="muted small">${o ? `${P.inr(o.amount)} · <a href="${P.L.order(o.id)}">${esc(o.id)}</a>` : 'Order value not recorded'}</div>`
        : `${esc(x.i.outcome)}${(x.i.issues || []).length ? `<div class="muted small">SE recorded: ${esc(x.i.issues.map(ISS).join(', '))}</div>` : '<div class="faint small">No reason recorded</div>'}${lo ? `<div class="small mt4">${P.badge('Ordered later today', 'info', true)} ${P.inr(lo.amount)} at ${esc(lo.time)} · ${INF[P.orderInfl(lo)] || 'organic'}</div>` : ''}`;
      return `<tr><td class="num">${x.i ? x.i.time : x.v.time}</td><td>${esc(x.s.name)}</td><td><a href="${P.L.mech(m.id)}">${esc(m.name)}</a></td><td class="small">${esc(VTL(x.v.type))}${x.v.objective ? `<div class="muted small">${esc(x.v.objective)}</div>` : ''}</td><td>${out}</td><td>${x.i ? `<a href="${P.L.int(x.i.id)}">Visit record</a>` : ''}</td></tr>`; };
    return { title: 'Visits with orders · today', sub: `${P.num(P1.length)} of ${P.num(vs.length)} completed visits have an order recorded with the visit`, wide: true,
      body: `${P.pills([['prod', `With an order · ${P1.length}`], ['non', `No order · ${N1.length}`]], t, (id) => `data-act="bxProdT" data-v="${id}"`)}
        <div class="note mt8">${t === 'prod' ? 'The visit record carries an order (taken at the visit, or linked to it). Orders customers place on their own are not counted here.' : `Completed visits with no order recorded. The reason is what the SE recorded; none is inferred.${NL ? ` ${NL} of these customers ordered later today.` : ''}`}</div>
        <div class="tbl-wrap mt8"><div class="tscroll"><table class="t"><thead><tr><th>Time</th><th>SE</th><th>Customer</th><th>Objective</th><th>${t === 'prod' ? 'Order' : 'Recorded outcome'}</th><th></th></tr></thead><tbody>${list.sort((a, b) => toMin(b.v.time) - toMin(a.v.time)).slice(0, 80).map(row).join('') || '<tr><td colspan="6">' + P.empty('None', '') + '</td></tr>'}</tbody></table></div></div>${list.length > 80 ? `<div class="note">Showing the latest 80 of ${list.length}.</div>` : ''}` };
  };
  P.A.bxProdT = (d) => { X.prodT = d.v; };
  P.modals.bxPrio = () => P.drawers.bxPrio(); // 21 Dec user: "this should be a pop-up not a side drawer"
  P.drawers.bxPrio = () => {
    const ses = teamSes();
    if (!LIVE()) { const A = ses.map(agg); return { title: 'Priority visits · ' + esc(P.per().label), sub: 'Sample history for earlier days', body: `<div class="bx-sum">${[['Priority planned', P.sum(A, (a) => a.prP)], ['Completed', P.sum(A, (a) => a.prD)], ['Not completed', P.sum(A, (a) => a.prP - a.prD)]].map(([l, v]) => `<div><span>${l}</span><b>${P.num(v)}</b></div>`).join('')}</div>` }; }
    const rows = []; ses.forEach((s) => plan(s.id).visits.filter((v) => v.prio === 'High' && v.status !== 'done').forEach((v) => rows.push({ s, v, g: isOD(v) || v.status === 'skipped' ? 0 : isNow(v) ? 1 : 2 })));
    const G = ['Overdue', 'Due now', 'Upcoming'];
    // overdue is not missed until the field day has ended
    const stOf = (r) => (r.v.status === 'skipped' ? ['Skipped by the SE', 'warn'] : r.v.status === 'inprogress' ? ['Underway', 'info'] : r.g === 0 ? (D.nowMin >= END ? ['Missed', 'crit'] : ['Overdue · not visited yet', 'crit']) : r.g === 1 ? ['Due now', 'warn'] : ['Scheduled', '']);
    const acts = (r) => { const s = r.s, m = D.mechById[r.v.mech];
      const txt = 'Hi ' + fst(s) + ', ' + m.name + ' (priority) ' + (r.g === 0 ? 'was due at ' + r.v.time + ' and isn’t visited yet. Please go there next.' : 'is due at ' + r.v.time + '. Please make sure you cover it.');
      const call = `<button class="btn xs" data-act="call" data-se="${s.id}">${sm('phone', 12)}Call SE</button>`, ndg = `<button class="btn xs" data-act="modal" data-n="nudge" data-ses="${s.id}" data-pri="High" data-text="${esc(txt.slice(0, 160))}">${sm('send', 12)}Send nudge</button>`, vp = `<a class="btn xs" href="${P.L.beat(s.id)}">View plan</a>`;
      const callFirst = r.g === 0 && (s.att.status === 'nci' || s.att.status === 'absent' || prLate(ex(s)).length >= 2);
      return r.g === 2 ? vp + ndg : callFirst ? call + ndg + vp : ndg + call + vp; };
    /* 23 Dec user: Figma approved (pop-up "Priority visits remaining"). Two groups, Overdue and Due later today, each visit a small card:
       name + tag, time · SE · objective, the reason, then Call SE / Send nudge. "Nudge the N SEs" in the footer for the overdue SEs. */
    const card = (r) => { const m = D.mechById[r.v.mech]; const st = r.g === 0 ? stOf(r) : r.v.status === 'inprogress' ? ['Underway', 'info'] : [`Due at ${r.v.time}`, 'warn']; const w = whyV(r.v); const s = r.s;
      const txt = 'Hi ' + fst(s) + ', ' + m.name + ' (priority) ' + (r.g === 0 ? 'was due at ' + r.v.time + ' and isn’t visited yet. Please go there next.' : 'is due at ' + r.v.time + '. Please make sure you cover it.');
      return `<div class="bx-pv2"><div class="bx-pvh"><span class="bx-pvt"><a href="${P.L.mech(m.id)}"><b>${esc(m.name)}</b></a><small>${r.v.time} · ${esc(s.name)} · ${esc(r.v.objective || VTL(r.v.type))}</small></span>${P.badge(st[0], st[1], true)}</div>
        <p class="bx-pvr">${esc(w.k)} · ${esc(w.t)}</p><span class="bx-pva2" data-stop="1"><button class="btn sm" data-act="call" data-se="${s.id}">${sm('phone', 14)}Call SE</button><button class="btn sm" data-act="modal" data-n="nudge" data-ses="${s.id}" data-pri="High" data-text="${esc(txt.slice(0, 160))}">${sm('send', 14)}Send nudge</button></span></div>`; };
    const GG = [['Overdue', rows.filter((r) => r.g === 0)], ['Due later today', rows.filter((r) => r.g !== 0)]];
    const odSes = [...new Set(GG[0][1].map((r) => r.s.id))];
    return { title: 'Priority visits remaining · today', sub: `${rows.length} not done yet · overdue isn’t missed until the field day ends at ${hm(END)}`, wide: true,
      body: GG.map(([g, xs]) => { xs = xs.slice().sort((a, b) => a.v.tMin - b.v.tMin); return `<div class="bx-pvg"><div class="bx-pvgh">${g}<span class="bx-pvn">${xs.length}</span></div>${xs.length ? xs.slice(0, 40).map(card).join('') + (xs.length > 40 ? `<div class="note">+${xs.length - 40} more</div>` : '') : '<div class="note">None.</div>'}</div>`; }).join(''),
      foot: odSes.length ? `<button type="button" class="btn primary" data-act="modal" data-n="nudge" data-ses="${odSes.join(',')}" data-pri="High">Nudge the ${P.num(odSes.length)} SE${odSes.length === 1 ? '' : 's'}</button>` : '' };
  };

  /* ================= Beat plans ================= */
  const PST = (s) => { const e = ex(s); const b = e.b;
    if (isUnav(s)) return ['Unavailable', '', UNAV[s.att.status] + (e.planned ? ` · ${e.planned} visits assigned` : '')];
    if (!e.planned) return ['No plan', '', 'Nothing generated for today'];
    if (b.dirty) return ['Changes not published', 'warn', 'Manager edits waiting'];
    if (e.remain + e.inprog === 0) return ['Completed', 'pos', `${e.done} done`];
    if (e.done + e.inprog + e.skipped) return ['In progress', 'info', `${e.done}/${e.planned} done`];
    return ['Delivered', 'pos', b.ack ? 'Acknowledged by SE' : 'Not acknowledged yet']; };
  // plans are AI-generated, AI-updated or unchanged · never "Manager modified" (the CM can't edit plans)
  const srcOf = (b) => (b.version > 1 || aiChOf(D.seById[b.se]) ? ['AI updated', 'info'] : ['AI generated', '']);
  const updOf = (b) => { const c = aiChOf(D.seById[b.se]); return c ? `${c.t} · AI` : b.version > 1 ? '07:20 · AI' : '06:30 · AI'; };
  /* ---------- Client, 12–13 Nov: the AI updates plans on its own during the day (no CM approval) · the CM just sees what changed and why.
     Mid-day the AI only REMOVES or REPLACES a visit (e.g. the customer ordered on their own before the visit); it never adds one.
     Once an SE finishes the beat, the SE app shows extra customers nearby · those are suggestions, not added to the plan. ---------- */
  const AICH = [
    ['ordered', 'Replaced', () => 'Ordered on the app before the visit; the replacement is due and on the same route'],
    ['ordered2', 'Replaced', () => 'Reordered on their own this morning; the replacement’s reorder is due, same route'],
    ['ordnr', 'Removed', () => 'Ordered on their own before the visit; no due customer close enough to replace it'],
    ['nocheck', 'Removed for today', () => 'No check-in for 4 hours, so the morning visits go into the coming days'],
  ];
  // one AI change record per SE (sample, seeded): what changed, which customer, when and why. The removed customer is no longer in the plan;
  // the replacement is one of the plan's pending visits. Removed / replaced visits stay listed in the plan's history.
  function aiChOf(s) {
    if (!s) return null; fresh3(); memo.ai = memo.ai || {}; if (memo.ai[s.id] !== undefined) return memo.ai[s.id];
    const r = D.seeded('aich' + s.id); const b = D.beats[s.id]; let x = null;
    if (r() <= 0.35 && b && b.visits.length) {
      const k = AICH[Math.floor(r() * AICH.length)];
      if (k[0] !== 'nocheck' || s.att.status === 'nci') {
        const inPlan = new Set(b.visits.map((v) => v.mech)); const alt = mechsBook(s).filter((m) => !inPlan.has(m.id)); const out = alt.length ? alt[Math.floor(r() * alt.length)] : null;
        const pend = b.visits.filter((v) => v.status === 'planned'); const inn = k[1] === 'Replaced' && pend.length ? D.mechById[pend[Math.floor(r() * pend.length)].mech] : null;
        const t = `${String(10 + Math.floor(r() * 5)).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`;
        const what = k[0] === 'nocheck' ? 'Morning visits moved to the coming days' : inn && out ? `${out.name} → ${inn.name}` : `${out ? out.name : 'A customer'} taken off the plan`;
        x = { s, k, t, out, inn, what, why: k[2]() };
      }
    }
    memo.ai[s.id] = x; return x;
  }
  P.A.bxAichT = () => { P.S.bxAichC = !P.S.bxAichC; };
  function aiChanges(ses) {
    const rows = ses.map(aiChOf).filter(Boolean); if (!rows.length) return '';
    const by = P.groupBy(rows, (x) => x.k[1]); const sum = Object.entries(by).map(([l, xs]) => `${P.num(xs.length)} ${l.toLowerCase()}`).join(' · ');
    const list = rows.sort((a, b) => b.t.localeCompare(a.t)).slice(0, 4); AICH_ALL = rows; // 17 Nov user: "See all" opens the full list in a side panel
    // 1 Dec user: the section can be collapsed (remembered for the session); rows sit in one white panel
    const col = !!P.S.bxAichC;
    return `<div class="bx-aich ${col ? 'is-col' : ''}"><div class="h">${sm('sparkle', 15)}<b>Changed by the AI today</b><span class="sp"></span>${rows.length > 4 && !col ? `<button type="button" class="linkbtn bx-aich-all" data-act="modal" data-n="bxAichAll">View All</button>` : ''}<button type="button" class="btn sm icon bx-aich-tg" data-act="bxAichT" title="${col ? 'Show' : 'Hide'} the AI changes" aria-label="${col ? 'Show' : 'Hide'} the AI changes" aria-expanded="${!col}">${sm(col ? 'down' : 'up', 14)}</button></div>
      ${col ? '' : '<ul>'}${col ? '' : list.map((x) => `<li><span class="t">${x.t}</span><a href="${P.L.beat(x.s.id)}">${esc(x.s.name)}</a><span class="k">${esc(x.k[1])}</span><span class="w" title="${esc(x.what)} · ${esc(x.why)}">${esc(String(x.why || '').replace(/^./, (c) => c.toUpperCase()))}</span></li>`).join('')}${col ? '' : '</ul>'}
      </div>`;
  }
  P.A.bxAich = () => { X.aich = !X.aich; };
  let AICH_ALL = [];
  P.modals.bxAichAll = () => {
    const rows = AICH_ALL.slice().sort((a, b) => b.t.localeCompare(a.t)); const by = P.groupBy(rows, (x) => x.k[1]);
    const sum = Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([l, xs]) => `<b>${P.num(xs.length)}</b> ${esc(l.toLowerCase())}`).join(' · ');
    const row = (x) => `<li class="bx-aichd-r"><span class="t">${x.t}</span><span class="who">${P.av(x.s.name, x.s.photo, 'sm')}<span><a href="${P.L.beat(x.s.id)}" data-act="close" data-w="modal"><b>${esc(x.s.name)}</b></a><small>${esc(x.what)}</small></span></span><span class="k">${esc(x.k[1])}</span><span class="w">${esc(String(x.why || '').replace(/^./, (c) => c.toUpperCase()))}</span></li>`;
    return { wide: 1, title: `Changed by the AI today · ${P.num(rows.length)}`, sub: 'Beat plans update themselves; no approval needed. Newest first.',
      body: `<div class="bx-aichd"><div class="ds-ai ai-sum" role="note">${P.ic('sparkle').replace('<svg ', '<svg style="width:15px;height:15px;flex:none" ')}<span>${sum} across ${P.num(new Set(rows.map((x) => x.s.id)).size)} SEs today.</span></div><ul>${rows.map(row).join('')}</ul></div>` };
  };
  // "Why this beat plan?" on the individual plan page: the reasons the AI picked these customers, and what it changed today
  // 16 Nov comment: "Why this beat plan?" explains the plan through the SE's own target gaps · the furthest-behind
  // targets this month (actual vs expected by now) and how many of today's visits work on each. Data-driven, no fixed copy.
  function whyGaps(s, e) {
    const m = s.p && s.p.mtd ? s.p.mtd : {}; const T = s.target || {}; const f = D.monthDays ? Math.min(1, (D.elapsedDays || 0) / D.monthDays) : 0;
    const vs = e.vs || []; const inT = (types) => vs.filter((v) => types.includes(v.type));
    const G = [
      { k: 'react', l: 'Reactivations', a: m.react || 0, x: (T.react || 0) * f, full: T.react || 0, n: false, v: inT(['reactivation']), d: 'win back lapsed regulars' },
      { k: 'newc', l: 'New customers', a: m.newc || 0, x: (T.newc || 0) * f, full: T.newc || 0, n: false, v: inT(['first_order', 'intro']), d: 'convert onboarded customers into a first order' },
      { k: 'partnr', l: 'Partnr GMV', a: m.partnr || 0, x: m.ptgt || (T.partnr || 0) * f, full: T.partnr || 0, n: true, v: inT(['partnr_switch']), d: 'pitch a switch to Partnr products' },
      { k: 'gmv', l: 'Retail GMV', a: m.gmv || 0, x: m.tgt || (T.gmv || 0) * f, full: T.gmv || 0, n: true, v: inT(['repeat', 'add_line']), d: 'take due reorders and add new product lines' },
    ].filter((g) => g.x > 0 && g.v.length).map((g) => Object.assign(g, { pace: g.a / g.x })).sort((a, b) => a.pace - b.pace);
    const fmt = (g, v) => (g.n ? P.inr(v) : P.num(Math.round(v)));
    const out = G.slice(0, 3).map((g) => { const val = P.sum(g.v, (v) => v.expected || 0);
      void fmt; void val; return { t: `${g.l} at ${P.pct(Math.min(9.99, g.pace))} of pace`, p: `<b>${P.num(g.v.length)} visit${g.v.length === 1 ? '' : 's'}</b> today to ${g.d}.` }; });
    if (!out.length) out.push({ t: `${P.num(e.planned)} customers due today`, p: esc(whyMix(vs, 4)) || 'Routine coverage · every target is on pace.' });
    return out;
  }
  P.bpWhy = (s) => { const e = ex(s); return e.planned ? `<div class="bp sp-why">${bpWhy(s, e)}</div>` : ''; }; // 21 Dec user: shown at the end of the SE's Activity tab
  function bpWhy(s, e) {
    const pr = e.vs.filter((v) => v.prio === 'High'); const ch = aiChOf(s);
    const card = (t, p) => `<div class="bp-aic"><b>${t}</b><p>${p}</p></div>`;
    return `<section class="card bp-ai"><div class="bp-aih"><h3>${sm('sparkle', 16)}Reasons behind this plan</h3></div><div class="bp-aig">
      ${whyGaps(s, e).map((g) => card(g.t, g.p)).join('')}
    </div></section>`;
  }

  /* ---------- Campaign / focus day: the CM tells the AI what tomorrow's (or this morning's) plans should prioritise, for chosen dark stores or SE cohorts.
     Never mid-day (client, 12 Nov): today can only be set before SE check-ins start at 09:30. ---------- */
  const FOCUS = [['react', 'Reactivation'], ['newc', 'New customers'], ['partnr', 'Partnr brand'], ['regular', 'Regular cycle']];
  D.focusDays = D.focusDays || [];
  // focus days are no longer set here (brief, 16 Nov: they change plan priorities); only sent SKU pitch nudges show
  const focusChips = () => ((D.skuPush || []).length ? `<div class="bx-foc">${(D.skuPush || []).map((p, i) => `<span class="chip" title="${esc(p.skus.map((id) => (D.skuById[id] || {}).name || id).join(' · '))}">${sm('megaphone', 13)} <b>${esc(p.day)}</b> · SKU pitch nudge · ${p.skus.length} SKUs · ${esc(p.offers.join(' + '))} · ${esc(p.scope)}<button data-act="bxPushRm" data-i="${i}" aria-label="Take these SKUs off the pitch list" title="Take these SKUs off the pitch list">${sm('x')}</button></span>`).join('')}</div>` : '');
  P.A.bxFocusRm = (d) => { D.focusDays.splice(+d.i, 1); };
  P.modals.bxFocus = () => { const stores = P.uniq(teamSes().map((x) => x.store)); const late = D.nowMin >= 9 * 60 + 30;
    return { title: 'Set a focus day', sub: 'The AI builds that day’s beat plans around this priority. Set it a day ahead or in the morning, never mid-day.',
      body: `<div class="form">
        <div class="fld"><span class="lb">Day</span><div class="radio-cards"><label><input type="radio" name="day" value="Tomorrow" checked><span><b>Tomorrow</b><span class="muted small">${esc(dayName(1))}</span></span></label><label${late ? ' class="dis" title="Today’s plans are already running · mid-day changes aren’t allowed"' : ''}><input type="radio" name="day" value="Today" ${late ? 'disabled' : ''}><span><b>This morning</b><span class="muted small">${late ? 'Closed at 09:30 when check-ins start' : 'Before check-ins (09:30)'}</span></span></label></div></div>
        <div class="fld"><label for="bf-lead">Main focus</label><select class="inp" id="bf-lead" name="lead">${FOCUS.map(([k, l]) => `<option value="${l}">${l}</option>`).join('')}</select></div>
        <div class="fld"><label for="bf-pct">Share of the day’s visits</label><select class="inp" id="bf-pct" name="pct">${[50, 60, 70, 80].map((p) => `<option ${p === 70 ? 'selected' : ''}>${p}</option>`).join('')}</select><span class="hint">The rest follows each customer’s normal visit cycle.</span></div>
        <div class="fld"><label for="bf-scope">For</label><select class="inp" id="bf-scope" name="scope"><option>All my SEs</option>${['Blue', 'Yellow', 'Orange', 'Green'].map((c) => `<option>${c} cohort SEs</option>`).join('')}${stores.map((id) => `<option>${esc(P.storeName(id))}</option>`).join('')}</select></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="bxFocusSave">Set focus day</button>` }; };
  P.A.bxFocusSave = () => { const v = P.vals('.modal'); D.focusDays.push({ day: v.day || 'Tomorrow', lead: v.lead || 'Reactivation', pct: +(v.pct || 70), scope: v.scope || 'All my SEs' }); P.S.modal = null;
    P.toast(`${v.day || 'Tomorrow'}: AI beat plans for ${v.scope || 'all your SEs'} will put ${v.pct || 70}% of visits on ${String(v.lead || 'Reactivation').toLowerCase()}`); };

  /* ---------- Push SKUs to pitch (client, 13 Nov). Customer offers are set up by the pricing team (weekly or fortnightly) and are read-only here:
     the CM never creates a customer offer. The CM picks 10–15 SKUs from offers already live, for chosen dark stores or SE cohorts, for this morning
     (before check-ins start at 09:30) or tomorrow. SEs get a WhatsApp nudge and the SKUs move to the top of their in-app pitch list. Offer lists below are a mock. ---------- */
  const OFFERS = [
    { id: 'newc', l: 'New-customer offer', n: 24, since: '1 Nov', ids: ['P-OIL-SN5', 'P-LUBE', 'P-AF', 'CH-SPB', 'CH-SPS', 'BSH-SP', 'BULB', 'HORN', 'ASK-BS', 'ASK-DP', 'CAB-ACC', 'CAB-CLT'] },
    { id: 'clear', l: 'Clearance sale', n: 312, since: '4 Nov', ids: ['CAS-ACT-SC', 'MOT-3000', 'HP-RCR', 'SRV-PRO', 'EX-4A', 'EV-BP', 'BMB-DP', 'ROL-CK', 'TVS-CK', 'HERO-CK', 'CL-SPL', 'SPR-PUL', 'ACC-MIR', 'GRS-500'] },
    { id: 'dham', l: 'Partnr Dhamaka', n: 62, since: '1 Nov', ids: null }, // every Partnr SKU
  ];
  const PU_MIN = 10, PU_MAX = 15;
  D.skuPush = D.skuPush || [];
  const offSkus = (o) => (o.ids || D.skus.filter((k) => k.partnr).map((k) => k.id)).filter((id) => D.skuById[id]);
  const offOf = (id, u) => OFFERS.find((o) => o.id === ((u || {}).src || {})[id]) || OFFERS.find((o) => offSkus(o).includes(id)) || OFFERS[0];
  // lifetime orders (approximation from the mock data) · "new" = up to new_max_orders orders (client, 13 Nov)
  const ordCnt = (m) => (m.life === 'neverordered' || m.life === 'firstpending' ? 0 : m.life === 'new' ? m.orders90 || 1 : Math.max(m.orders90 || 0, Math.round((m.gmvLife || 0) / (m.aov || 2000))));
  const isNewC = (m) => ordCnt(m) <= (P.cfg('new_max_orders') || 4);
  const storeTop = (st) => { const r = D.seeded('top' + st); return D.skus.filter((k) => !k.partnr).sort((a, b) => b.gmv - a.gmv).slice(0, 10).map((k) => ({ id: k.id, w: r() })).sort((a, b) => a.w - b.w).map((x) => x.id).slice(0, 6); };
  const scopeSes = (scope) => { const t = teamSes(); if (X.pu && X.pu.ses && scope === X.pu.selL) return t.filter((s) => X.pu.ses.includes(s.id)); if (!scope || scope === 'All my SEs') return t; const c = String(scope).match(/^(\w+) cohort SEs$/); return c ? t.filter((s) => s.cohort === c[1]) : t.filter((s) => P.storeName(s.store) === scope); };
  const pushFor = (s, day) => D.skuPush.filter((p) => p.day === day && scopeSes(p.scope).some((x) => x.id === s.id));
  // the pitch list the SE app builds for one visit: at most 15 SKUs; pushed SKUs first; customers with ≤ new_max_orders orders get
  // new-customer offer SKUs + this store's top sellers + Partnr SKUs; other customers get their usual buys + top sellers + Partnr + live offers
  function pitchOf(s, v) {
    const m = D.mechById[v.mech]; const nw = isNewC(m); const pr = D.skus.filter((k) => k.partnr).map((k) => k.id);
    const pu = P.uniq(pushFor(s, 'Today').flatMap((p) => p.skus));
    const B = (pu.length ? [['pushed by you', pu, PU_MAX]] : []).concat(nw ? [['new-customer offer', offSkus(OFFERS[0]), 5], ['store top sellers', storeTop(s.store), 5], ['Partnr', pr, 5]]
      : [['usual buys', v.products || [], 3], ['store top sellers', storeTop(s.store), 4], ['Partnr', pr, 4], ['live offers', offSkus(OFFERS[1]), 4]]);
    const seen = new Set(); const out = [];
    B.forEach(([l, ids, q]) => { let n = 0; ids.forEach((id) => { if (out.length >= PU_MAX || n >= q || seen.has(id) || !D.skuById[id]) return; seen.add(id); out.push({ id, b: l }); n++; }); });
    return { nw, n: ordCnt(m), list: out, by: P.groupBy(out, (x) => x.b) };
  }
  const pitchLine = (s, v) => { const p = pitchOf(s, v);
    return `<div class="bx-pl" title="${esc(p.list.map((x) => D.skuById[x.id].name).join(' · '))}">${sm('list', 12)}<b>Pitch list · ${p.list.length} SKUs</b><span>${Object.entries(p.by).map(([l, xs]) => `${xs.length} ${esc(l)}`).join(' · ')}</span>${p.nw ? `<em>${p.n} order${p.n === 1 ? '' : 's'} so far · new-customer list</em>` : ''}</div>`; };
  // AI: which live offer fits which dark store, with a why line
  function pushSugs() {
    const st = P.uniq(teamSes().map((x) => x.store)).map((id) => { const ms = D.mechanics.filter((m) => m.store === id && m.se); const nw = ms.filter((m) => m.life !== 'inactive' && isNewC(m)).length;
      const ina = ms.filter((m) => m.life === 'inactive').length; const ps = ms.length ? ms.reduce((a, m) => a + (m.partnrShare || 0), 0) / ms.length : 0;
      return { id, nm: P.storeName(id).replace(/ \(.*\)/, ''), full: P.storeName(id), n: ms.length, nw, ina, ps }; }).filter((x) => x.n);
    if (!st.length) return [];
    const used = new Set(); const top = (f) => { const x = st.slice().sort((p, q) => f(q) - f(p)).find((y) => !used.has(y.id)) || st[0]; used.add(x.id); return x; }; const avg = st.reduce((t, x) => t + x.ps, 0) / st.length;
    const a = top((x) => x.nw / x.n), b = top((x) => x.ina / x.n), c = top((x) => -x.ps);
    return [{ st: a, off: 'newc', why: `${a.nw} of ${a.n} customers have ${P.cfg('new_max_orders') || 4} or fewer orders, so new-customer prices are the easiest hook` },
      { st: b, off: 'clear', why: `${b.ina} customers haven’t ordered in 60+ days; clearance prices give SEs a reason to win them back` },
      { st: c, off: 'dham', why: `Partnr is ${Math.round(c.ps * 100)}% of customers’ buying here vs ${Math.round(avg * 100)}% across your stores` }]
      .filter((x, i, arr) => arr.findIndex((y) => y.st.id === x.st.id) === i);
  }
  const puPick = (o) => offSkus(o).slice().sort((a, b) => D.skuById[b].gmv - D.skuById[a].gmv).slice(0, 12);
  P.A.bxPushOpen = () => { X.pu = { tab: 'newc', sel: [], day: D.nowMin >= 9 * 60 + 30 ? 'Tomorrow' : 'Today', scope: 'All my SEs' }; P.S.modal = { n: 'bxPush' }; P.S.pop = null; };
  // opened from another page (e.g. Customers & Opportunities) with SKUs, SEs and supporting context already chosen
  P.bxPitchOpen = (o) => { const late = D.nowMin >= 9 * 60 + 30; const sel = (o.sel || []).filter((id) => D.skuById[id]).slice(0, PU_MAX);
    X.pu = { tab: 'dham', sel, src: Object.fromEntries(sel.map((id) => [id, 'dham'])), day: late ? 'Tomorrow' : 'Today', scope: o.label, selL: o.label, ses: o.ses || [], ctx: o.ctx || '', txt: o.txt || null };
    P.S.modal = { n: 'bxPush' }; P.S.drawer = null; P.S.pop = null; };
  P.A.bxPuTab = (d) => { X.pu.tab = d.v; };
  P.A.bxPuClr = () => { X.pu.sel = []; };
  P.A.bxPuUse = (d) => { const x = pushSugs()[+d.i]; if (!x) return; X.pu.tab = x.off; X.pu.scope = x.st.full; X.pu.sel = puPick(OFFERS.find((o) => o.id === x.off)); X.pu.src = Object.fromEntries(X.pu.sel.map((id) => [id, x.off])); };
  P.C.bxPuSku = (on, el) => { const u = X.pu; const id = el.dataset.id; u.sel = u.sel.filter((x) => x !== id); if (on && u.sel.length < PU_MAX) { u.sel.push(id); (u.src = u.src || {})[id] = u.tab; } };
  P.C.bxPuDay = (v) => { X.pu.day = v; };
  P.C.bxPuScope = (v) => { X.pu.scope = v; };
  P.A.bxPushRm = (d) => { D.skuPush.splice(+d.i, 1); };
  P.modals.bxPush = () => {
    const u = X.pu || (X.pu = { tab: 'newc', sel: [], day: 'Tomorrow', scope: 'All my SEs' }); const late = D.nowMin >= 9 * 60 + 30; if (late && u.day === 'Today') u.day = 'Tomorrow';
    const o = OFFERS.find((x) => x.id === u.tab) || OFFERS[0]; const ids = offSkus(o).slice().sort((a, b) => D.skuById[b].gmv - D.skuById[a].gmv);
    const n = u.sel.length; const ok = n >= PU_MIN && n <= PU_MAX; const stores = P.uniq(teamSes().map((x) => x.store)); const sg = pushSugs();
    const reach = scopeSes(u.scope).filter((s) => s.att.status !== 'leave' && s.att.status !== 'off').length;
    const mix = Object.entries(P.groupBy(u.sel, (id) => offOf(id, u).l)).map(([l, xs]) => `${xs.length} ${esc(l)}`).join(' · ');
    const radio = (val, t, s2, dis) => `<label${dis ? ' class="dis" title="Today’s plans are already running · mid-day changes aren’t allowed"' : ''}><input type="radio" name="puday" value="${val}" data-ch="bxPuDay" ${u.day === val ? 'checked' : ''} ${dis ? 'disabled' : ''}><span><b>${t}</b><span class="muted small">${s2}</span></span></label>`;
    const txt = u.txt != null ? u.txt : `${u.day === 'Today' ? 'Today' : 'Tomorrow'}, please pitch these ${n || PU_MIN} SKUs on every visit${n ? ': ' + u.sel.slice(0, 2).map((id) => D.skuById[id].name).join(', ') + (n > 2 ? ` +${n - 2} more` : '') : ''}. They’re at the top of your pitch list.`;
    void radio; const dham = o.id === 'dham';
    // 25 Nov user: less text, clear structure · products (offer → SKUs) · who and when · message docked by Send
    return { title: 'Products to pitch', wide: 1, sub: `Pick ${PU_MIN}–${PU_MAX} SKUs from live offers. They go to the top of each SE’s pitch list.`,
      body: `<div class="form bx-pu bx-pu2">
        ${u.ctx || ''}
        ${sg.length && !u.ctx ? `<div class="ds-ai bx-pu2-ai"><div class="h">${sm('sparkle', 14)}<b>AI suggests</b></div>${sg.map((x, i) => `<div class="r"><div><b>${esc(x.st.nm)} · ${esc((OFFERS.find((q) => q.id === x.off) || {}).l)}</b><span>${esc(x.why)}</span></div><button type="button" class="btn xs" data-act="bxPuUse" data-i="${i}">Use</button></div>`).join('')}</div>` : ''}
        <div class="bx-pu2-s"><div class="bx-pu2-h"><b>Products</b><span class="bx-pu-n ${ok ? 'ok' : 'warn'}"><b>${n}</b> of ${PU_MIN}–${PU_MAX} picked${n ? ' <button type="button" class="linkbtn small" data-act="bxPuClr">Clear</button>' : ''}</span></div>
          ${P.pills(OFFERS.map((x) => [x.id, x.l]), o.id, (id) => `data-act="bxPuTab" data-v="${id}"`)}
          <div class="bx-pu-l bx-pu2-l">${ids.map((id) => { const k = D.skuById[id]; const on = u.sel.includes(id); const dis = !on && n >= PU_MAX;
            return `<label class="${on ? 'on' : ''}${dis ? ' dis' : ''}" title="${esc(k.name)}${dis ? ' · 15 SKUs is the most a pitch list can take' : ''}"><input type="checkbox" data-ch="bxPuSku" data-id="${id}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}><span class="nm">${esc(k.name)}</span>${k.partnr && !dham ? P.badge('Partnr', 'info') : ''}<span class="pr num">${P.inr(k.price)}</span></label>`; }).join('')}</div></div>
        <div class="two bx-pu2-w"><div class="fld"><label for="bx-pu-sc">For</label><select class="inp" id="bx-pu-sc" data-ch="bxPuScope">${u.ses && u.selL ? `<option ${u.scope === u.selL ? 'selected' : ''}>${esc(u.selL)}</option>` : ''}<option ${u.scope === 'All my SEs' ? 'selected' : ''}>All my SEs</option>${['Blue', 'Yellow', 'Orange', 'Green'].map((c) => `<option ${u.scope === c + ' cohort SEs' ? 'selected' : ''}>${c} cohort SEs</option>`).join('')}${stores.map((id) => `<option ${u.scope === P.storeName(id) ? 'selected' : ''}>${esc(P.storeName(id))}</option>`).join('')}</select><span class="hint">${reach} SE${reach === 1 ? '' : 's'} working ${u.day === 'Today' ? 'today' : 'tomorrow'}</span></div>
          <div class="fld"><label for="bx-pu-dy">When</label><select class="inp" id="bx-pu-dy" data-ch="bxPuDay"><option value="Tomorrow" ${u.day === 'Tomorrow' ? 'selected' : ''}>Tomorrow · ${esc(dayName(1))}</option><option value="Today" ${u.day === 'Today' ? 'selected' : ''} ${late ? 'disabled' : ''}>This morning${late ? ' · closed at 09:30' : ' · before 09:30'}</option></select></div></div>
      </div>`,
      foot: `<div class="bx-pu2-dock"><label for="bx-pu-tx">WhatsApp message</label><textarea class="inp" id="bx-pu-tx" rows="2" maxlength="160" data-in="bxPuTxt">${esc(txt.slice(0, 160))}</textarea><div class="bx-pu2-ft"><span>Also logged in Nudges.</span><button class="btn primary" data-act="bxPushSave" ${ok && reach ? '' : `disabled title="${!reach ? 'No SEs working in this group' : 'Pick 10 to 15 SKUs'}"`}>${sm('send')} Send to ${reach} SE${reach === 1 ? '' : 's'}</button></div></div>` };
  };
  P.A.bxPushSave = () => { const u = X.pu; if (!u || u.sel.length < PU_MIN || u.sel.length > PU_MAX) return; if (u.day === 'Today' && D.nowMin >= 9 * 60 + 30) u.day = 'Tomorrow';
    const reach = scopeSes(u.scope).filter((s) => s.att.status !== 'leave' && s.att.status !== 'off').length;
    D.skuPush.push({ day: u.day, scope: u.scope, skus: u.sel.slice(), offers: P.uniq(u.sel.map((id) => offOf(id, u).l)), at: P.clock() });
    // a nudge like any other: sent on WhatsApp and recorded in D.nudges (Nudges module); the beat plans don't change
    const ids = scopeSes(u.scope).filter((s) => s.att.status !== 'leave' && s.att.status !== 'off').map((s) => s.id); const el = typeof document !== 'undefined' && document.getElementById('bx-pu-tx');
    const text = String((el && el.value) || u.txt || `Please pitch these ${u.sel.length} SKUs on every visit. They’re at the top of your pitch list.`).slice(0, 160);
    if (ids.length) P.sendNudge({ text, ses: ids, source: 'SKU pitch', pri: 'Medium' }); X.pu.txt = null;
    P.S.modal = null; P.toast(`SKU pitch nudge sent to ${reach} SEs on WhatsApp · ${u.sel.length} SKUs at the top of their pitch list for ${u.day === 'Today' ? 'today' : 'tomorrow'}`, { link: ['Nudges', '#/nudges'] }); };
  P.I.bxPuTxt = (v) => { if (X.pu) X.pu.txt = v; return false; };

  function bxPlans(R, ses) {
    X.bpd = 'today'; const d = X.bpd; // the directory shows today; upcoming days live in the Upcoming plans pop-up const dp = P.pills([['today', 'Today'], ['tom', 'Tomorrow'], ['n7', 'Next 7 days']], d, (id) => `data-act="bxBpd" data-v="${id}"`);
    // the CM's only lever here is a nudge: "SKU pitch nudge" (WhatsApp + pitch list, no plan change). Focus day is removed (it changes plan priorities).
    const head = (t, sub, extra) => `<div class="bx-th"><div><h3>${t}</h3><div class="sub">${sub}</div></div><span class="sp"></span>${extra || ''}</div>`; // 17 Nov comment: SKU pitch nudge moved to Nudges (it's a nudge, not a beat-plan action) // 17 Nov user: future days open in the calendar pop-up
    if (d === 'today') {
      // exactly one system-generated plan per eligible SE per working day (leave / weekly off excluded); no approval step
      const elig = ses.filter((s) => s.att.status !== 'leave' && s.att.status !== 'off'); const gen = elig.filter((s) => ex(s).planned);
      const c = (k) => elig.filter((s) => xSt(s)[0] === k).length; const failed = elig.length - gen.length; const offN = ses.length - elig.length;
      const draft = 0; // no CM edits: plans are AI-owned
      const gSeg = [['In progress', c('On schedule') + c('Behind schedule'), '#9db7ec'], ['Completed', c('Completed'), '#5cb88e'], ['Not started', c('Not started'), '#e8bd52'], ['Not scheduled · leave / weekly off', offN, '#c3cad8'], ['Generation failed', failed, '#e07a72']].filter((x) => x[1] > 0); const gTot = ses.length || 1;
      // 16 Nov comment: plan status shown as a stacked bar, like Team composition
      const gBar = `<div class="bx-gbar" role="img" aria-label="Plan status today">${gSeg.map((x) => { const pc = Math.round(x[1] / gTot * 100); return `<span style="flex:${x[1]} 1 0;background:${P.fill(x[2])}" title="${esc(x[0])}: ${P.num(x[1])} SEs (${pc}%)">${pc >= 8 ? pc + '%' : ''}</span>`; }).join('')}</div>`;
      const cal = R.q.cal === '1'; const calSw = P.pills([['today', 'Today'], ['cal', 'Calendar']], cal ? 'cal' : 'today', (id) => `data-act="bxkGo" data-h="${P.href(id === 'cal' ? { cal: 1 } : { cal: null, cv: null, cd: null })}"`);
      const gHead = `<div class="bxk-h">${sm('sparkle', 16)}<div class="g">${cal ? `<b>${P.num(P.sum(Array.from({ length: CAL_N }, (_, k) => k), (k) => calDay(ses, k).planned))}</b><span>visits planned · next 14 days</span>` : `<b>${P.num(gen.length)} / ${P.num(elig.length)}</b><span>plans generated today</span>`}</div><span class="sp"></span>${calSw}</div>`; // 17 Nov user: Today | Calendar switch on the right of the card header
      if (cal) return `<section class="card bx-tbl">${head('Beat Plan Directory', `Today · ${dayName(0)} · rolling 14-day AI plan per SE, updated on its own · no approval needed`)}${aiChanges(ses)}<div class="bx-gen bxk-gen">${gHead}${calView(R, ses)}</div></section>`;
      const strip = `<div class="bx-gen bxk-gen">${gHead}${gBar}
        <div class="s"><span><i class="ip"></i>In progress <b>${P.num(c('On schedule') + c('Behind schedule'))}</b></span><span><i class="dn"></i>Completed <b>${P.num(c('Completed'))}</b></span><span><i class="ns"></i>Not started <b>${P.num(c('Not started'))}</b></span><span><i></i><span title="Not scheduled: leave or weekly off">Off today</span> <b>${P.num(offN)}</b></span>${failed ? `<span class="crit"><i class="f"></i>Generation failed <b>${P.num(failed)}</b></span>` : ''}${draft ? `<span class="warn">Your unpublished edits <b>${draft}</b></span>` : ''}</div></div>`;
      const tbl = P.table({ id: 'bx-plans', rows: ses, noCols: true, select: false, rowGo: (s) => P.L.beat(s.id), search: (s) => s.name + ' ' + s.id + ' ' + P.storeName(s.store), ph: 'Search SE or dark store', noun: 'plans', sort: { k: 'xs', d: 1 }, pageSize: 25, export: false,
        cols: [{ k: 'n', l: 'SE', v: (s) => s.name, r: (s) => P.who(s, s.id) }, { k: 'st', l: 'Dark store', v: (s) => P.storeName(s.store), r: (s) => esc(P.storeName(s.store).replace(/ \(.*\)/, '')) },
          { k: 'pv', l: 'Planned visits', num: 1, v: (s) => ex(s).planned, r: (s) => (ex(s).planned ? P.num(ex(s).planned) : '<span class="faint">—</span>') }, { k: 'pc', l: 'Planned calls', num: 1, v: (s) => callsOf(s).length, r: (s) => (ex(s).planned ? P.num(callsOf(s).length) : '<span class="faint">—</span>') },
          { k: 'pp', l: 'Priority visits', num: 1, v: (s) => ex(s).pr, r: (s) => (ex(s).planned ? P.num(ex(s).pr) : '<span class="faint">—</span>') },
          { k: 'xs', l: 'Execution status', v: (s) => ['Behind schedule', 'Not started', 'On schedule', 'Completed', 'Not scheduled'].indexOf(xSt(s)[0]), r: (s) => { const x = xSt(s); return `<span title="${esc(x[2] || '')}">${P.badge(x[0], x[1], true)}</span>`; /* 16 Nov comment: no sub-text under the status; the reason is the hover */ } },
          { k: 'why', l: 'Plan mix', nosort: 1, r: (s) => (ex(s).planned ? `<span class="small bx-wmx" title="${esc(whyMix(ex(s).vs, 6))}">${esc(whyMix(ex(s).vs, 2))}</span>` : '<span class="faint">—</span>'), tip: 'Why the AI picked these customers: reactivation, repeat order, first order, Partnr brand switch…' },
          { k: 'up', l: 'Plan source', v: (s) => { const c = aiChOf(s); return c ? 2000 - toMin(c.t) : ex(s).b.version > 1 ? 1000 : 0; }, r: (s) => { if (!ex(s).planned) return '<span class="faint">—</span>'; const b = ex(s).b; const c = aiChOf(s); const src = srcOf(b);
            return `${P.badge(src[0], src[1], true)}<div class="muted small">${c || b.version > 1 ? `<a href="#" data-stop="1" data-act="drawer" data-n="bxHist" data-se="${s.id}">${esc(c ? c.t + ' · ' + c.k[1].toLowerCase() : '07:20 · regenerated')}</a>` : '06:30 · unchanged'}</div>`; } },
          ] });
      // 18 Nov user ("where is the entire beat plan section?"): the SE-by-SE plan list is back under the plan status; "View all beat plans" keeps the day-wise pop-up
      return `<section class="card bx-tbl">${head('Beat Plan Directory', `Today · ${dayName(0)} · rolling 14-day AI plan per SE, updated on its own · no approval needed`)}${aiChanges(ses)}${strip}<div class="bx-plist">${tbl}</div></section>`;
    }
    // future days: part of the rolling 14-day AI plan · planned visits per SE and availability
    const futTbl = (k) => { const F = ses.map((s) => Object.assign({ id: s.id, s }, fut(s, k)));
      return P.table({ id: 'bx-fut' + k, rows: F, noCols: true, select: false, search: (r) => r.s.name + ' ' + P.storeName(r.s.store), ph: 'Search SE or dark store', noun: 'SEs', sort: { k: 'st', d: 1 }, pageSize: 10, export: false,
        cols: [{ k: 'n', l: 'SE', v: (r) => r.s.name, r: (r) => P.who(r.s, r.s.id) }, { k: 'ds', l: 'Dark store', v: (r) => P.storeName(r.s.store), r: (r) => esc(P.storeName(r.s.store).replace(/ \(.*\)/, '')) },
          { k: 'du', l: 'Customers due', num: 1, v: (r) => r.due, r: (r) => (r.unav && !r.conflict ? '<span class="faint">—</span>' : P.num(r.due)), tip: 'Follow-ups, reorders and first orders due that day · the plan picks from these when it is generated' },
          { k: 'av', l: 'Availability', v: (r) => (r.unav ? 1 : 0), r: (r) => (r.unav ? P.badge(r.unav === 'off' ? 'Weekly off' : 'On leave', r.conflict ? 'crit' : '', true) : P.badge('Available', 'pos', true)) },
          { k: 'st', l: 'Plan', v: (r) => (r.unav ? 2 : 1), r: (r) => (r.unav ? `${P.badge(r.unav === 'off' ? 'Weekly off' : 'On leave', '', true)}<div class="muted small">No plan that day · ${r.unav === 'leave' && lvTxt(r.s, r.k) ? lvTxt(r.s, r.k) : 'the AI spreads the visits over the other days'}</div>` : P.badge('AI plan', 'pos', true)) }] }); };
    const daySum = (k) => { const F = ses.map((s) => fut(s, k)); const avail = F.filter((f) => !f.unav).length; const conf = F.filter((f) => f.conflict && !f.fixedTo).length; const dsN = P.uniq(ses.filter((s, i) => !F[i].unav).map((s) => P.storeName(s.store).replace(/ \(.*\)/, ''))); return { avail, off: F.length - avail, conf, dsN, due: P.sum(F.filter((f) => !f.unav), (f) => f.due), planned: P.sum(F, 'planned') }; };
    if (d === 'tom') {
      const t = daySum(1);
      const strip = `<div class="bx-gen">${sm('sparkle', 16)}<div class="g"><b>${P.num(t.avail)}</b><span>SEs scheduled for ${esc(dayName(1))}</span></div><div class="s"><span><i></i>Leave / weekly off <b>${P.num(t.off)}</b></span><span><i class="ns"></i>Customers due <b>${P.num(t.due)}</b></span><span>Rolling 14-day plan · the AI updates it on its own</span></div></div>`;
      return `<section class="card bx-tbl">${head('Tomorrow', `${dayName(1)} · part of each SE’s rolling 7-day AI plan · leave and weekly offs already left out`)}${strip}${futTbl(1)}</section>`;
    }
    // next 7 days: one compact row per day; open a day for its SE-wise assignments
    const days = [1, 2, 3, 4, 5, 6, 7]; const od = X.n7d || null;
    const rows = days.map((k) => { const t = daySum(k); const open = od === k;
      return `<div class="bx-dr ${open ? 'on' : ''}"><button class="h" data-act="bxN7d" data-v="${k}" aria-expanded="${open}"><span class="d"><b>${esc(dayName(k))}</b></span><span class="c">${t.avail ? `<b>${P.num(t.avail)}</b> SEs scheduled` : '<span class="muted">No working SEs</span>'}</span><span class="c muted">${P.num(t.off)} leave / off</span><span class="a">${esc(t.dsN.slice(0, 3).join(' · ') || '—')}</span><span class="c"><span class="muted"><b>${P.num(t.planned)}</b> visits planned</span></span>${P.ic('down')}</button>${open ? `<div class="b">${futTbl(k)}</div>` : ''}</div>`; }).join('');
    return `<section class="card bx-tbl">${head('Next 7 Days', `${dayName(1)} – ${dayName(7)} · the AI plans 7 days ahead for every SE (visits per customer by how often they order) · leave and weekly offs left out`)}<div class="bx-dl">${rows}</div></section>`;
  }
  P.A.bxN7d = (d) => { X.n7d = X.n7d === +d.v ? null : +d.v; };
  /* ---------- Beat plan calendar (17 Nov user): read-only rolling 14-day view (today … today+13) inside the plan-status card.
     Month / Week / Day views; URL keeps the state (?cal=1&cv=month|week|day&cd=<day offset>). Today comes from the live plans; days +1…+13
     reuse the forward schedule (fut) per SE. Plans are AI-owned and update on their own: no edit / approve / reassign here. ---------- */
  const CAL_N = 14;
  const calDt = (k) => { const d = new Date(D.now); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k); return d; };
  const calK = (dt) => Math.round((new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12) - calDt(0)) / 864e5);
  const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const cpD = (t) => { const [d, m] = String(t || '').split(' '); return new Date(calDt(0).getFullYear(), Math.max(0, MON3.indexOf(m)), +d || 1, 12); };
  const CAL_SHORT = { 'CMP-PS20': 'Partnr switch', 'CMP-BRK': 'Brake parts', 'CMP-WB11': 'Win-back', 'CMP-CK': 'Chain kit', 'CMP-FOE': 'First orders', 'CMP-RPT': 'Reorders' };
  // campaign geography: geo { clusters | cities | stores | ses } (Campaigns module) or the older scope [clusters]
  const cpIn = (c, s) => { const g = c.geo; if (!g) return (c.scope || []).includes(s.cluster); if (g.clusters) return g.clusters.includes(s.cluster); if (g.cities) return g.cities.includes(s.city); if (g.stores) return g.stores.includes(s.store); if (Array.isArray(g.ses)) return g.ses.includes(s.id); return false; };
  // focus days: each live / scheduled campaign gets up to two seeded focus days inside the window (not Sundays), for the clusters in its scope;
  // focus days saved in D.focusDays (Today / Tomorrow) are shown too
  function calFocus() {
    const out = [];
    (D.campaigns || []).filter((c) => (c.status === 'Active' || c.status === 'Upcoming') && c.beat !== false).forEach((c) => {
      const a = Math.max(0, calK(cpD(c.start))), b = Math.min(CAL_N - 1, calK(cpD(c.end))); if (b < a) return;
      const ks = []; for (let k = a; k <= b; k++) if (calDt(k).getDay() !== 0) ks.push(k);
      const r = D.seeded('calfoc' + c.id); const pick = []; let g = 0;
      while (pick.length < Math.min(2, ks.length) && g++ < 50) { const k = ks[Math.floor(r() * ks.length)]; if (!pick.includes(k)) pick.push(k); }
      pick.forEach((k) => out.push({ k, id: c.id, l: CAL_SHORT[c.id] || c.name.split(' ').slice(0, 2).join(' '), name: c.name, c }));
    });
    (D.focusDays || []).forEach((f, i) => out.push({ k: f.day === 'Today' ? 0 : 1, id: 'FD' + i, l: f.lead, name: 'Focus day · ' + f.lead + ' · ' + f.scope, c: null, sc: String(f.scope || '') }));
    return out;
  }
  const focFor = (s, F) => F.filter((f) => (f.c ? cpIn(f.c, s) : f.sc === 'All my SEs' || f.sc === P.storeName(s.store) || (s.cohort && f.sc.toLowerCase().startsWith(String(s.cohort).toLowerCase() + ' '))));
  function calSe(s, k, F) {
    const foc = focFor(s, F);
    if (k === 0) { const e = ex(s); const a = s.att.status; const unav = a === 'leave' ? 'leave' : a === 'off' ? 'off' : null; return { k, unav, planned: unav ? 0 : e.planned, prio: unav ? 0 : e.pr, foc: unav ? [] : foc, ch: !unav && !!aiChOf(s) }; }
    const f = fut(s, k); return { k, unav: f.unav, planned: f.planned, prio: f.prio, foc: f.unav ? [] : foc, ch: k === 1 && !f.unav && D.seeded('calch' + s.id)() < 0.15 };
  }
  function calDay(ses, k) {
    fresh3(); memo.cal = memo.cal || {}; const key = k + ':' + ses.length + ':' + (ses[0] || {}).id; if (memo.cal[key]) return memo.cal[key];
    const F = calFocus().filter((f) => f.k === k); const rows = ses.map((s) => Object.assign({ s }, calSe(s, k, F))); const work = rows.filter((x) => !x.unav);
    const fm = {}; rows.forEach((x) => x.foc.forEach((f) => { (fm[f.id] = fm[f.id] || Object.assign({ n: 0 }, f)).n++; }));
    const o = { k, rows, planned: P.sum(work, 'planned'), prio: P.sum(work, 'prio'), work: work.length, off: rows.length - work.length, foc: Object.values(fm), ch: k <= 1 ? rows.filter((x) => x.ch).length : 0 };
    memo.cal[key] = o; return o;
  }
  const calChip = (f, n) => `<span class="bxk-chip" title="${esc(f.name)}${n ? ` · ${P.num(n)} SEs` : ''}">${esc(f.l)}</span>`;
  const calStore = (s) => esc(P.storeName(s.store).replace(/ \(.*\)/, ''));
  const calLong = (k, o) => calDt(k).toLocaleDateString('en-GB', Object.assign({ weekday: 'short', day: 'numeric', month: 'short' }, o || {}));
  // per-SE list for one day: used by the day pop-up and the Day view
  function calList(ses, k) {
    if (k < 0 || k >= CAL_N) return P.empty(k < 0 ? 'Past day' : 'Not generated yet', k < 0 ? 'The calendar shows today and the next 13 days.' : 'The AI plans 14 days ahead; this day is added as the window rolls forward.', 'calendar');
    const d = calDay(ses, k);
    const sum = `<div class="bxk-sum"><span><b>${P.num(d.planned)}</b> visits planned</span><span><b>${P.num(d.prio)}</b> priority</span><span><b>${P.num(d.work)}</b> SEs working</span>${d.off ? `<span><b>${P.num(d.off)}</b> on leave / weekly off</span>` : ''}${d.ch ? `<span class="ai">${sm('sparkle', 13)} AI changed <b>${P.num(d.ch)}</b></span>` : ''}${d.foc.length ? `<span class="f">Focus day ${d.foc.map((f) => calChip(f, f.n)).join('')}</span>` : ''}</div>`;
    const rows = d.rows.slice().sort((a, b) => (+!!a.unav - +!!b.unav) || (+b.ch - +a.ch) || b.prio - a.prio || a.s.name.localeCompare(b.s.name));
    const st = (x) => (x.unav ? P.badge(x.unav === 'off' ? 'Weekly off' : 'On leave', '', true) : x.ch ? P.badge('AI changed', 'info', true) : P.badge('AI plan', 'pos', true));
    return `${sum}<div class="bxk-tbl"><div class="bxk-tr h"><span>SE</span><span>Dark store</span><span class="n">Planned visits</span><span class="n">Priority</span><span>Focus day</span><span>Plan</span></div>
      ${rows.map((x) => `<a class="bxk-tr" href="${P.L.beat(x.s.id)}" title="Open ${esc(x.s.name)}’s beat plan"><span class="se">${P.av(x.s.name, x.s.photo, 'sm')}<b>${esc(x.s.name)}</b></span><span class="ds">${calStore(x.s)}</span><span class="n">${x.unav ? '<i class="faint">—</i>' : P.num(x.planned)}</span><span class="n">${x.unav ? '<i class="faint">—</i>' : P.num(x.prio)}</span><span class="fc">${x.foc.length ? x.foc.map((f) => calChip(f)).join('') : '<i class="faint">—</i>'}</span><span>${st(x)}</span></a>`).join('')}</div>`;
  }
  function calView(R, ses) {
    const cv = ['month', 'week', 'day'].includes(R.q.cv) ? R.q.cv : 'month'; const cd = Number.isFinite(+R.q.cd) ? Math.round(+R.q.cd) : 0;
    const go = (p) => `data-act="bxkGo" data-h="${P.href(Object.assign({ cal: 1 }, p))}"`; const anc = calDt(cd);
    let title, a, b, prev, next;
    if (cv === 'month') { const f = new Date(anc.getFullYear(), anc.getMonth(), 1, 12), l = new Date(anc.getFullYear(), anc.getMonth() + 1, 0, 12); a = calK(f); b = calK(l); title = anc.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); prev = a - 1; next = b + 1; }
    else if (cv === 'week') { a = cd - ((anc.getDay() + 6) % 7); b = a + 6; title = `${calDt(a).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${calDt(b).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`; prev = a - 7; next = a + 7; }
    else { a = b = cd; title = calLong(cd, { weekday: 'long', year: 'numeric' }); prev = cd - 1; next = cd + 1; }
    const clamp = (k) => Math.max(0, Math.min(CAL_N - 1, k));
    const arrow = (dir, k, dis) => `<button type="button" class="bxk-arw" ${dis ? 'disabled' : go({ cv, cd: clamp(k) })} aria-label="${dir === 'left' ? 'Previous' : 'Next'}">${sm(dir, 16)}</button>`;
    const bar = `<div class="bxk-bar"><button type="button" class="btn sm" ${go({ cv, cd: 0 })}>Today</button><div class="bxk-nav">${arrow('left', prev, a <= 0)}<b>${esc(title)}</b>${arrow('right', next, b >= CAL_N - 1)}</div>${P.pills([['day', 'Day'], ['week', 'Week'], ['month', 'Month']], cv, (id) => go({ cv: id, cd }))}</div>`;
    const DOWS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    if (cv === 'day') return `${bar}<div class="bxk-day">${calList(ses, cd)}</div>`;
    if (cv === 'week') {
      const ks = Array.from({ length: 7 }, (_, i) => a + i); const inW = (k) => k >= 0 && k < CAL_N; const D7 = ks.map((k) => (inW(k) ? calDay(ses, k) : null));
      const hd = `<div class="bxk-wr h"><span class="se">SE</span>${ks.map((k, i) => (inW(k) ? `<button type="button" class="${k === 0 ? 'td' : ''}" data-act="modal" data-n="bxkDay" data-k="${k}" title="Open ${esc(calLong(k))}">${DOWS[i]} <b>${calDt(k).getDate()}</b></button>` : `<span class="out">${DOWS[i]} <b>${calDt(k).getDate()}</b></span>`)).join('')}</div>`;
      const body = ses.map((s) => `<div class="bxk-wr"><a class="se" href="${P.L.beat(s.id)}" title="Open ${esc(s.name)}’s beat plan">${P.av(s.name, s.photo, 'sm')}<b>${esc(s.name)}</b></a>${ks.map((k, i) => { if (!D7[i]) return '<span class="c out"></span>'; const x = D7[i].rows.find((y) => y.s === s);
        return x.unav ? `<span class="c off">${x.unav === 'off' ? 'Weekly off' : 'On leave'}</span>` : `<span class="c ${k === 0 ? 'td' : ''}" title="${esc(s.name)} · ${esc(calLong(k))}: ${x.planned} visits, ${x.prio} priority${x.foc.length ? ' · focus day: ' + esc(x.foc.map((f) => f.l).join(', ')) : ''}"><b>${x.planned}</b><em>${x.prio} priority</em>${x.foc.length ? '<i class="fd" aria-label="Focus day"></i>' : ''}</span>`; }).join('')}</div>`).join('');
      const ft = `<div class="bxk-wr t"><span class="se">Team total</span>${D7.map((d, i) => (d ? `<span class="c ${ks[i] === 0 ? 'td' : ''}"><b>${P.num(d.planned)}</b><em>${P.num(d.off)} off</em></span>` : '<span class="c out"></span>')).join('')}</div>`;
      return `${bar}<div class="bxk-week"><div class="bxk-wg">${hd}${body}${ft}</div></div>`;
    }
    const lead = (calDt(a).getDay() + 6) % 7; const s0 = a - lead; const e0 = b + (6 - (calDt(b).getDay() + 6) % 7); const m = anc.getMonth();
    const cell = (k) => { const dt = calDt(k); const om = dt.getMonth() !== m; const n = `<span class="dn">${dt.getDate()}</span>`;
      if (k < 0 || k >= CAL_N) return `<div class="bxk-c out ${om ? 'om' : ''}" title="${k < 0 ? 'Past day' : 'Not generated yet'}">${n}</div>`;
      const d = calDay(ses, k); const fc = d.foc.slice(0, 2).map((f) => calChip(f, f.n)).join('') + (d.foc.length > 2 ? `<span class="bxk-more">+${d.foc.length - 2}</span>` : '');
      return `<button type="button" class="bxk-c ${k === 0 ? 'td' : ''} ${om ? 'om' : ''}" data-act="modal" data-n="bxkDay" data-k="${k}" title="${esc(calLong(k))}: ${P.num(d.planned)} visits planned · ${P.num(d.off)} SEs off"><span class="bxk-ct">${n}${k === 0 ? '<span class="tl">Today</span>' : ''}</span><span class="v"><b>${P.num(d.planned)}</b> visits</span>${d.off ? `<span class="o">${P.num(d.off)} off</span>` : ''}${fc ? `<span class="fcs">${fc}</span>` : ''}${d.ch ? `<span class="ai">${sm('sparkle', 11)} AI changed ${P.num(d.ch)}</span>` : ''}</button>`; };
    const cells = []; for (let k = s0; k <= e0; k++) cells.push(cell(k));
    return `${bar}<div class="bxk-month"><div class="bxk-dow">${DOWS.map((x) => `<span>${x}</span>`).join('')}</div><div class="bxk-grid">${cells.join('')}</div></div>`;
  }
  // switch / navigate the calendar through the URL without jumping to the top of the page
  P.A.bxkGo = (d, el, ev) => { if (ev && ev.preventDefault) ev.preventDefault(); let y = 0; try { y = window.scrollY; } catch (e) { /* headless */ }
    const fix = () => { try { window.scrollTo(0, y); } catch (e) { /* headless */ } };
    if (P.useHash) { try { window.addEventListener('hashchange', () => setTimeout(fix, 0), { once: true }); } catch (e) { /* headless */ } P.go(d.h); } else { P.go(d.h); setTimeout(fix, 0); }
    return false; };
  P.modals.bxkDay = (m) => { const k = Math.max(0, Math.min(CAL_N - 1, +m.k || 0)); const ses = teamSes();
    return { wide: 1, title: `${k === 0 ? 'Today · ' : k === 1 ? 'Tomorrow · ' : ''}${esc(calDt(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }))}`, sub: `AI beat plans for ${P.num(ses.length)} SEs · updated by the AI on their own, no approval needed`,
      body: `<div class="bxk-pop">${calList(ses, k)}</div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` }; };
  /* ---------- Upcoming plans (17 Nov user): calendar pop-up · every SE × the next 7 days; open a day to see the visit list and why
     the AI built it that way. Read-only: plans are AI-owned and update on their own. Visit lists for future days are illustrative. ---------- */
  /* 10 Dec user (item 2): leave impact · the customers due on a leave day move to the SE's next working days.
     Days = how many following working days the AI needs, at up to 25 visits a day (client, 12 Nov) minus what is already planned there. */
  const lvMove = (s, k) => { const due = fut(s, k).due; if (!due) return null; let left = due, days = 0;
    for (let j = k + 1; j <= k + 14 && left > 0; j++) { const f = fut(s, j); if (f.unav) continue; days++; left -= Math.max(1, 25 - f.planned); }
    return { due, days: Math.max(1, days) }; };
  const lvTxt = (s, k) => { const m = lvMove(s, k); return m ? `${P.num(m.due)} ${m.due === 1 ? 'visit moves' : 'visits move'} to the next ${m.days === 1 ? 'working day' : m.days + ' working days'}` : ''; };
  function futVisits(s, k) {
    const f = fut(s, k); if (f.unav) return [];
    const r = D.seeded('bxcal' + s.id + ':' + k); const book = mechsBook(s);
    const scored = book.map((m) => { const dr = dueReason(m); return { m, dr, w: (dr ? 3 : 0) + (inDay(m, k) ? 2 : 0) + (m.potential === 'High' ? 1 : 0) + r() * 1.5 }; }).sort((a, b) => b.w - a.w).slice(0, f.planned);
    return scored.map(({ m, dr }, i) => {
      let type, why;
      if (dr) { type = dr[1] === 'followup' ? 'repeat' : dr[1]; why = dr[0]; }
      else if (m.life === 'inactive') { type = 'reactivation'; why = `No order in ${m.lastOrderDays || 60}+ days`; }
      else if (m.life === 'neverordered') { type = 'first_order'; why = ''; }
      else if ((m.partnrShare || 0) < 0.15 && m.otherOilBrand) { type = 'partnr_switch'; why = `Buys ${m.otherOilBrand}`; }
      else { type = 'repeat'; why = 'Usual reorder window'; }
      const t = 600 + i * 35; return { mech: m.id, type, why, prio: dr ? dr[2] : 'Normal', time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` };
    });
  }
  // today comes from the live plan; future days from fut()
  const calF = (s, k) => { if (k) return fut(s, k); const e = ex(s); const a = s.att.status; const unav = a === 'leave' ? 'leave' : a === 'off' ? 'off' : null;
    return { k: 0, unav, planned: unav ? 0 : e.planned, prio: unav ? 0 : e.pr, calls: unav ? 0 : callsOf(s).length, due: e.planned }; };
  P.A.bxCalOpen = () => { X.cal = { se: null, k: null }; P.S.modal = { n: 'bxCal' }; };
  P.A.bxCalDay = (d) => { X.cal = { se: d.se, k: +d.k }; };
  P.A.bxCalSe = (d) => { X.cal = { se: d.se, k: 0 }; P.S.modal = { n: 'bxCal' }; }; /* 24 Nov user: from the SE page, this SE's plans for past and coming days */
  P.A.bxCalBack = () => { X.cal = { se: null, k: (X.cal || {}).k }; };
  P.A.bxCalDate = (d) => { X.cal = { se: null, k: +d.k }; };
  P.A.bxCalHome = () => { X.cal = { se: null, k: null }; };
  P.A.bxCalVw = (d) => { X.calVw = d.v; };
  P.modals.bxCal = () => {
    const c = X.cal || (X.cal = {}); const days = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]; // 17 Nov: 14-day window, same as the in-card calendar
    if (c.se && D.seById[c.se]) {
      const s = D.seById[c.se]; const k = c.k; const f = calF(s, k); const vs = k === 0 ? plan(s.id).visits.map((v) => Object.assign({}, v)) : futVisits(s, k);
      const mix = Object.entries(P.groupBy(vs, (v) => whyV(v).k)).sort((a, b) => b[1].length - a[1].length);
      const vw = X.calVw === 'calls' ? 'calls' : 'visits'; const nav = `<div class="bx-dsel"><button type="button" class="ar" data-act="bxCalDay" data-se="${s.id}" data-k="${k - 1}" ${k <= -7 ? 'disabled' : ''} aria-label="Previous day">${sm('left', 16)}</button><b>${k ? esc(dayName(k)) : 'Today · ' + esc(dayName(0))}</b><button type="button" class="ar" data-act="bxCalDay" data-se="${s.id}" data-k="${k + 1}" ${k >= 13 ? 'disabled' : ''} aria-label="Next day">${sm('right', 16)}</button></div>`;
      const calls = (() => { const inV = new Set(vs.map((v) => v.mech)); const r = D.seeded('calls' + s.id + k); const pool = (s.mechs || []).filter((id) => !inV.has(id)).map((id) => D.mechById[id]).filter(Boolean); const n = Math.min(pool.length, f.calls || 0); const out = []; for (let j = 0; j < n; j++) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out.map((m, j) => ({ m, t: `${String(10 + Math.floor(j * 7 / Math.max(1, n))).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`, why: m.life === 'atrisk' ? 'Order is due; check stock and take the order' : m.life === 'inactive' || m.life === 'lapsed' ? 'Lapsed customer: win-back call with the current offer' : 'Regular check-in and reorder reminder' })).sort((a, b) => a.t.localeCompare(b.t)); })();
      const list = vs.map((v) => { const m = D.mechById[v.mech] || {}; const w = whyV(v);
        return `<div class="bx-cal-v"><span class="tt">${v.time}</span><div class="m"><div class="t"><b>${esc(m.name || v.mech)}</b>${v.prio === 'High' ? P.badge('Priority', 'warn', true) : ''}</div><div class="w"><span class="k">${esc(w.k)}</span>${esc(w.t)}</div></div></div>`; }).join('');
      return { wide: 1, title: `${esc(s.name)} · ${esc(dayName(k))}`, sub: `<span style="display:inline-flex;align-items:center;gap:4px">${sm('pin', 13)}${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</span>`,
        body: `<div class="bx-cal bx-cal-d"><div class="bx-cal-top"><button type="button" class="btn sm" data-act="bxCalBack">${sm('left', 14)} Back</button>${nav}${P.pills([['visits', 'Visits'], ['calls', 'Calls']], vw, (id) => `data-act="bxCalVw" data-v="${id}"`)}</div>
          ${f.unav ? P.empty(f.unav === 'off' ? 'Weekly off' : 'On leave', f.unav === 'leave' && lvTxt(s, k) ? `No plan that day. Its ${lvTxt(s, k)}.` : 'No plan that day. The AI spreads these customers over the other days.', 'calendar') : `
          <div class="ds-ai ai-sum bx-cal-ai" role="note">${sm('sparkle', 15)}<span>${(() => { const hi = vs.filter((v) => v.prio === 'High').length;
              return `${P.num(vs.length)} visits on one short route around ${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}, so travel stays short. ${hi ? `${P.num(hi)} ${hi === 1 ? 'is a priority visit' : 'are priority visits'}: a follow-up, reorder or first order is due.` : ''}`; })()}</span></div>
          <div class="bx-cal-l">${vw === 'calls' ? (calls.length ? calls.map((c2) => `<div class="bx-cal-v"><span class="tt">${c2.t}</span><div class="m"><div class="t"><b>${esc(c2.m.name)}</b></div><div class="w">${esc(c2.why)}</div></div></div>`).join('') : P.empty('No calls planned', '', 'phone')) : list}</div>
          ${k ? '' : ''}<p class="note">Part of the rolling 14-day AI plan; the AI keeps updating it on its own. Future visit lists are illustrative in this prototype.</p>`}</div>` };
    }
    const ses = teamSes();
    // per-day team summary (k = 0 today … 7)
    const dayT = (k) => { const F = ses.map((s) => calF(s, k)); const on = F.filter((f) => !f.unav); return { k, n: on.length, off: F.length - on.length, cust: on.reduce((a, f) => a + f.planned, 0), calls: on.reduce((a, f) => a + (f.calls || 0), 0) }; };
    const mixOf = (s, k) => { const vs = k === 0 ? plan(s.id).visits : futVisits(s, k); const g = P.groupBy(vs, (v) => v.type); return { re: (g.reactivation || []).length, fo: (g.first_order || []).length, ps: (g.partnr_switch || []).length }; };
    const dLbl = (k) => (k ? esc(dayName(k)) : 'Today · ' + esc(dayName(0)));
    if (c.k == null) {
      // step 1 · month calendar: planned dates show customers planned and SEs working
      const now = new Date(D.now); const first = new Date(now.getFullYear(), now.getMonth(), 1); const lead = (first.getDay() + 6) % 7; const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const cells = []; for (let i = 0; i < lead; i++) cells.push('<span class="cd pad"></span>');
      for (let dd = 1; dd <= dim; dd++) { const k = dd - now.getDate();
        if (k >= 0 && k <= 13) { const t = dayT(k); cells.push(t.n ? `<button type="button" class="cd pl ${k === 0 ? 'td' : ''}" data-act="bxCalDate" data-k="${k}" title="${P.num(t.cust)} customers · ${P.num(t.n)} SEs · ${P.num(t.calls)} calls"><span class="dn">${k === 0 ? '<em>Today</em>' : ''}${dd}</span><span class="vc-tag pos">Planned</span></button>` : `<span class="cd off"><span class="dn">${dd}</span><span class="s">Weekly off</span></span>`); }
        else cells.push(`<span class="cd ${k < 0 ? 'past' : 'fut'}"><span class="dn">${dd}</span>${k > 13 ? '<span class="vc-tag mute">Not planned yet</span>' : ''}</span>`); }
      while (cells.length % 7) cells.push('<span class="cd pad"></span>'); // complete the last week so the grid has no gap
      const mon = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      return { wide: 1, title: `Beat plans · ${esc(mon)}`,
        body: `<div class="bx-cal bx-cal-m"><div class="wk">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<span>${d}</span>`).join('')}</div><div class="gr">${cells.join('')}</div></div>` };
    }
    // step 2 · a date: dates column on the left, the day's SEs on the right
    const k = c.k; const t = dayT(k);
    const dsel = (act, extra) => `<div class="bx-dsel"><button type="button" class="ar" data-act="${act}" ${extra || ''} data-k="${k - 1}" ${k <= 0 ? 'disabled' : ''} aria-label="Previous day">${sm('left', 16)}</button><b>${k ? esc(dayName(k)) : 'Today · ' + esc(dayName(0))}</b><button type="button" class="ar" data-act="${act}" ${extra || ''} data-k="${k + 1}" ${k >= 13 ? 'disabled' : ''} aria-label="Next day">${sm('right', 16)}</button></div>`;
    const rows = ses.map((s) => ({ s, f: calF(s, k) })).sort((a, b) => !!a.f.unav - !!b.f.unav || b.f.planned - a.f.planned).map(({ s, f }) => {
      if (f.unav) return `<div class="bx-cal-sr off"><span class="se">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><i>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</i></span></span><span class="na">${f.unav === 'off' ? 'Weekly off' : 'On leave'} · no plan</span></div>`;
      const m = mixOf(s, k);
      return `<button type="button" class="bx-cal-sr" data-act="bxCalDay" data-se="${s.id}" data-k="${k}"><span class="se">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><i>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</i></span></span>
        <span class="n"><b>${P.num(f.planned)}</b></span><span class="n"><b>${P.num(f.calls || 0)}</b></span>
        <span class="tg">${m.re ? `<span>${m.re} reactivation</span>` : ''}${m.fo ? `<span>${m.fo} first order</span>` : ''}${m.ps ? `<span>${m.ps} Partnr switch</span>` : ''}${f.prio ? `<span class="p">${f.prio} priority</span>` : ''}</span>${sm('right', 14)}</button>`; }).join('');
    return { wide: 1, title: `Beat plans · ${dLbl(k)}`, sub: `${P.num(t.n)} SEs working · ${P.num(t.cust)} customers planned`,
      body: `<div class="bx-cal bx-cal-s2"><div class="bx-cal-top"><button type="button" class="btn sm" data-act="bxCalHome">${sm('left', 14)} Back</button>${dsel('bxCalDate')}<span></span></div><div class="sl"><div class="sh"><span>SE</span><span>Visits</span><span>Calls</span><span>Key targets</span></div>${rows}</div></div>` };
  };

  P.A.bxBpd = (d) => { X.bpd = d.v; };
  P.A.bxN7f = (d) => { X.n7f = d.v; };

  /* ---------- beat-plan map: a street-map style basemap for the SE's city, with the day's route ---------- */
  const ROADS = { DEL: ['Ring Road', 'Mathura Road', 'Outer Ring Road', 'Lala Lajpat Rai Marg', 'Aurobindo Marg'], NOI: ['Noida–Greater Noida Expressway', 'DND Flyway', 'Sector 18 Road', 'Film City Road'], GGN: ['NH 48', 'Golf Course Road', 'Sohna Road', 'MG Road'], FBD: ['Mathura Road', 'Sector Dividing Road', 'Neelam Bata Road'], GZB: ['GT Road', 'NH 9', 'Raj Nagar Road'], SNP: ['NH 44', 'GT Road', 'Murthal Road'], MNS: ['NH 48', 'KMP Expressway', 'IMT Road'] };
  const RIVER = { DEL: 'Yamuna', NOI: 'Yamuna', FBD: 'Yamuna', GZB: 'Hindon' };
  const BP_IMG = true; // placeholder basemap image until a map provider is configured
  /* ---------- illustrative road geometry for the sample basemap (image space 820 × 1162; ~1.5 m per unit) ----------
     The beat is laid out as one continuous loop along the streets in the image, so stops sit on roads, run in order and never
     cross blocks. Positions are illustrative · the real route comes from a routing service once a map provider is configured. */
  const BP_W = 820, BP_H = 1162, BP_M = 1.5;
  // the loop: dark store on Sector 14 Rd → south to Sector 15 Rd → west → north on Block A Rd → east along the Green Park lane → Sector 13 Rd → south
  const BP_LOOP = [[452, 690], [462, 760], [472, 830], [484, 910], [494, 990], [400, 1000], [300, 1006], [176, 1012], [166, 900], [150, 800], [128, 700], [112, 612], [210, 606], [320, 600], [438, 596], [540, 612], [660, 630], [768, 640], [772, 740], [776, 850], [780, 962]];
  const bpCum = (() => { const c = [0]; for (let i = 1; i < BP_LOOP.length; i++) c.push(c[i - 1] + Math.hypot(BP_LOOP[i][0] - BP_LOOP[i - 1][0], BP_LOOP[i][1] - BP_LOOP[i - 1][1])); return c; })();
  const bpAt = (d) => { const L = bpCum[bpCum.length - 1]; d = Math.max(0, Math.min(L, d)); let i = 1; while (i < bpCum.length - 1 && bpCum[i] < d) i++; const t = (d - bpCum[i - 1]) / (bpCum[i] - bpCum[i - 1] || 1); return { x: BP_LOOP[i - 1][0] + (BP_LOOP[i][0] - BP_LOOP[i - 1][0]) * t, y: BP_LOOP[i - 1][1] + (BP_LOOP[i][1] - BP_LOOP[i - 1][1]) * t, i }; };
  // polyline along the loop between two distances (follows every bend in between)
  const bpPath = (a, b) => { const p0 = bpAt(a), p1 = bpAt(b); const pts = [p0]; for (let i = 1; i < BP_LOOP.length; i++) if (bpCum[i] > a && bpCum[i] < b) pts.push({ x: BP_LOOP[i][0], y: BP_LOOP[i][1] }); pts.push(p1); return pts; };
  const bpGeoMemo = {};
  P.bpGeo = (s) => {
    const vs = plan(s.id).visits; const key = s.id + ':' + vs.map((v) => v.id).join(','); if (bpGeoMemo[s.id] && bpGeoMemo[s.id].key === key) return bpGeoMemo[s.id];
    const L = bpCum[bpCum.length - 1]; const r = D.seeded('bpg' + s.id); const n = vs.length;
    // mostly short hops with the occasional longer one; total stays within the loop
    const gaps = vs.map(() => 0.7 + r() * 0.6 + (r() < 0.15 ? 0.8 : 0)); const sum = gaps.reduce((a, b) => a + b, 0) || 1; const span = L * (0.62 + Math.min(0.34, n * 0.025));
    let d = 0; const pos = vs.map((v, i) => { d += gaps[i] / sum * span; const p = bpAt(d); const side = i % 2 ? 1 : -1; return { d, x: p.x, y: p.y, side }; });
    const dist = pos.map((p, i) => ((p.d - (i ? pos[i - 1].d : 0)) * BP_M) / 1000);
    const out = { key, pos, dist, total: dist.reduce((a, b) => a + b, 0), start: bpAt(0) }; bpGeoMemo[s.id] = out; return out;
  };
  function bpMapImg(s, e) {
    const g = P.bpGeo(s); const vs = e.vs; const AR = 760 / 440;
    const xs = g.pos.map((p) => p.x).concat([g.start.x]), ys = g.pos.map((p) => p.y).concat([g.start.y]);
    let x0 = Math.min(...xs) - 60, y0 = Math.min(...ys) - 60, w = Math.max(...xs) - x0 + 110, h = Math.max(...ys) - y0 + 110; // room for the legend (bottom) and zoom controls (right) // extra room at the bottom for the legend
    if (w / h < AR) { const nw = h * AR; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / AR; y0 -= (nh - h) / 2; h = nh; }
    if (w > BP_W) { x0 = (BP_W - w) / 2; } else x0 = Math.max(0, Math.min(BP_W - w, x0)); y0 = Math.max(0, Math.min(BP_H - h, y0));
    const home = [x0, y0, w, h]; X.home = X.home || {}; X.home.bp = home; X.vbs = X.vbs || {}; if (X.bpSe !== s.id) { delete X.vbs.bp; X.bpSe = s.id; }
    const vb = X.vbs.bp || home; X.vbCur = X.vbCur || {}; X.vbCur.bp = vb; const u = vb[2] / 760;
    const lastDone = vs.reduce((k, v, i) => (v.status === 'done' || v.status === 'inprogress' ? i : k), -1);
    const nextI = vs.findIndex((v) => v.status === 'inprogress') >= 0 ? vs.findIndex((v) => v.status === 'inprogress') : vs.findIndex((v) => v.status === 'planned');
    const D2 = (pts) => 'M' + pts.map((p) => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' L');
    const endD = g.pos.length ? g.pos[g.pos.length - 1].d : 0; const doneD = lastDone >= 0 ? g.pos[lastDone].d : 0;
    const planned = endD ? `<path d="${D2(bpPath(doneD, endD))}" fill="none" stroke="#7d78c9" stroke-width="${u * 3}" stroke-dasharray="${u * 7} ${u * 6}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` : '';
    const done = doneD ? `<path d="${D2(bpPath(0, doneD))}" fill="none" stroke="#fff" stroke-width="${u * 8}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="${D2(bpPath(0, doneD))}" fill="none" stroke="#2e8b6b" stroke-width="${u * 4.5}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const stops = vs.map((v, i) => { const p = g.pos[i]; const dn = v.status === 'done', ip = v.status === 'inprogress', nx = i === nextI, on = X.stop === v.id; const R = (on || nx ? 13 : 11) * u;
      return `<g class="click" data-act="bxStop" data-id="${v.id}"><title>${i + 1}. ${esc(D.mechById[v.mech].name)} · ${v.time} · ${dn ? 'Completed' : ip ? 'In progress' : 'Pending'}</title>${on ? `<circle cx="${p.x}" cy="${p.y}" r="${R + 5 * u}" fill="none" stroke="#163a7f" stroke-width="${u * 2}"/>` : ''}<circle cx="${p.x}" cy="${p.y}" r="${R}" fill="${dn ? '#5cb88e' : ip ? '#9db7ec' : '#fff'}" stroke="${dn || ip ? '#fff' : nx ? '#163a7f' : '#8a90a6'}" stroke-width="${u * (dn || ip ? 2.2 : 2.4)}" filter="url(#bpSh)"/><text x="${p.x}" y="${p.y + 4 * u}" text-anchor="middle" style="font:700 ${(11 * u).toFixed(3)}px Inter;fill:${dn || ip ? '#fff' : nx ? '#163a7f' : '#4b5468'};pointer-events:none">${i + 1}</text></g>`; }).join('');
    const st = g.start; const sName = (D.storeById[s.store] || {}).short || '';
    const storeM = `<g filter="url(#bpSh)"><rect x="${st.x - 12 * u}" y="${st.y - 12 * u}" width="${24 * u}" height="${24 * u}" rx="${5 * u}" fill="#14224a"/><text x="${st.x}" y="${st.y + 4.2 * u}" text-anchor="middle" style="font:700 ${(11 * u).toFixed(3)}px Inter;fill:#fff">S</text><text x="${st.x - 18 * u}" y="${st.y + 4.5 * u}" text-anchor="end" style="font:600 ${(12 * u).toFixed(3)}px Inter;fill:#14224a;paint-order:stroke;stroke:#fff;stroke-width:${(4 * u).toFixed(3)}px">DS ${esc(sName)}</text></g>`;
    // the SE: at the stop in progress, or on the road just past the last completed stop
    let me = '';
    if (onDuty(s) && s.act.gpsAgo != null && lastDone >= 0 && lastDone < vs.length - 1 || (onDuty(s) && vs.some((v) => v.status === 'inprogress'))) {
      const ip = vs.findIndex((v) => v.status === 'inprogress'); const at = ip >= 0 ? { x: g.pos[ip].x, y: g.pos[ip].y - 30 * u } : bpAt(doneD + Math.min(60, (g.pos[lastDone + 1].d - doneD) * 0.4));
      const nm = s.name.split(' ')[0];
      me = `<g><title>${esc(s.name)} · last known location ${s.act.gpsAgo != null ? P.ago(s.act.gpsAgo) : ''}</title><circle cx="${at.x}" cy="${at.y}" r="${22 * u}" fill="#2e8b6b" opacity=".16"/><circle cx="${at.x}" cy="${at.y}" r="${14 * u}" fill="#2e8b6b" stroke="#fff" stroke-width="${3 * u}" filter="url(#bpSh)"/><text x="${at.x}" y="${at.y + 4 * u}" text-anchor="middle" style="font:700 ${(10.5 * u).toFixed(3)}px Inter;fill:#fff">${esc(ini(s.name))}</text>
        <rect x="${at.x - u * (nm.length * 3.7 + 12)}" y="${at.y + 19 * u}" width="${u * (nm.length * 7.4 + 24)}" height="${22 * u}" rx="${11 * u}" fill="#fff" stroke="#e3e7ef" stroke-width="${u}"/><text x="${at.x}" y="${at.y + 34 * u}" text-anchor="middle" style="font:600 ${(11.5 * u).toFixed(3)}px Inter;fill:#14224a">${esc(nm)}</text></g>`;
    }
    const svg = `<svg class="bx-svg bp-svg" data-mapk="bp" viewBox="${vb.map((n) => n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Beat route map">
      <defs><filter id="bpSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="${u}" stdDeviation="${1.6 * u}" flood-color="#14224a" flood-opacity=".22"/></filter></defs>
      <rect x="-2000" y="-2000" width="5000" height="5000" fill="#eeeeee"/><image href="assets/map-sample.png" x="0" y="0" width="${BP_W}" height="${BP_H}" preserveAspectRatio="none"/>
      ${planned}${done}${storeM}${stops}${me}</svg>`;
    return `<div class="bx-mapw bp-mw" data-mapk="bp">${svg}
      <div class="bx-zc" data-stop="1"><button data-act="bxZoom" data-k="bp" data-f="in" aria-label="Zoom in">${P.ic('plus')}</button><button data-act="bxZoom" data-k="bp" data-f="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg></button><button data-act="bxZoom" data-k="bp" data-f="home" aria-label="Recenter" title="Recenter on the route"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button></div>
      <div class="bp-leg"><span><i class="ac"></i>Covered so far</span><span><i class="pl"></i>Planned route</span><span><i class="d dn">1</i>Completed</span><span><i class="d pe">2</i>Pending</span><span><i class="d st">S</i>Dark store</span></div>
      <div class="bp-note" title="Sample map image, not this SE’s actual beat. Stops and the route are laid out along its streets for illustration; a routing service will draw the real road route once a map provider is configured.">${P.ic('info')}Sample map · illustrative route</div></div>`;
  }
  function bpMap(s, e) {
    if (BP_IMG) return bpMapImg(s, e);
    const st = D.storeById[s.store]; const vs = e.vs; const AR = 720 / 420;
    const pts = [st].concat(vs.map((v) => D.mechById[v.mech].pos)).concat(onDuty(s) && s.act.gpsAgo != null ? [s.pos] : []);
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); const pad = 1.4;
    let x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad;
    if (w / h < AR) { const nw = h * AR; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / AR; y0 -= (nh - h) / 2; h = nh; }
    const home = [x0, y0, w, h]; X.home = X.home || {}; X.home.bp = home; X.vbs = X.vbs || {}; if (X.bpSe !== s.id) { delete X.vbs.bp; X.bpSe = s.id; }
    const vb = X.vbs.bp || home; X.vbCur = X.vbCur || {}; X.vbCur.bp = vb;
    const u = vb[2] / 720; const r = D.seeded('bpm' + s.store);
    const fx = (k) => x0 + w * k, fy = (k) => y0 + h * k; const P2 = (p) => p.x.toFixed(3) + ' ' + p.y.toFixed(3);
    // major roads: curves across the frame (names are the city's real arterials; placement is approximate)
    const names = ROADS[s.city] || ROADS.DEL; const roads = [];
    const mk = (a, b, c, dd) => `M${fx(a[0])} ${fy(a[1])} C${fx(b[0])} ${fy(b[1])} ${fx(c[0])} ${fy(c[1])} ${fx(dd[0])} ${fy(dd[1])}`;
    roads.push(mk([-0.1, 0.18 + r() * 0.1], [0.3, 0.1 + r() * 0.2], [0.65, 0.35], [1.1, 0.22 + r() * 0.15]));
    roads.push(mk([0.12 + r() * 0.15, -0.1], [0.2, 0.4], [0.32 + r() * 0.1, 0.7], [0.28, 1.1]));
    roads.push(mk([-0.1, 0.78 + r() * 0.1], [0.35, 0.7], [0.7, 0.86], [1.1, 0.74 + r() * 0.1]));
    roads.push(mk([0.72 + r() * 0.1, -0.1], [0.66, 0.3], [0.8, 0.62], [0.74, 1.1]));
    const minor = Array.from({ length: 6 }, (_, i) => mk([-0.1, 0.1 + i * 0.16 + r() * 0.05], [0.3, 0.12 + i * 0.16], [0.6, 0.16 + i * 0.16], [1.1, 0.1 + i * 0.16 + r() * 0.05])).concat(Array.from({ length: 7 }, (_, i) => mk([0.05 + i * 0.15 + r() * 0.04, -0.1], [0.08 + i * 0.15, 0.4], [0.04 + i * 0.15, 0.7], [0.07 + i * 0.15 + r() * 0.04, 1.1])));
    const river = RIVER[s.city] ? `<path d="${mk([0.88 + r() * 0.06, -0.1], [0.98, 0.3], [0.86, 0.6], [0.95, 1.1])}" fill="none" stroke="#cfdcf2" stroke-width="${u * 26}" stroke-linecap="round"/><text style="font:italic 500 ${(11 * u).toFixed(3)}px Inter;fill:#7b93bd;letter-spacing:.08em"><textPath href="#bpRiv" startOffset="30%">${RIVER[s.city]}</textPath></text><path id="bpRiv" d="${mk([0.88, -0.1], [0.98, 0.3], [0.86, 0.6], [0.95, 1.1])}" fill="none"/>` : '';
    const parks = Array.from({ length: 4 }, () => `<rect x="${fx(0.08 + r() * 0.8)}" y="${fy(0.08 + r() * 0.8)}" width="${w * (0.05 + r() * 0.06)}" height="${h * (0.05 + r() * 0.07)}" rx="${u * 6}" fill="#e2efe2"/>`).join('');
    // street-map locality labels (map context only, not a sales level): centroid of each locality's customers inside the frame (from the customer records)
    const inF = (p) => p.x > x0 && p.x < x0 + w && p.y > y0 && p.y < y0 + h;
    const byA = P.groupBy(D.mechanics.filter((m) => m.area && inF(m.pos) && (m.store === s.store || m.se === s.id)), (m) => m.area);
    const labs = []; Object.entries(byA).sort((a, b) => b[1].length - a[1].length).forEach(([a, ms]) => { const c = { x: P.sum(ms, (m) => m.pos.x) / ms.length, y: P.sum(ms, (m) => m.pos.y) / ms.length }; if (labs.every((l) => Math.hypot(l.x - c.x, l.y - c.y) > w * 0.16) && labs.length < 7) labs.push(Object.assign(c, { a })); });
    // route
    const its = D.interactions.filter((i) => i.day === 0 && i.se === s.id && i.type === 'visit' && i.beat).sort((a, b) => toMin(a.time) - toMin(b.time));
    const plannedD = 'M' + [st].concat(vs.map((v) => D.mechById[v.mech].pos)).map(P2).join(' L');
    const actualD = its.length ? 'M' + [st].concat(its.map((i) => D.mechById[i.mech].pos)).map(P2).join(' L') : '';
    const nextV = vs.find((v) => v.status === 'inprogress') || vs.find((v) => v.status === 'planned');
    const stops = vs.map((v, i) => { const p = D.mechById[v.mech].pos; const dn = v.status === 'done', ip = v.status === 'inprogress', nx = v === nextV, on = X.stop === v.id; const R = (on || nx ? 13 : 11.5) * u;
      return `<g class="click" data-act="bxStop" data-id="${v.id}"><title>${i + 1}. ${esc(D.mechById[v.mech].name)} · ${v.time} · ${dn ? 'Completed' : ip ? 'In progress' : 'Pending'}</title>${on ? `<circle cx="${p.x}" cy="${p.y}" r="${R + 5 * u}" fill="none" stroke="#163a7f" stroke-width="${u * 2}"/>` : ''}<circle cx="${p.x}" cy="${p.y}" r="${R}" fill="${dn ? '#5cb88e' : ip ? '#9db7ec' : '#fff'}" stroke="${dn ? '#fff' : ip ? '#fff' : nx ? '#163a7f' : '#9aa3b5'}" stroke-width="${u * (dn || ip ? 2.2 : 2.6)}" filter="url(#bpSh)"/><text x="${p.x}" y="${p.y + 4.2 * u}" text-anchor="middle" style="font:700 ${(11.5 * u).toFixed(3)}px Inter;fill:${dn || ip ? '#fff' : nx ? '#163a7f' : '#5b6475'};pointer-events:none">${i + 1}</text></g>`; }).join('');
    const sName = st.short || P.storeName(st.id).replace(/ \(.*\)/, '');
    const storeM = `<g filter="url(#bpSh)"><rect x="${st.x - 11 * u}" y="${st.y - 11 * u}" width="${22 * u}" height="${22 * u}" rx="${5 * u}" fill="#14224a"/><text x="${st.x}" y="${st.y + 4.2 * u}" text-anchor="middle" style="font:700 ${(11 * u).toFixed(3)}px Inter;fill:#fff">S</text><text x="${st.x + 17 * u}" y="${st.y + 4.5 * u}" style="font:600 ${(12 * u).toFixed(3)}px Inter;fill:#14224a;paint-order:stroke;stroke:#fff;stroke-width:${(4 * u).toFixed(3)}px">DS ${esc(sName)}</text></g>`;
    const me = onDuty(s) && s.act.gpsAgo != null ? `<g><title>Last known location · ${P.ago(s.act.gpsAgo)}</title><circle cx="${s.pos.x}" cy="${s.pos.y}" r="${22 * u}" fill="#2e8b6b" opacity=".16"/><circle cx="${s.pos.x}" cy="${s.pos.y}" r="${14 * u}" fill="#2e8b6b" stroke="#fff" stroke-width="${3 * u}" filter="url(#bpSh)"/><text x="${s.pos.x}" y="${s.pos.y + 4 * u}" text-anchor="middle" style="font:700 ${(10.5 * u).toFixed(3)}px Inter;fill:#fff">${esc(ini(s.name))}</text>
      <rect x="${s.pos.x - u * (s.name.split(' ')[0].length * 3.7 + 12)}" y="${s.pos.y + 19 * u}" width="${u * (s.name.split(' ')[0].length * 7.4 + 24)}" height="${22 * u}" rx="${11 * u}" fill="#fff" stroke="#e3e7ef" stroke-width="${u}"/><text x="${s.pos.x}" y="${s.pos.y + 34 * u}" text-anchor="middle" style="font:600 ${(11.5 * u).toFixed(3)}px Inter;fill:#14224a">${esc(s.name.split(' ')[0])}</text></g>` : '';
    const svg = `<svg class="bx-svg bp-svg" data-mapk="bp" viewBox="${vb.map((n) => n.toFixed(3)).join(' ')}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Beat route map">
      <defs><pattern id="bpBlk" width="${w / 9}" height="${w / 9}" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="100%" height="100%" fill="#eceef2"/>${[[0.08, 0.1, 0.36, 0.3], [0.52, 0.08, 0.4, 0.22], [0.1, 0.5, 0.25, 0.38], [0.44, 0.42, 0.22, 0.2], [0.72, 0.4, 0.2, 0.48], [0.42, 0.72, 0.24, 0.2]].map(([a, b, c, d]) => `<rect x="${(w / 9) * a}" y="${(w / 9) * b}" width="${(w / 9) * c}" height="${(w / 9) * d}" rx="${u * 1.5}" fill="#e2e5eb"/>`).join('')}</pattern>
        <filter id="bpSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="${u}" stdDeviation="${1.6 * u}" flood-color="#14224a" flood-opacity=".22"/></filter></defs>
      <rect x="${x0 - w}" y="${y0 - h}" width="${w * 3}" height="${h * 3}" fill="#eeeeee"/>
      ${BP_IMG ? `<image href="assets/map-sample.png" x="${x0 - w * 0.02}" y="${y0 - h * 0.02}" width="${w * 1.04}" height="${h * 1.04}" preserveAspectRatio="xMidYMid slice" style="image-rendering:auto"/>` : `<rect x="${x0 - w}" y="${y0 - h}" width="${w * 3}" height="${h * 3}" fill="url(#bpBlk)"/>${parks}
      <g fill="none" stroke="#fff" stroke-linecap="round">${minor.map((d) => `<path d="${d}" stroke-width="${u * 5}"/>`).join('')}</g>${river}
      <g fill="none" stroke-linecap="round">${roads.map((d) => `<path d="${d}" stroke="#d9dde5" stroke-width="${u * 13}"/>`).join('')}${roads.map((d, i) => `<path id="bpR${i}" d="${d}" stroke="#fff" stroke-width="${u * 10}"/>`).join('')}</g>
      ${roads.map((d, i) => `<text style="font:500 ${(10.5 * u).toFixed(3)}px Inter;fill:#7d8597;letter-spacing:.02em"><textPath href="#bpR${i}" startOffset="${18 + i * 14}%">${esc(names[i % names.length])}</textPath></text>`).join('')}
      ${labs.map((l) => `<text x="${l.x}" y="${l.y}" text-anchor="middle" style="font:600 ${(11 * u).toFixed(3)}px Inter;fill:#8a91a3;letter-spacing:.1em;paint-order:stroke;stroke:#eceef2;stroke-width:${(3 * u).toFixed(3)}px">${esc(l.a.toUpperCase())}</text>`).join('')}`}
      <path d="${plannedD}" fill="none" stroke="#9aa3b5" stroke-width="${u * 2.4}" stroke-dasharray="${u * 7} ${u * 6}" stroke-linecap="round" stroke-linejoin="round"/>
      ${actualD ? `<path d="${actualD}" fill="none" stroke="#2e8b6b" stroke-width="${u * 4}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${storeM}${stops}${me}</svg>`;
    return `<div class="bx-mapw bp-mw" data-mapk="bp">${svg}
      <div class="bx-zc" data-stop="1"><button data-act="bxZoom" data-k="bp" data-f="in" aria-label="Zoom in">${P.ic('plus')}</button><button data-act="bxZoom" data-k="bp" data-f="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg></button><button data-act="bxZoom" data-k="bp" data-f="home" aria-label="Recenter" title="Recenter on the route"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button></div>
      <div class="bp-leg"><span><i class="pl"></i>Planned order</span><span><i class="ac"></i>Recorded check-ins</span><span><i class="d dn">1</i>Completed</span><span><i class="d pe">2</i>Pending</span><span><i class="d st">S</i>Dark store</span></div>
      <div class="bp-note" title="${BP_IMG ? 'The background is a sample map image, not this SE’s actual beat; stop positions are sample data. A live map needs a map provider to be configured.' : 'Street-map styling; stop positions are sample data and placement is approximate. A live map needs a map provider to be configured.'}">${P.ic('info')}${BP_IMG ? 'Sample map image · positions illustrative' : esc((D.cityById[s.city] || {}).name || '') + ' · approximate positions'}</div></div>`;
  }
  function bpSummary(s, e, calls) {
    const callsDone = calls.filter((c) => c.st === 'Completed' || c.st === 'Unanswered').length;
    const prDone = e.vs.filter((v) => v.prio === 'High' && v.status === 'done').length; const pend = e.remain + e.inprog;
    const km = trk(s).plannedKm; // same planned route as the map
    const nxi = e.vs.findIndex((v) => v.status === 'inprogress') >= 0 ? e.vs.findIndex((v) => v.status === 'inprogress') : e.vs.findIndex((v) => v.status === 'planned');
    const stt = !pend ? ['Completed', 'pos'] : e.done || e.inprog ? ['In progress', 'info'] : ['Not started', ''];
    const pct = e.planned ? Math.round(e.done / e.planned * 100) : 0;
    const row = (v, i) => { const m = D.mechById[v.mech]; const it = v.interaction && D.intById[v.interaction]; const dn = v.status === 'done', ip = v.status === 'inprogress', nx = i === nxi; const on = X.tv === v.id;
      const tm = dn && it ? `${it.time} – ${fmtM(toMin(it.time) + (it.dur || 0))}` : `${v.time} (planned)`;
      const st = dn ? ['Completed', 'dn'] : ip ? ['In progress', 'nx'] : nx ? ['Next stop', 'nx'] : isOD(v) ? ['Overdue', 'od'] : v.status === 'skipped' ? ['Skipped', 'od'] : ['Pending', ''];
      return `<li class="${dn ? 'dn' : nx || ip ? 'nx' : ''} ${on ? 'on' : ''}" data-act="bxStop" data-id="${v.id}" id="bpq-${v.id}"><span class="mk">${dn ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>' : i + 1}</span>
        <div class="tx"><b>${esc(m.name)}</b><span>${esc(locM(m))} · ${tm}${nx || ip ? ` · ${esc(VTL(v.type))}` : ''}</span>${(nx || ip) && v.objective ? `<i>${esc(v.objective)}${v.prio === 'High' ? ' · high priority' : ''}</i>` : ''}${nx || ip || on ? whyLine(v) : ''}</div><em class="${st[1]}">${st[0]}</em></li>`; };
    // 16 Nov comment (§6.42): header → KPI strip → one-line status → visit sequence beside the map; no boxes inside the card
    const cs = caseOf(s); const hp = cs ? [cs.broad, cs.sev ? 'wn' : 'bd'] : [stt[0], stt[1] === 'pos' ? 'ok' : stt[1] === 'info' ? 'nv' : ''];
    const exP = e.planned ? Math.min(100, e.due / e.planned * 100) : 0; const nxv = nxi >= 0 ? e.vs[nxi] : null;
    const kt = (l, n, u, f, t) => `<div class="bp-kt"${t ? ` title="${esc(t)}"` : ''}><span class="l">${l}</span><b class="num">${n}${u ? `<small>${u}</small>` : ''}</b>${f}</div>`;
    return `<div class="bp-sm"><div class="bp-smh"><div class="bp-smt"><h3>Today’s beat</h3><span class="bp-ar">${sm('pin', 13)}<span>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</span></span></div><span class="bp-pl ${hp[1]}">${esc(hp[0])}</span></div>
      <!--BPKC--><div class="c5-row bp-kc">${[P.kpiCard({ l: 'Visits done', icon: 'route', v: `${P.num(e.done)}<span class="c5-pkc">/ ${P.num(e.planned)}</span>`, bar: P.kbar(e.planned ? e.done / e.planned : 0, e.planned && e.due ? Math.min(1, e.due / e.planned) : null), foot: [`${P.num(e.due)} due by now${e.inprog ? ` · ${P.num(e.inprog)} in progress` : ''}`] }), P.kpiCard({ l: 'Priority visits', icon: 'target', v: `${P.num(prDone)}<span class="c5-pkc">/ ${P.num(e.pr)}</span>`, foot: [e.pr ? `Still to visit · ${P.num(e.pr - prDone)}` : 'None planned'] }), P.kpiCard({ l: 'Calls made', icon: 'phone', v: `${P.num(callsDone)}<span class="c5-pkc">/ ${P.num(calls.length)}</span>`, foot: [`Still to call · ${P.num(calls.length - callsDone)}`] }), P.kpiCard({ l: 'Next stop', icon: 'pin', v: nxv ? esc(nxv.time) : '-', foot: [nxv ? esc(D.mechById[nxv.mech].name) : 'Beat complete'] })].join('')}</div><!--/BPKC-->
      ${cs ? `<div class="bp-bhl ${cs.sev ? 'wn' : ''}" title="${esc(cs.ev || '')}"><i></i><b>${esc(cs.reason)}</b><span>${/time for/.test(cs.reason) ? `Field day ends ${hm(END)}` : `Time left for about ${e.cap} visits`}</span></div>` : ''}
      <div class="bp-vs"><div class="h"><span>Visit sequence</span><span class="ct">${e.vs.length}</span></div><ol class="bp-tl" id="bp-tl">${e.vs.map(row).join('')}</ol></div></div>`;
  }
  const fmtM = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
  // keep the selected stop (from the map or the list) visible in the timeline; on first load show the next stop
  P.after.push(() => { if (typeof document === 'undefined' || !P.R || P.R.name !== 'beat' || !P.R.arg) return; const tl = document.getElementById('bp-tl'); if (!tl) return;
    const el = tl.querySelector('li.on') || (X.tlSe !== P.R.arg ? tl.querySelector('li.nx') : null); X.tlSe = P.R.arg; if (!el) return;
    const top = el.offsetTop - tl.offsetTop, bot = top + el.offsetHeight; if (top < tl.scrollTop || bot > tl.scrollTop + tl.clientHeight) tl.scrollTop = Math.max(0, top - 6); });

  /* ---------- individual beat plan: a beat-planning workspace (not the SE profile) ----------
     View mode inspects the plan. Edit mode works on a draft: completed, in-progress and en-route stops are locked; only later
     stops change. Publishing re-checks the live plan first, so work the SE has started in the meantime is never overwritten. */
  const lockSet = (s) => { const b = plan(s.id); const L = new Set(b.visits.filter((v) => v.status === 'done' || v.status === 'inprogress').map((v) => v.id));
    if (onDuty(s) && !b.visits.some((v) => v.status === 'inprogress') && s.act.status === 'travel') { const nx = b.visits.find((v) => v.status === 'planned'); if (nx) L.add(nx.id); }
    return L; };
  const enRoute = (s) => { const b = plan(s.id); return onDuty(s) && !b.visits.some((v) => v.status === 'inprogress') && s.act.status === 'travel' ? b.visits.find((v) => v.status === 'planned') : null; };
  P.bxLockSet = lockSet;
  function bxPlanPage(R) {
    const s = D.seById[R.arg]; if (!s) return P.card({ body: P.empty('SE not found', 'This SE is not in your scope.', 'alert') });
    const b = plan(s.id); const e = ex(s); const calls = callsOf(s);
    // beat plans are AI-owned: there is no edit mode (an old ?edit=1 link just opens the plan). The route map is the Field Activity tracking map, in place.
    if (X.trk !== s.id || X.trkAt !== 'plan') { stopPlay(); X.trk = s.id; X.trkAt = 'plan'; X.tv = null; X.tt = null; X.stop = null; LV.trkFit = null; }
    const xs = xSt(s);
    const actL = onDuty(s) ? (P.ACT[s.act.status] || ['—'])[0] + (s.act.since ? ' · ' + P.age(s.act.since) : '') : '';
    // 30 Nov user: the first section follows the SE profile header (band, avatar, tags, tiles); the actions are Call, Message and the SE profile
    const cohT = s.cohort && s.cohort !== 'None' ? `<span class="ds-tag">${esc(s.cohort)} cohort</span>` : '';
    const xT = { pos: 'ok', info: '', warn: 'warn', crit: 'bad', neg: 'bad' }[xs[1]] || '';
    const head = `<section class="card sp2-h bp-h"><div class="sp2-top">${P.av(s.name, s.photo, 'lg')}
      <div class="sp2-id"><div class="nm"><h2>${esc(s.name)}</h2></div><div class="ds-tags">${cohT}${P.attB(s)}<span class="ds-tag ${xT}">${esc(xs[0])}</span></div></div>
      <div class="sp2-acts" data-stop="1"><button type="button" class="btn sm icon" data-act="call" data-se="${s.id}" title="Call ${esc(s.name.split(' ')[0])}" aria-label="Call ${esc(s.name.split(' ')[0])}">${P.ic('phone')}</button><button type="button" class="btn sm icon" ${nAttr(s)} title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button><a class="btn sm" href="${P.L.se(s.id)}">View SE profile</a></div></div>
      <div class="sp2-tiles"><div><span>POC ID</span><b>${esc(s.id)}</b></div><div><span>Dark store</span><b><a class="t3-lk" href="#/tstore/${encodeURIComponent(s.store)}">${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}</a></b></div><div><span>Field status</span><b>${esc(actL || '-')}</b></div><div><span>Planned route</span><b>${trk(s).plannedKm.toFixed(1)} km</b></div></div></section>`;
    /* 8 Dec user (approved): week strip; another day shows that day's visits (past: done, ahead: the AI's plan) */
    const wkS = P.cmStrip ? P.cmStrip(s) : ''; const wOff = P.vtOff ? P.vtOff('cmbp-' + s.id) : 0;
    if (wOff) return `<div class="r-team bx bp">${head}${wkS}${P.cmDayCard(s, wOff)}</div>`;
    if (!e.planned) return `<div class="r-team bx bp">${head}${wkS}${P.card({ body: P.empty(isUnav(s) ? UNAV[s.att.status] + ' today' : 'No beat plan for today', isUnav(s) ? (s.att.status === 'leave' && lvTxt(s, 0) ? `No plan today. Its ${lvTxt(s, 0)}.` : 'SEs on leave or weekly off get no plan for the day.') : 'Nothing was generated for this SE today. The AI plans again at 06:30.', 'route') })}</div>`;
    const ovS = bpSummary(s, e, calls); const kcM = ovS.match(/<!--BPKC-->[\s\S]*?<!--\/BPKC-->/); const ov = `<section class="card np bp-ov">${kcM ? ovS.replace(kcM[0], '') : ovS}<div class="bp-mapc bx-trk" data-se="${s.id}"><div class="bx-tkm"><div class="bx-lmap" id="bx-lmap-slot"></div>${trkBar(s, trk(s), trT(trk(s)))}</div></div></section>`;
    const view = X.bpv === 'calls' ? 'calls' : 'visits';
    const er = enRoute(s);
    const stopRow = (v) => { const m = D.mechById[v.mech]; const live = b.visits.find((x) => x.id === v.id) || v; const it = live.interaction && D.intById[live.interaction];
      const st = live.status === 'done' ? ['Completed', 'pos'] : live.status === 'inprogress' ? ['In progress', 'info'] : er && er.id === v.id ? ['En route', 'info'] : live.status === 'skipped' ? ['Skipped by the SE', 'warn'] : live.status === 'missed' ? ['Missed', 'crit'] : ['Upcoming', '']; /* 23 Dec, Figma Plan item: Missed / Upcoming, as on the SE profile */
      const od = live.status === 'planned' && isOD(live); const ic = live.status === 'done' ? P.ic('check') : live.status === 'missed' || live.status === 'skipped' ? P.ic('x') : '';
        return `<div class="bp-st bp-tli ${live.status} ${od ? 'od' : ''}" data-act="bxStop" data-id="${v.id}"><span class="tt num">${esc(v.time)}</span><span class="ic">${ic}</span>
        <div class="m"><div class="t"><a href="${P.L.mech(m.id)}" data-stop="1"><b>${esc(m.name)}</b></a><span class="sx ${od ? 'crit' : st[1]} ${od ? 'od' : ''}">${od ? 'Overdue' : esc(st[0])}</span>${v.prio === 'High' ? '<span class="sx warn bp-hp">High priority</span>' : ''}</div>
          <div class="ds">${esc(locM(m))}${(() => { const c = ((D.cityById || {})[(D.storeById[m.store] || {}).city] || {}).name; return c ? ' · ' + esc(c) : ''; })()} · ${esc(v.objective)}</div>${v.why ? `<div class="ds">${esc(v.why)}</div>` : ''}${it ? `<div class="ds"><a href="${P.L.int(it.id)}" data-stop="1">Visit record</a></div>` : ''}</div></div>`; };
    const stops = e.vs.map((v) => stopRow(v)).join('');
    const CS = { Completed: 'pos', Unanswered: 'warn', Rescheduled: '', Pending: '' };
    const callL = calls;
    const callsH = callL.length ? callL.map((c) => {
      return `<div class="bp-st ${c.done ? 'done' : 'planned'}"><span class="n">${sm('phone', 13)}</span><div class="m"><div class="t"><a href="${P.L.mech(c.m.id)}"><b>${esc(c.m.name)}</b></a></div><div class="d"><span>${esc(locM(c.m))}</span><span>${c.t}</span><span>${esc(c.m.phone || '')}</span></div><div class="o">${esc(c.obj)}</div></div>
        <div class="r"><span class="bx-pill ${CS[c.st] || ''}">${esc(c.st)}</span>${c.done ? `<a class="small" href="${P.L.int(c.done.id)}">Call record</a>` : ''}</div></div>`; }).join('') : P.empty('No calls planned', 'Calls are added to the plan when customers need a follow-up, reorder or win-back call.', 'phone');
    const note = b.note ? `<div class="sp2-note">${P.ic('msg')}<div><b>Manager instructions</b> · ${esc(b.note.by)} · ${esc(b.note.at)}<p>${esc(b.note.t)}</p></div></div>` : '';
    const list = `<section class="card bp-list" id="bp-list"><div class="bx-th bp-lh"><div><h3>Today’s planned work</h3></div><span class="sp"></span>${P.pills([['visits', `Visits · ${e.planned}`], ['calls', `Calls · ${callL.length}`]], view, (id) => `data-act="bxBpv" data-v="${id}"`)}</div>
      ${note}<div class="bp-stl">${view === 'calls' ? callsH : stops}</div></section>`;
    const tools = `<div class="bp-tools"><button type="button" class="btn" data-act="drawer" data-n="bxHist" data-se="${s.id}">Plan history</button><button type="button" class="btn" data-act="drawer" data-n="playback" data-se="${s.id}">Route playback</button></div>`; /* 23 Dec, Figma SE beat plan */
    return `<div class="r-team bx bp">${head}${wkS}${ov}${tools}${list}</div>`;
  }
  // plan history: original plan, every manager change, publication status · no version labels up front
  P.drawers.bxHist = (m) => { const s = D.seById[m.se]; const b = plan(s.id); const orig = b.orig ? b.orig.vs : (b.snaps && b.snaps[1]) || snapOf(b);
    const ev = b.history.slice().reverse().filter((h) => h.note !== 'Generated from priorities'); const ac = aiChOf(s);
    const acH = ac ? [{ t: ac.t, c: 'g', h: `<b>${esc(ac.k[1])} · ${esc(ac.what)}</b> · AI<div class="muted small">${esc(ac.why)}${ac.out ? ` · <a href="${P.L.mech(ac.out.id)}">${esc(ac.out.name)}</a>${ac.k[1] === 'Replaced' ? ' is no longer in today’s plan' : ''}` : ''}</div>` }] : [];
    return { title: 'Plan history · ' + esc(s.name), sub: 'Today · changes are made by the AI only · removed and replaced visits stay listed here', wide: true,
      body: `${P.timeline(acH.concat(ev.map((h) => ({ t: h.at, c: h.ops ? 'g' : 'n', h: `<b>${esc(h.note)}</b> · ${h.by === 'System' ? 'AI' : esc(h.by)}${h.pub ? ` · <span class="pos">${esc(h.pub)}</span>` : ''}${h.ops ? `<ul class="bp-hl">${h.ops.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}${h.blocked && h.blocked.length ? `<div class="muted small">Not published (stop already started): ${esc(h.blocked.join(' · '))}</div>` : ''}` })).concat([{ t: '06:30', c: 'n', h: `<b>Original plan generated</b> · AI · sent automatically<div class="muted small">${orig.length} visits: ${esc(orig.map((x) => (D.mechById[x.mech] || {}).name).join(', '))}</div>` }])))}` }; };
  P.A.bxBpv = (d) => { X.bpv = d.v; };
  // detail page: no period selector or page filters (date selection lives in the main Beat Plans workspace); breadcrumb only, no duplicate title
  P.after.push(() => { if (typeof document === 'undefined') return; const m = document.querySelector('main.main') || document.querySelector('main'); if (m) m.classList.toggle('bx-dt', !!(P.R && P.R.name === 'beat' && P.R.arg)); });
  P.css(`
  main.bx-dt .pseg,main.bx-dt .fbar-main,main.bx-dt .hero2-t h1{display:none!important}main.bx-dt .hero2{padding-bottom:6px}
  .bp section.bp-id{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:16px 20px!important}.bp-idl{display:flex;align-items:center;gap:14px;flex:1;min-width:260px}.bp-idt h2{margin:0;font-size:20px;font-weight:600;color:#14224a}
  .bp-idt .meta{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:#6d7794;margin-top:4px;align-items:center}.bp-ida{display:flex;gap:8px;flex-wrap:wrap}
  .bp-g{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:14px;align-items:start}
  .bp section.bp-sum{padding:16px 20px!important}.bp-sum h3{margin:0 0 10px;font-size:15px;font-weight:600;color:#14224a}
  .bp-sum dl{margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #eef0f4;border-radius:10px;overflow:hidden}
  .bp-sum dl>div{padding:10px 12px;border-right:1px solid #eef0f4;border-bottom:1px solid #eef0f4}.bp-sum dl>div.w{grid-column:1/-1}
  .bp-sum dt{font-size:11.5px;color:#6d7794}.bp-sum dd{margin:2px 0 0;font-size:17px;font-weight:600;color:#14224a}.bp-sum dl>div.w dd{font-size:14px}.bp-sum dd.pos{color:#15803d}
  .bp section.bp-map{padding:0!important;overflow:hidden}.bp-map .bx-mapw{height:300px}.bp-map .bx-leg{padding:6px 12px}
  .bp section.bp-list{padding:0!important}.bp-list .sp2-edbar,.bp-list .sp2-note{margin:0 20px 10px}
  .bp-stl{display:flex;flex-direction:column;border-top:1px solid #eef0f4}
  .bp-st{display:grid;grid-template-columns:32px minmax(0,1fr) auto;gap:12px;align-items:start;padding:10px 20px;border-bottom:1px solid #f1f3f7}.bp-st:last-child{border-bottom:0}
  .bp-st .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#eef1f6;color:#14224a;font-size:12px;font-weight:700;margin-top:1px}.bp-st.done .n{background:#e7f6ee;color:#15803d}.bp-st.inprogress .n{background:#e9f0fd;color:#2c5cc5}
  .bp-st .m{min-width:0;display:flex;flex-direction:column;gap:2px}.bp-st .t{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bp-st .t a{color:#14224a;text-decoration:none}.bp-st .t a:hover{text-decoration:underline}.bp-st .t b{font-size:13.5px;font-weight:600}.bp-st .t>span:not(.bx-pill){font-size:12px;color:#6d7794}
  .bp-st .d{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:12px;color:#5b6475}.bp-st .o{font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bp-st .o i{font-style:normal}
  .bp-st .r{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.bp-st .r .od{font-style:normal;font-size:11px;color:#b45309}.bp-st .r .lk{font-style:normal;font-size:11px;color:#8a93a6}
  .bp-ec{display:flex;gap:4px}.bp-pr{min-width:62px}.bp-pr.High{color:#c8423b;border-color:#f3cfcf}
  .bp section.bp-add{padding:0 0 6px!important}.bp-adl{display:flex;flex-direction:column;border-top:1px solid #eef0f4}
  .bp-ad{display:flex;align-items:center;gap:10px;padding:8px 20px;border-bottom:1px solid #f1f3f7;font-size:12.5px}.bp-ad:last-child{border-bottom:0}.bp-ad a{color:#14224a;text-decoration:none}.bp-ad .bp-adx{flex:1;min-width:0;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bp section.bp-ov{display:grid;grid-template-columns:minmax(300px,4fr) minmax(0,8fr);overflow:hidden;padding:0!important;min-height:420px}
  .bp-sm{display:flex;flex-direction:column;gap:12px;padding:16px 18px;min-height:0;border-right:1px solid #eef0f4}
  .bp-smh{display:flex;align-items:center;justify-content:space-between;gap:8px}.bp-smh h3{margin:0;font-size:16px;font-weight:600;color:#14224a}
  .bp-ar{display:flex;align-items:flex-start;gap:6px;font-size:13px;font-weight:500;color:#3a4256;line-height:1.4}.bp-ar svg{color:#6d7794;flex:none;margin-top:2px}
  .bp-k3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.bp-k3>div{display:flex;flex-direction:column;gap:2px;padding:0 12px;border-left:1px solid #eef0f4}.bp-k3>div:first-child{padding-left:0;border-left:0}
  .bp-k3 span,.bp-k4 span{font-size:12px;color:#6d7794}.bp-k3 b{font-size:28px;font-weight:600;color:#14224a;line-height:1.15;letter-spacing:-.02em}.bp-k3 b.pos{color:#2e8b6b}
  .bp-pb{display:flex;height:8px;border-radius:99px;background:#eceef3;overflow:hidden;margin-top:-2px}.bp-pb i{display:block;height:100%}.bp-pb .dn{background:#5cb88e}.bp-pb .ip{background:#9db7ec}.bp-pbl{font-size:12px;color:#6d7794;margin-top:-8px}
  .bp-k4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding-top:14px;border-top:1px solid #eef0f4;margin-top:auto}.bp-k4>div{display:flex;flex-direction:column;gap:3px;min-width:0}
  .bp-k4 b{font-size:17px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bp-k4 b i{font-style:normal;font-size:12.5px;font-weight:500;color:#6d7794}.bp-k4 b.nx{font-size:15px}
  .bp-pr .t{display:flex;align-items:baseline;gap:6px;font-size:13px;color:#5b6475;margin-bottom:6px}.bp-pr .t b{font-size:20px;font-weight:600;color:#14224a}.bp-pr .t span{margin-left:auto;font-weight:600;color:#2e8b6b}
  .bp-vs{display:flex;flex-direction:column;gap:6px;min-height:0;flex:1}.bp-vs .h{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#6d7794}.bp-vs .h span:first-child{font-weight:600;color:#14224a;font-size:13px}
  .bp-tl{list-style:none;margin:0;padding:0 2px 0 0;overflow:auto;max-height:226px;position:relative}
  .bp-tl li{position:relative;display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:10px;align-items:start;padding:7px 8px 9px 6px;border-radius:8px;cursor:pointer}
  .bp-tl li:hover{background:#f6f8fc}.bp-tl li.nx{background:#eef3fd}.bp-tl li.on{box-shadow:inset 0 0 0 1.5px #163a7f}
  .bp-tl li::after{content:'';position:absolute;left:18px;top:31px;bottom:-7px;width:2px;background:#e3e7ef}.bp-tl li:last-child::after{display:none}.bp-tl li.dn::after{background:#2e8b6b}
  .bp-tl .mk{width:24px!important;height:24px!important;padding:0!important;box-sizing:border-box;line-height:1;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;background:#fff;border:1.5px solid #b9c0ce;color:#4b5468;position:relative;z-index:1}
  .bp-tl li.dn .mk{background:#2e8b6b;border-color:#2e8b6b;color:#fff}.bp-tl li.dn .mk svg{width:13px;height:13px}.bp-tl li.nx .mk{background:#2c5cc5;border-color:#2c5cc5;color:#fff}
  .bp-tl .tx{min-width:0;display:flex;flex-direction:column;gap:1px}.bp-tl .tx b{font-size:13px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bp-tl .tx span{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bp-tl .tx i{font-style:normal;font-size:11.5px;color:#2c5cc5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bp-tl em{font-style:normal;font-size:11px;font-weight:600;color:#6d7794;white-space:nowrap;margin-top:2px}.bp-tl em.dn{color:#2e8b6b}.bp-tl em.nx{color:#2c5cc5}
  .bp-sup{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding-top:12px;border-top:1px solid #eef0f4}.bp-sup>div{display:flex;flex-direction:column;gap:2px;padding-left:12px;border-left:1px solid #eef0f4}.bp-sup>div:first-child{padding-left:0;border-left:0}
  .bp-sup span{font-size:11.5px;color:#6d7794}.bp-sup b{font-size:16px;font-weight:600;color:#14224a}.bp-sup b i{font-style:normal;font-size:12px;font-weight:500;color:#6d7794}
  .bp-seq{display:flex;flex-direction:column;gap:6px}.bp-seq>span{font-size:12px;color:#6d7794}.bp-seq>div{display:flex;flex-wrap:wrap;gap:6px}
  .bp-seq button{position:relative;width:26px;height:26px;border-radius:50%;border:1.5px solid #c3c9d6;background:#fff;font:inherit;font-size:11px;font-weight:700;color:#5b6475;cursor:pointer;padding:0}
  .bp-seq button.dn{background:#5cb88e;border-color:#5cb88e;color:#fff}.bp-seq button.ip{background:#9db7ec;border-color:#9db7ec;color:#fff}.bp-seq button.nx{border-color:#163a7f;color:#163a7f;box-shadow:0 0 0 3px #e3e9f8}.bp-seq button.on{outline:2px solid #14224a;outline-offset:1px}
  .bp-seq button em{position:absolute;top:-2px;right:-2px;width:7px;height:7px;border-radius:50%;background:#dc2626;border:1.5px solid #fff}
  .bp-mapc{position:relative;min-width:0}.bp-mw{height:100%!important;min-height:420px;background:#eceef2}
  .bp-mw .bx-zc{top:14px;right:14px}
  .bp-leg{position:absolute;left:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;background:rgba(255,255,255,.96);border:1px solid #e3e7ef;border-radius:10px;padding:7px 12px;font-size:11.5px;color:#5b6475;box-shadow:0 2px 10px rgba(20,34,74,.08)}
  .bp-leg span{display:inline-flex;align-items:center;gap:6px}.bp-leg .pl{width:18px;border-top:2px dashed #9aa3b5}.bp-leg .ac{width:18px;border-top:3px solid #2e8b6b;border-radius:2px}
  .bp-leg .d{width:16px;height:16px;border-radius:50%;display:inline-grid;place-items:center;font-style:normal;font-size:9px;font-weight:700}.bp-leg .d.dn{background:#2e8b6b;color:#fff}.bp-leg .d.pe{background:#fff;border:1.5px solid #9aa3b5;color:#5b6475}.bp-leg .d.st{border-radius:4px;background:#14224a;color:#fff}
  .bp-note{position:absolute;left:14px;top:14px;display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#6d7794;background:rgba(255,255,255,.9);border-radius:6px;padding:3px 8px}.bp-note svg{width:12px;height:12px}
  @media (max-width:1000px){.bp section.bp-ov{grid-template-columns:minmax(0,1fr)}.bp-sm{border-right:0;border-bottom:1px solid #eef0f4}.bp-mw{min-height:360px}.bp-note{display:none}}
  @media (max-width:640px){.bp-st{grid-template-columns:28px minmax(0,1fr)}.bp-st .r{grid-column:2;flex-direction:row;align-items:center;flex-wrap:wrap}.bp-sum dl{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `);
  P.drawers.bxJourney = (m) => { const s = D.seById[m.se]; return { title: 'Journey & progress · ' + esc(s.name), sub: `${esc(P.storeName(s.store))} · planned vs recorded`, wide: true, body: `<div class="sp2 bx-jd">${P.spJourney(s.id)}</div>`, foot: `${P.btn('Beat plan', { href: P.L.beat(s.id), cls: 'sm' })}${P.btn('SE profile', { href: P.L.se(s.id), cls: 'sm ghost' })}<span class="sp"></span><span class="note">${P.fresh('field')}</span>` }; };

  /* ================= Live team map ================= */
  const MF = [['all', 'All', () => true], ['visit', 'On visit', (s) => s.act.status === 'visit'], ['travel', 'Travelling', (s) => s.act.status === 'travel'], ['call', 'On a call', (s) => s.act.status === 'call'], ['store', 'At dark store', (s) => s.act.status === 'store'], ['idle', 'No activity logged', (s) => s.act.status === 'idle'], ['stale', 'No recent location', (s) => onDuty(s) && (s.act.gpsAgo == null || s.act.gpsAgo > 30 || s.act.status === 'offline')], ['nci', 'Not checked in', (s) => s.att.status === 'nci' || s.att.status === 'absent']];
  const attn = (s) => { const e = ex(s); return e.prOD || e.st[0] === 'Behind schedule' || (e.st[0] === 'Not started' && e.st[1] === 'crit'); };
  /* ---------- Live team map v2: street-style base map, avatar pins, hover card, zoom/pan, itinerary + timeline ---------- */
  const ATT_PILL = { in: ['Present', 'pos'], late: ['Late check-in', 'warn'], nci: ['Not checked in', 'crit'], absent: ['Absent', 'crit'], leave: ['On leave', ''], off: ['Weekly off', ''] };
  const pill = (s) => { const a = ATT_PILL[s.att.status] || ['—', '']; return `<span class="bx-pill ${a[1]}">${a[0]}</span>`; };
  const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  function bxMap(R, ses) {
    const q = X.mq.toLowerCase(); const mf = MF.find((x) => x[0] === X.mf) || MF[0];
    const list = ses.filter(mf[2]).filter((s) => !q || (s.name + ' ' + s.id + ' ' + P.storeName(s.store)).toLowerCase().includes(q)).sort((a, b) => attn(b) - attn(a) || a.name.localeCompare(b.name));
    const sel = X.sel && D.seById[X.sel];
    let left;
    if (sel) left = `<section class="card bx-mlst bx-it">${bxItinerary(sel)}</section>`;
    else {
      const li = list.slice(0, 120).map((s) => { const e = ex(s);
        return `<button class="bx-emp" data-act="bxSel" data-se="${s.id}">${P.av(s.name, s.photo, 'sm')}<span class="m"><b>${esc(s.name)}${attn(s) ? '<i class="bx-dot" title="Needs attention"></i>' : ''}</b><span>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}${onDuty(s) ? ' · ' + esc((P.ACT[s.act.status] || ['—'])[0]) : ''}</span></span><span class="r">${pill(s)}<i>${e.planned && !isUnav(s) ? `${e.done}/${e.planned} completed` : '—'}</i></span>${sm('right', 14)}</button>`; }).join('');
      left = `<section class="card bx-mlst"><div class="bx-mlh"><b>SEs</b><span>${list.length}</span></div><label class="ts13-q bx-mq">${P.ic('search')}<span class="sr">Search SEs</span><input id="bx-mq" data-in="bxmq" value="${esc(X.mq)}" placeholder="Search SE or store"></label>
        <div class="bx-mfs">${MF.map(([k, l, fn]) => { const n = ses.filter(fn).length; return n || k === 'all' ? `<button class="${mf[0] === k ? 'on' : ''}" data-act="bxMf" data-v="${k}">${esc(l)} <b>${n}</b></button>` : ''; }).join('')}</div>
        <div class="bx-mll">${li || P.empty('No SEs', 'Change the filter or search.', 'users')}${list.length > 120 ? `<div class="note">Showing 120 of ${list.length} · search to narrow.</div>` : ''}</div></section>`;
    }
    const dots = list.filter(onDuty);
    return `${LIVE() ? '' : '<div class="note bx-mnote">The team map always shows live positions for today.</div>'}<div class="bx-mg">${left}<section class="card np bx-mapc">${bxMapSvg(ses, sel, { key: 'bx', dots, bar: true })}</section></div>`;
  }
  // itinerary of the selected SE: visits and planned calls in time order (left panel)
  function bxItinerary(s) {
    const e = ex(s); const calls = callsOf(s);
    const items = e.vs.map((v, i) => ({ k: 'v', t: v.tMin, v, i })).concat(calls.map((c) => ({ k: 'c', t: toMin(c.t), c }))).sort((a, b) => a.t - b.t);
    const next = e.vs.find((v) => v.status === 'inprogress') || e.vs.find((v) => v.status === 'planned' && !isOD(v));
    const ST = (v) => (v.status === 'done' ? ['Completed', 'pos'] : v.status === 'inprogress' ? ['In progress', 'info'] : v === next ? ['Next', 'next'] : v.status === 'missed' ? ['Missed', 'crit'] : v.status === 'skipped' ? ['Skipped', 'warn'] : isOD(v) ? ['Overdue', 'crit'] : ['Upcoming', '']);
    const CS = { Completed: ['Completed', 'pos'], Unanswered: ['Unanswered', 'warn'], Rescheduled: ['Rescheduled', ''], Pending: ['Upcoming', ''] };
    const miss = e.vs.filter((v) => v.status === 'missed' || v.status === 'skipped').length;
    const alert = e.prOD || miss ? `<div class="bx-alert">${sm('alert', 15)}<div><b>${e.prOD ? `${e.prOD} priority visit${e.prOD === 1 ? '' : 's'} overdue` : 'Visits missed today'}</b><span>${[e.od ? `${e.od} visit${e.od === 1 ? '' : 's'} past their planned time` : '', miss ? `${miss} missed or skipped` : ''].filter(Boolean).join(' · ')}.</span></div></div>` : isUnav(s) ? `<div class="bx-alert mute">${sm('info', 15)}<div><b>${UNAV[s.att.status]}</b><span>No field work today.</span></div></div>` : '';
    const card = (it) => {
      if (it.k === 'c') { const c = it.c; const st = CS[c.st] || [c.st, '']; return `<div class="bx-ic ${st[1]}"><span class="ck">${c.st === 'Completed' ? sm('check', 13) : ''}</span><div class="b"><div class="tt"><b>${esc(c.t)}</b><span class="bx-pill ${st[1]}">${st[0]}</span></div><div class="ty">${sm('phone', 14)} Call</div><div class="cu">${esc(c.m.name)}</div><div class="ar">${esc(c.m.area || '')}</div></div></div>`; }
      const v = it.v; const m = D.mechById[v.mech]; const st = ST(v); const on = X.stop === v.id;
      return `<div class="bx-ic ${st[1]} ${on ? 'on' : ''}" data-act="bxStop" data-id="${v.id}"><span class="ck">${v.status === 'done' ? sm('check', 13) : `<i>${it.i + 1}</i>`}</span><div class="b"><div class="tt"><b>${v.time}</b><span class="bx-pill ${st[1]}">${st[0]}</span>${v.prio === 'High' ? '<span class="bx-pill crit-o">Priority</span>' : ''}</div><div class="ty">${sm('users', 14)} ${esc(VTL(v.type))} visit</div><div class="cu">${esc(m.name)}</div><div class="ar">${esc(locM(m))} · ${esc(v.why)}</div>
        ${st[0] === 'Next' || on ? `<div class="ac" data-stop="1"><a class="btn xs" href="${P.L.mech(m.id)}">View customer</a><a class="btn xs dark" href="${P.L.beat(s.id)}">Open beat plan</a></div>` : ''}</div></div>`;
    };
    return `<div class="bx-ith"><button class="btn sm icon bx-back" data-act="bxSelX" title="Back to all SEs" aria-label="Back to all SEs">${sm('left', 16)}</button></div>
      <div class="bx-itp">${P.av(s.name, s.photo, '')}<div><b>${esc(s.name)}</b><span>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))} · ${pill(s)}</span></div></div>
      <div class="bx-ita"><button class="btn xs" data-act="call" data-se="${s.id}">${P.ic('phone')}Call</button><button class="btn xs" data-act="message" data-se="${s.id}">${P.ic('msg')}Message</button><button class="btn xs" data-act="drawer" data-n="bxJourney" data-se="${s.id}">${P.ic('route')}View progress</button></div>
      ${alert}<div class="bx-itl">${items.length ? items.map(card).join('') : P.empty('No beat plan today', isUnav(s) ? UNAV[s.att.status] : 'Nothing was planned.', 'route')}</div>`;
  }
  P.I.bxmq = (v) => { X.mq = v; };
  P.A.bxMf = (d) => { X.mf = d.v; };
  P.A.bxSel = (d) => { X.sel = d.se ? (X.sel === d.se ? null : d.se) : null; X.fly = X.sel; X.stop = null; X.t = null; X.vbs = X.vbs || {}; delete X.vbs.bx; if (!X.sel && LV.map) LV.map.closePopup(); };
  P.A.bxStop = (d) => { X.stop = X.stop === d.id ? null : d.id; X.tv = X.stop; LV.panTv = X.tv; }; // list ↔ map: selecting a stop opens it on the route map
  P.A.bxSelX = () => { X.sel = null; X.stop = null; X.t = null; X.vbs = X.vbs || {}; delete X.vbs.bx; };

  /* base map: a stylised street grid drawn from SVG patterns (no real geography · sample positions) */
  const BASE = `<defs>
    <pattern id="bxBlk" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(9)">
      <rect width="4" height="4" fill="#eceef6"/>
      <path d="M0 0H4M0 0V4" stroke="#fff" stroke-width=".42"/>
      <rect x=".45" y=".45" width=".9" height=".7" rx=".08" fill="#dcdfeb"/><rect x="1.6" y=".5" width=".7" height=".9" rx=".08" fill="#dfe2ed"/><rect x="2.6" y=".4" width="1" height=".6" rx=".08" fill="#dcdfeb"/>
      <rect x=".5" y="1.6" width=".6" height=".8" rx=".08" fill="#dfe2ed"/><rect x="1.4" y="1.8" width="1.1" height=".7" rx=".08" fill="#d9dcea"/><rect x="2.8" y="1.4" width=".8" height="1" rx=".08" fill="#dfe2ed"/>
      <rect x=".4" y="2.8" width="1" height=".7" rx=".08" fill="#dcdfeb"/><rect x="1.8" y="2.8" width=".6" height=".8" rx=".08" fill="#dfe2ed"/><rect x="2.7" y="2.9" width=".9" height=".6" rx=".08" fill="#d9dcea"/>
    </pattern>
    <filter id="bxSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy=".15" stdDeviation=".25" flood-color="#14224a" flood-opacity=".25"/></filter>
  </defs>
  <rect x="-60" y="-60" width="220" height="220" fill="#eef0f6"/><rect class="bx-blk" x="-60" y="-60" width="220" height="220" fill="url(#bxBlk)"/>
  <g fill="#dfe9df"><ellipse cx="30" cy="30" rx="6" ry="4"/><ellipse cx="74" cy="64" rx="5" ry="3.4"/><ellipse cx="18" cy="58" rx="4.5" ry="3"/><ellipse cx="52" cy="88" rx="6" ry="3.5"/></g>
  <g fill="#d8dbf5"><ellipse cx="33" cy="31" rx="2.2" ry="1.4"/><ellipse cx="88" cy="18" rx="3" ry="2"/></g>
  <path d="M58 -10 C60 18 55 30 60 44 S70 70 64 110" fill="none" stroke="#d3d8f3" stroke-width="2.6"/>
  <g stroke="#fff" fill="none" stroke-linecap="round"><path d="M-10 52 L110 46" stroke-width="1.3"/><path d="M38 -10 L30 110" stroke-width="1.3"/><path d="M0 92 L100 14" stroke-width="1.1"/><path d="M14 22 L86 84" stroke-width="1.1"/><path d="M-10 74 C30 70 60 80 110 70" stroke-width=".9"/><path d="M70 -10 C66 30 80 60 76 110" stroke-width=".9"/></g>`;

  function bxMapSvg(ses, sel, o) {
    o = o || {}; const K = o.key || 'bx'; const RT = o.route !== false; /* route:false = team map; selecting only highlights the marker */ const SA = o.selAct || 'bxSel', TA = o.stopAct || 'bxStop', STOP = o.stopAct ? o.stop : X.stop;
    const on = o.dots || ses.filter((s) => onDuty(s)); const stores = D.stores.filter((s) => P.geoOK(s)); const cities = D.cities.filter((c) => stores.some((s) => s.city === c.id));
    const AR = 1.6; let vb = [-2, -2, 104, 104 / AR];
    // fit everyone in view, or the selected SE's route
    const fit = (pts, pad) => { const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y); let x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) - x0 + pad, h = Math.max(...ys) - y0 + pad; if (w / h < AR) { const nw = h * AR; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / AR; y0 -= (nh - h) / 2; h = nh; } return [x0, y0, w, h]; };
    let vs = [], st = null, its = [];
    if (sel && RT) { st = D.storeById[sel.store]; vs = plan(sel.id).visits; its = D.interactions.filter((i) => i.day === 0 && i.se === sel.id && i.type === 'visit').sort((a, c) => toMin(a.time) - toMin(c.time)); }
    const pts = sel && RT ? [st].concat(vs.map((v) => D.mechById[v.mech].pos)).concat(on.some((x) => x.id === sel.id) ? [sel.pos] : []) : on.length ? on.map((s) => s.pos).concat(stores) : stores;
    vb = fit(pts.length ? pts : [{ x: 0, y: 0 }, { x: 100, y: 100 }], sel && RT ? 1.6 : 3);
    if (sel && RT && o.bar) { const h2 = vb[3] * 1.4, w2 = h2 * AR; vb = [vb[0] - (w2 - vb[2]) / 2, vb[1], w2, h2]; }
    if (sel && RT && o.padLeft) { vb[0] -= vb[2] * o.padLeft; vb[2] *= 1 + o.padLeft; vb[3] = vb[2] / AR; }
    const home = vb.slice(); X.vbs = X.vbs || {}; X.home = X.home || {}; X.home[K] = home; if (X.vbs[K]) vb = X.vbs[K];
    const u = vb[2] / 820; // map units per screen pixel (map ~820 px wide)
    const zoomed = vb[2] <= 34 || (!!sel && RT);
    const col = { done: '#5cb88e', inprogress: '#9db7ec', planned: '#9db7ec', missed: '#e3827a', skipped: '#efa266' };
    let route = '';
    if (sel && RT) {
      const tCut = X.t != null && K === 'bx' ? X.t : null;
      const doneBy = (v) => { const it = v.interaction && D.intById[v.interaction]; return it && (tCut == null || toMin(it.time) <= tCut); };
      const nextV = vs.find((v) => v.status === 'inprogress') || vs.find((v) => v.status === 'planned' && !isOD(v));
      const P2 = (p) => p.x.toFixed(2) + ' ' + p.y.toFixed(2);
      const itsC = tCut == null ? its : its.filter((i) => toMin(i.time) <= tCut);
      route = `<path d="M${[st].concat(vs.map((v) => D.mechById[v.mech].pos)).map(P2).join(' L')}" fill="none" stroke="#8f8cd6" stroke-width="${u * 3}" stroke-dasharray="${u * 8} ${u * 6}" stroke-linecap="round" stroke-linejoin="round"/>
        ${itsC.length ? `<path d="M${[st].concat(itsC.map((i) => D.mechById[i.mech].pos)).map(P2).join(' L')}" fill="none" stroke="#163a7f" stroke-width="${u * 4}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        <g filter="url(#bxSh)"><circle cx="${st.x}" cy="${st.y}" r="${u * 15}" fill="#e6eefb" stroke="#3d63b8" stroke-width="${u * 2}"/><path transform="translate(${st.x - u * 7} ${st.y - u * 7}) scale(${u * 14 / 24})" d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" fill="#3d63b8"/></g>
        ${vs.map((v, i) => { const p = D.mechById[v.mech].pos; const isN = v === nextV && tCut == null; const isO = STOP === v.id; const dn = v.status === 'done' && doneBy(v);
          const fill = dn ? '#5cb88e' : v.status === 'inprogress' ? '#9db7ec' : v.status === 'missed' ? '#e3827a' : v.status === 'skipped' ? '#efa266' : isN ? '#9db7ec' : '#163a7f';
          const r = (isN || isO ? 13 : 11) * u;
          return `<g class="click" data-act="${TA}" data-id="${v.id}" filter="url(#bxSh)"><title>${i + 1}. ${esc(D.mechById[v.mech].name)} · ${v.time} · ${(V_ST[v.status] || [v.status])[0]}</title>${isN || isO ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 4 * u}" fill="#fff" stroke="${isO ? '#14224a' : '#c9c5f3'}" stroke-width="${u * 2}"/>` : ''}<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="${u * 2}"/><text x="${p.x}" y="${p.y + 4.2 * u}" text-anchor="middle" style="font:700 ${(12 * u).toFixed(3)}px Inter;fill:#fff;pointer-events:none">${i + 1}</text></g>`; }).join('')}
        ${its.filter((i) => !i.beat).map((i) => { const p = D.mechById[i.mech].pos; return `<g><title>Unplanned visit · ${esc(D.mechById[i.mech].name)} · ${i.time}</title><rect x="${p.x - u * 7}" y="${p.y - u * 7}" width="${u * 14}" height="${u * 14}" transform="rotate(45 ${p.x} ${p.y})" fill="#3d63b8" stroke="#fff" stroke-width="${u * 2}"/></g>`; }).join('')}`;
    }
    const pinOf = (s) => {
      const isSel = sel && s.id === sel.id; const stale = s.act.gpsAgo == null || s.act.gpsAgo > 30; const c = ACOL[s.act.status] || '#9aa6bf'; const e = ex(s);
      const dot = attn(s) ? '#dc2626' : stale || s.att.status === 'late' ? '#f59e0b' : null;
      const hv = `data-hv="1" data-hn="${esc(s.name)}" data-hs="${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))}" data-ha="${esc((ATT_PILL[s.att.status] || [''])[0])}" data-hat="${(ATT_PILL[s.att.status] || ['', ''])[1]}" data-hc="${esc((P.ACT[s.act.status] || [''])[0])}" data-hp="${e.planned ? e.done + '/' + e.planned + ' completed' : '—'}" data-hl="${esc(s.act.gpsAgo == null ? 'No location' : P.ago(s.act.gpsAgo))}"`;
      if (sel && RT && !isSel) return `<g class="click" data-act="${SA}" data-se="${s.id}" opacity=".35" ${hv}><circle cx="${s.pos.x}" cy="${s.pos.y}" r="${u * 5}" fill="${c}" stroke="#fff" stroke-width="${u * 1.5}"/></g>`;
      if (!zoomed) return `<g class="click" data-act="${SA}" data-se="${s.id}" ${hv}>${isSel ? `<circle class="bx-halo" cx="${s.pos.x}" cy="${s.pos.y}" r="${u * 14}" fill="#4f46e5" opacity=".18"/>` : ''}<circle cx="${s.pos.x}" cy="${s.pos.y}" r="${u * 6}" fill="${stale ? '#fff' : c}" stroke="${stale ? c : '#fff'}" stroke-width="${u * (stale ? 2.4 : 1.8)}"/>${dot && dot === '#dc2626' ? `<circle cx="${s.pos.x + u * 5}" cy="${s.pos.y - u * 5}" r="${u * 2.6}" fill="${dot}" stroke="#fff" stroke-width="${u}"/>` : ''}</g>`;
      // avatar pin
      const R = 16 * u, x = s.pos.x, y = s.pos.y - 30 * u; const ring = isSel ? '#163a7f' : stale ? '#b9bfd0' : '#1d4590';
      const clip = 'bxc-' + K + '-' + s.id;
      return `<g class="click bx-pin" data-act="${SA}" data-se="${s.id}" ${hv} filter="url(#bxSh)">${isSel && !RT ? `<circle class="bx-halo" cx="${x}" cy="${y}" r="${R + 9 * u}" fill="#4f46e5" opacity=".16"/>` : ''}
        <path d="M${x} ${s.pos.y} L${x - R * 0.62} ${y + R * 0.78} A${R} ${R} 0 1 1 ${x + R * 0.62} ${y + R * 0.78} Z" fill="${ring}"/>
        <circle cx="${x}" cy="${y}" r="${R - 3 * u}" fill="#eef0fb"/><text x="${x}" y="${y + 4 * u}" text-anchor="middle" style="font:700 ${(11 * u).toFixed(3)}px Inter;fill:#163a7f;pointer-events:none">${esc(ini(s.name))}</text>
        <clipPath id="${clip}"><circle cx="${x}" cy="${y}" r="${R - 3 * u}"/></clipPath><image href="${P.avSrc(s.name, s.photo)}" x="${x - R}" y="${y - R}" width="${2 * R}" height="${2 * R}" clip-path="url(#${clip})" preserveAspectRatio="xMidYMid slice"/>}
        ${dot ? `<circle cx="${x + R * 0.72}" cy="${y - R * 0.72}" r="${u * 5}" fill="${dot}" stroke="#fff" stroke-width="${u * 1.5}"/>` : ''}
        ${vb[2] <= 22 || isSel ? `<g><rect x="${x - u * (s.name.length * 3.4 + 8)}" y="${s.pos.y + 4 * u}" width="${u * (s.name.length * 6.8 + 16)}" height="${u * 20}" rx="${u * 4}" fill="#fff"/><text x="${x}" y="${s.pos.y + 18 * u}" text-anchor="middle" style="font:500 ${(11 * u).toFixed(3)}px Inter;fill:#14224a;pointer-events:none">${esc(s.name)}</text></g>` : ''}</g>`;
    };
    const storeM = (s) => (zoomed && !sel ? `<g filter="url(#bxSh)"><title>${esc(s.name)} (dark store)</title><circle cx="${s.x}" cy="${s.y}" r="${u * 13}" fill="#163a7f" stroke="#fff" stroke-width="${u * 2}"/><path transform="translate(${s.x - u * 7} ${s.y - u * 7}) scale(${u * 14 / 24})" d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" fill="none" stroke="#fff" stroke-width="2"/>${vb[2] <= 22 ? `<rect x="${s.x - u * (s.short.length * 3.4 + 8)}" y="${s.y + 15 * u}" width="${u * (s.short.length * 6.8 + 16)}" height="${u * 20}" rx="${u * 4}" fill="#fff"/><text x="${s.x}" y="${s.y + 29 * u}" text-anchor="middle" style="font:500 ${(11 * u).toFixed(3)}px Inter;fill:#14224a">${esc(s.short)}</text>` : ''}</g>`
      : sel ? '' : `<g><title>${esc(s.name)} (dark store)</title><rect x="${s.x - u * 5}" y="${s.y - u * 5}" width="${u * 10}" height="${u * 10}" rx="${u * 2}" fill="#163a7f" stroke="#fff" stroke-width="${u * 1.5}"/></g>`);
    const pins = on.filter((s) => !sel || s.id !== sel.id).map(pinOf).join('') + (sel && on.some((x) => x.id === sel.id) ? pinOf(sel) : '');
    const e = sel ? ex(sel) : null;
    // bottom bar: planned distance, time in field, scrubbable timeline of recorded check-ins (not a GPS trail)
    let bar = '';
    if (sel && o.bar && e.planned) {
      const t0 = sel.att.time ? toMin(sel.att.time) : 9 * 60, t1 = 19 * 60, now = Math.min(D.nowMin, t1); const t = X.t != null ? X.t : now;
      let km = 0, p = st; vs.forEach((v) => { const q = D.mechById[v.mech].pos; km += (P.spKm ? P.spKm(p, q) : 0); p = q; });
      const fm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}h ${String(Math.round(m % 60)).padStart(2, '0')}m`;
      const pct = (m) => Math.max(0, Math.min(100, ((m - t0) / (t1 - t0)) * 100)).toFixed(1);
      const at = its.filter((i) => toMin(i.time) <= t).slice(-1)[0];
      bar = `<div class="bx-mbar" data-stop="1"><div class="k"><span>Planned distance</span><b>${km.toFixed(1)} km</b></div><div class="k"><span>Time in field</span><b>${sel.att.time ? fm(Math.max(0, now - t0)) : '—'}</b></div>
        <div class="tl"><span>${hm(t0)}</span><div class="tr"><div class="fill" style="width:${pct(t)}%"></div>${its.map((i) => `<i style="left:${pct(toMin(i.time))}%" title="${esc(D.mechById[i.mech].name)} · ${i.time}"></i>`).join('')}<b class="now" style="left:${pct(t)}%"><em>${hm(t)}</em></b><input type="range" min="${t0}" max="${now}" step="5" value="${t}" data-ch="bxT" aria-label="Scrub through today’s check-ins"></div><span>${hm(t1)}</span></div>
        <div class="at">${at ? `At ${esc(D.mechById[at.mech].name)} · ${at.time}` : 'Before first check-in'}${X.t != null ? ' · <button class="linkbtn" data-act="bxTNow">Now</button>' : ''}</div></div>`;
    }
    const legend = sel && RT ? `<span><i class="pl"></i>Planned route</span><span><i class="ac"></i>Recorded visit check-ins</span><span><i class="d" style="background:#2fa36b"></i>Completed</span><span><i class="d" style="background:#9db7ec"></i>Next</span><span><i class="d" style="background:#163a7f"></i>Pending</span><span><i class="dia"></i>Unplanned</span>`
      : Object.entries(ACOL).map(([k, c]) => `<span><i class="d" style="background:${c}"></i>${esc(P.ACT[k][0])}</span>`).join('') + '<span><i class="d hol"></i>GPS older than 30 min</span><span><i class="d" style="background:#dc2626"></i>Needs attention</span>';
    X.vbCur = X.vbCur || {}; X.vbCur[K] = vb;
    return `<div class="bx-mapw ${zoomed ? 'zm' : ''}" data-mapk="${K}"><svg class="bx-svg" data-mapk="${K}" viewBox="${vb.map((n) => n.toFixed(3)).join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Team map">${o.img ? `<defs><filter id="bxSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy=".15" stdDeviation=".25" flood-color="#14224a" flood-opacity=".25"/></filter></defs><rect x="-60" y="-60" width="220" height="260" fill="#eceef2"/><image href="assets/map-sample.png" x="-5" y="-6" width="110" height="${(110 * 1162 / 820).toFixed(2)}" preserveAspectRatio="xMidYMid slice"/>` : BASE}
      ${sel || o.img ? '' : cities.map((c) => `<text x="${c.x}" y="${c.y - 9}" text-anchor="middle" style="font:700 ${(12 * u).toFixed(3)}px Inter;letter-spacing:.08em;fill:#8a90b4;pointer-events:none">${esc(c.name.toUpperCase())}</text>`).join('')}
      ${stores.map(storeM).join('')}${route}${pins}</svg>
      <div class="bx-zc" data-stop="1"><button data-act="bxZoom" data-k="${K}" data-f="in" aria-label="Zoom in">${P.ic('plus')}</button><button data-act="bxZoom" data-k="${K}" data-f="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg></button></div>
      <div class="bx-zc b" data-stop="1"><button data-act="bxZoom" data-k="${K}" data-f="home" aria-label="Fit to view" title="Fit to view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg></button>${sel && on.some((x) => x.id === sel.id) ? `<button data-act="bxZoom" data-k="${K}" data-f="me" data-se="${sel.id}" aria-label="Centre on SE" title="Centre on ${esc(sel.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>` : ''}</div>
      <div class="bx-hov" aria-hidden="true"></div>${bar}</div>
      <div class="bx-leg">${legend}<span class="sp"></span><span class="bx-dev" title="A real basemap needs a map provider (e.g. Mapbox or Google Maps) to be configured. Positions are sample data, not GPS.">${P.ic('info')}${o.img ? 'Sample map · illustrative positions' : 'Development map · schematic, not real roads · sample positions'}</span></div>`;
  }
  P.C.bxT = (v) => { X.t = +v; };
  P.A.bxTNow = () => { X.t = null; };
  P.A.bxZoom = (d) => { X.vbs = X.vbs || {}; const k = d.k; if (P.onMapZoom) P.onMapZoom(k, d.f); const cur = (X.vbCur || {})[k]; const home = (X.home || {})[k]; if (!cur) return;
    if (d.f === 'home') { delete X.vbs[k]; return; }
    let [x, y, w, h] = cur;
    if (d.f === 'me') { const s = D.seById[d.se]; const nw = Math.min(w, 14), nh = nw * h / w; X.vbs[k] = [s.pos.x - nw / 2, s.pos.y - nh / 2, nw, nh]; return; }
    const f = d.f === 'in' ? 0.6 : 1 / 0.6; const cx = x + w / 2, cy = y + h / 2; const nw = Math.max(3, Math.min(160, w * f)), nh = nw * h / w;
    X.vbs[k] = [cx - nw / 2, cy - nh / 2, nw, nh]; if (home && Math.abs(nw - home[2]) < 0.01) delete X.vbs[k]; };
  // drag to pan · hover card (installed once, delegated)
  if (typeof document !== 'undefined' && !P._bxMapEv) {
    P._bxMapEv = 1; let drag = null;
    document.addEventListener('pointerdown', (ev) => { const svg = ev.target.closest && ev.target.closest('svg.bx-svg'); if (!svg || ev.button !== 0) return; const vb = svg.getAttribute('viewBox').split(' ').map(Number); drag = { svg, x: ev.clientX, y: ev.clientY, vb, moved: false, k: svg.dataset.mapk }; });
    document.addEventListener('pointermove', (ev) => {
      if (drag) { const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; const r = drag.svg.getBoundingClientRect(); const s = Math.max(drag.vb[2] / r.width, drag.vb[3] / r.height);
        const nv = [drag.vb[0] - dx * s, drag.vb[1] - dy * s, drag.vb[2], drag.vb[3]]; drag.svg.setAttribute('viewBox', nv.map((n) => n.toFixed(3)).join(' ')); drag.nv = nv; drag.svg.closest('.bx-mapw').classList.add('drag'); if (P.onMapPan) P.onMapPan(drag.k); return; }
      const g = ev.target.closest && ev.target.closest('[data-hv]'); const wrap = ev.target.closest && ev.target.closest('.bx-mapw'); if (!wrap) return; const card = wrap.querySelector('.bx-hov'); if (!card) return;
      if (!g) { card.classList.remove('on'); return; }
      const d = g.dataset; const r = wrap.getBoundingClientRect();
      card.innerHTML = `<div class="h"><img class="av" src="${P.avSrc(d.hn)}" alt=""><div><b>${esc(d.hn)}</b><span>${esc(d.hs)}</span></div></div><div class="r"><span>Status</span><span class="bx-pill ${d.hat}">${esc(d.ha)}</span></div>${d.hc ? `<div class="r"><span>Activity</span><b>${esc(d.hc)}</b></div>` : ''}<div class="r"><span>Today’s plan</span><b>${esc(d.hp)}</b></div><div class="r"><span>Last location</span><b>${esc(d.hl)}</b></div><div class="f">Click to view route ›</div>`;
      const x = ev.clientX - r.left, y = ev.clientY - r.top; card.style.left = Math.min(r.width - 250, Math.max(8, x - 120)) + 'px'; card.style.top = (y > 230 ? y - 214 : y + 18) + 'px'; card.classList.add('on');
    });
    document.addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null; if (d.moved) { X.vbs = X.vbs || {}; X.vbs[d.k] = d.nv; P._bxNoClick = Date.now(); setTimeout(() => { const w = d.svg.closest('.bx-mapw'); if (w) w.classList.remove('drag'); }, 0); } });
    document.addEventListener('click', (ev) => { if (P._bxNoClick && Date.now() - P._bxNoClick < 250 && ev.target.closest && ev.target.closest('svg.bx-svg')) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  }

  /* ================= Dark store coverage ================= */
  function covData(ses) {
    const ids = new Set(ses.map((s) => s.id)); const stores = new Set(ses.map((s) => s.store));
    const ms = D.mechanics.filter((m) => (m.se && ids.has(m.se)) || (!m.se && stores.has(m.store)));
    const inPlan = new Map(); ses.forEach((s) => { const b = plan(s.id); b.visits.forEach((v) => inPlan.set(v.mech, { s, v })); (b.xcalls || []).forEach((c) => { if (!inPlan.has(c.mech)) inPlan.set(c.mech, { s, call: 1 }); }); });
    // 18 Nov audit: plans roll 14 days, so a due customer is covered if it sits on any of the SE's working days in the horizon (k = 1…13)
    const onK = Array.from({ length: 14 }, (_, k) => (k ? new Set(ses.filter((s) => !fut(s, k).unav).map((s) => s.id)) : null));
    const firstK = (m) => { if (!m.se) return 0; for (let k = 1; k < 14; k++) if (onK[k].has(m.se) && inDay(m, k)) return k; return 0; };
    // coverage: Visited / Visit today / Call today / Tomorrow · "pnv" = planned today but not visited (overdue or skipped) · null = not in any plan
    const rows = ms.map((m) => { const dr = dueReason(m); if (!dr) return null; const p = inPlan.get(m.id); const fk = p ? 0 : firstK(m); const tom = fk > 0;
      const cov = p ? (p.call ? 'Call today' : p.v.status === 'done' || p.v.status === 'inprogress' ? 'Visited today' : isOD(p.v) || p.v.status === 'skipped' ? 'pnv' : 'Visit today') : tom ? (fk === 1 ? 'Tomorrow' : 'Later in plan') : null;
      return { id: m.id, m, why: dr[0], kind: dr[1], prio: dr[2], s: m.se ? D.seById[m.se] : null, ps: p ? p.s : null, v: p ? p.v : null, cov, fk }; }).filter(Boolean);
    return { ms, rows };
  }
  const isUncov = (r) => !r.cov || r.cov === 'pnv';
  // coverage status of one due customer, its evidence and the SE responsible · the CM can ask that SE to visit (a nudge), never change the plan
  function covWhy(r) {
    const m = r.m; const fu = m.followUp; const lod = m.lastOrderDays;
    const why = r.kind === 'followup' ? `Follow-up ${String(fu.due).toLowerCase()}${fu.note ? ` (“${fu.note}”)` : ''}`
      : r.kind === 'repeat' ? `Reorder cycle reached${lod != null ? ` · last order ${lod} d ago` : ''}`
      : r.kind === 'first_order' ? `Registered ${m.regDaysAgo} d ago, no first order yet`
      : `Inactive${lod != null ? ` ${lod} d` : ''} · win-back candidate`;
    const ev = [why]; if (m.lastVisitDays != null) ev.push(m.lastVisitDays >= 7 ? `not visited in ${m.lastVisitDays} d` : m.lastVisitDays === 0 ? 'visited today' : `visited ${m.lastVisitDays} d ago`);
    const w = why.charAt(0).toLowerCase() + why.slice(1);
    if (r.cov === 'pnv') { const se = r.ps || r.s; return { kind: 'pnv', head: 'Planned, not visited yet', ev: [`in ${fst(se)}’s plan at ${r.v.time}${r.v.status === 'skipped' ? ' · skipped' : ''}`].concat(ev), se: isUnav(se) ? null : se, txt: `Hi ${fst(se)}, ${m.name} is in today’s plan (${r.v.time}) and not visited yet: ${w}. Please cover it today.` }; }
    if (r.cov) return { kind: 'ok', head: r.cov === 'Tomorrow' ? 'Covered tomorrow' : r.fk ? `Covered · ${dayName(r.fk)}` : `Covered · ${r.cov.toLowerCase()}`, ev: [r.fk ? `in ${r.s ? fst(r.s) + '’s' : 'the'} plan ${r.fk === 1 ? 'tomorrow' : 'on ' + dayName(r.fk)}` : `In ${r.ps ? fst(r.ps) + '’s' : 'a'} plan today`] };
    if (!r.s) return { kind: 'pool', head: 'Not planned · no SE', ev: ev.concat('open pool, not mapped to an SE') };
    const se = r.s; const st = isUnav(se) ? UNAV[se.att.status] : se.att.status === 'nci' ? 'Not checked in' : null;
    return { kind: 'np', head: 'Not in any plan yet', ev: ev.concat(st ? `${fst(se)}: ${st.toLowerCase()}` : 'not in the rolling 14-day plan'), se: isUnav(se) ? null : se, txt: `Hi ${fst(se)}, please visit ${m.name} when you’re nearby: ${w}.` };
  }
  function bxCov(R, ses) {
    const { ms, rows } = covData(ses);
    const byA = P.groupBy(ms, (m) => m.store);
    const due = P.groupBy(rows, (r) => r.m.store);
    const vByA = {}; ses.forEach((s) => plan(s.id).visits.forEach((v) => { const m = D.mechById[v.mech]; const k = m.store; const o = (vByA[k] = vByA[k] || { p: 0, d: 0 }); o.p++; if (v.status === 'done') o.d++; }));
    const dss = Object.entries(byA).map(([k, xs]) => { const d = due[k] || []; const resp = P.uniq(xs.map((m) => m.se).filter(Boolean)).map((id) => D.seById[id]).filter(Boolean);
      return { id: k, store: k, name: P.storeName(k).replace(/ \(.*\)/, ''), spocs: resp.length, resp, pv: (vByA[k] || {}).p || 0, cv: (vByA[k] || {}).d || 0, due: d.length, sch: d.filter((r) => r.cov).length /* 18 Nov audit: planned-not-visited is still in plans */, unc: d.filter(isUncov).length, np: d.filter((r) => !r.cov).length, pnv: d.filter((r) => r.cov === 'pnv').length, uncH: d.filter((r) => isUncov(r) && r.prio === 'High').length }; }).filter((a) => a.due || a.pv);
    // coverage gaps · only customers with an actual due visit, follow-up or priority requirement; simple copy, detail on drill-down
    const np = rows.filter((r) => !r.cov); const npH = np.filter((r) => r.prio === 'High'); const fuO = np.filter((r) => r.why === 'Follow-up overdue'); const pnv = rows.filter((r) => r.cov === 'pnv'); const pool = np.filter((r) => !r.s);
    const worst = dss.slice().sort((a, b) => b.unc - a.unc || b.uncH - a.uncH)[0]; const uH = rows.filter((r) => isUncov(r) && r.prio === 'High'); // 18 Nov audit: same ranking and counts as the AI line
    const G = [];
    if (uH.length) G.push({ t: 'Priority uncovered', d: `${P.num(uH.length)} high-priority customer${uH.length === 1 ? '' : 's'} uncovered`, a: ['View customers', 'data-act="bxCovQf" data-v="high"'] });
    if (worst && worst.unc) G.push({ t: 'Biggest dark-store gap', d: `${worst.name} · ${worst.unc} customer${worst.unc === 1 ? '' : 's'} uncovered`, a: ['View dark store', `data-act="bxCovA" data-v="${esc(worst.id)}"`] });
    if (fuO.length) G.push({ t: 'Missed commitments', d: `${P.num(fuO.length)} follow-up${fuO.length === 1 ? '' : 's'} missing from plans`, a: ['View follow-ups', 'data-act="bxCovQf" data-v="fu"'] });
    if (G.length < 3 && pnv.length) G.push({ t: 'Not visited yet', d: `${P.num(pnv.length)} due customer${pnv.length === 1 ? '' : 's'} planned today, not visited yet`, a: ['View customers', 'data-act="bxCovQf" data-v="pnv"'] });
    if (G.length < 3 && pool.length) G.push({ t: 'No SE', d: `${P.num(pool.length)} due customer${pool.length === 1 ? ' has' : 's have'} no SE`, a: ['View customers', 'data-act="bxCovQf" data-v="pool"'] });
    const gaps = `<section class="card tm5-c ts7-rec bx-gaps"><div class="tm5-ch"><div><h3>Coverage Gaps</h3></div></div>${G.length ? `<div class="bx-gr3">${G.slice(0, 3).map((x) => `<div class="ts7-ra"><div class="h"><b>${esc(x.t)}</b></div><p>${esc(x.d)}</p><button class="btn xs" ${x.a[1]}>${esc(x.a[0])}${sm('right', 12)}</button></div>`).join('')}</div>` : `<div class="note">${sm('check', 13)} No coverage gaps · every due customer is in the rolling 14-day plan.</div>`}</section>`;
    const respH = (a) => (a.resp.length ? `<b class="num">${a.resp.length}</b> SEs<div class="muted small bx-ell" title="${esc(a.resp.map((s) => s.name).join(', '))}">${esc(a.resp.slice(0, 2).map((s) => s.name).join(', '))}${a.resp.length > 2 ? ` +${a.resp.length - 2}` : ''}</div>` : '<span class="faint">0</span>');
    const atbl = P.table({ id: 'bx-dstores', rows: dss, noCols: true, select: false, rowAct: { act: 'bxCovA', args: (a) => ({ v: a.id }) }, search: (a) => a.name + ' ' + P.storeName(a.store) + ' ' + a.resp.map((s) => s.name).join(' '), ph: 'Search dark store or SE', noun: 'dark stores', sort: { k: 'unc', d: -1 }, pageSize: 10, export: false,
      cols: [{ k: 'ds', l: 'Dark store', v: (a) => a.name, r: (a) => `<b>${esc(a.name)}</b>${X.covA === a.id ? ' ' + P.badge('Selected', 'info', true) : ''}` }, { k: 'sp', l: 'Responsible SEs', v: (a) => a.spocs, r: respH }, { k: 'pv', l: 'Visits planned', num: 1, v: (a) => a.pv, r: (x) => P.num(+(((a) => a.pv)(x)) || 0) }, { k: 'cv', l: 'Completed', num: 1, v: (a) => a.cv, r: (x) => P.num(+(((a) => a.cv)(x)) || 0) },
        { k: 'due', l: 'Priority customers due', num: 1, v: (a) => a.due, r: (x) => P.num(+(((a) => a.due)(x)) || 0) }, { k: 'sch', l: 'In current plans', num: 1, v: (a) => a.sch, r: (x) => P.num(+(((a) => a.sch)(x)) || 0) }, { k: 'unc', l: 'Uncovered', num: 1, v: (a) => a.unc * 100 + a.uncH, r: (a) => (a.unc ? `<b class="neg">${a.unc}</b><div class="muted small">${[a.np ? `${a.np} not planned` : '', a.pnv ? `${a.pnv} not visited` : ''].filter(Boolean).join(' · ')}</div>` : '<span class="faint">0</span>') }] });
    const QF = [['unc', 'Uncovered', isUncov], ['high', 'High priority, uncovered', (r) => isUncov(r) && r.prio === 'High'], ['np', 'Not planned', (r) => !r.cov], ['pnv', 'Planned, not visited', (r) => r.cov === 'pnv'], ['fu', 'Follow-ups missing from plans', (r) => !r.cov && r.why === 'Follow-up overdue'], ['pool', 'No SE', (r) => !r.s && !r.cov], ['all', 'All due', () => true]];
    const qf = QF.find((x) => x[0] === X.covQf) || QF[0]; const aSel = X.covA && dss.find((a) => a.id === X.covA);
    const orows = rows.filter(qf[2]).filter((r) => !aSel || r.m.store === aSel.id);
    // selected dark store → the SEs responsible for its uncovered customers (each opens their profile)
    const aSes = aSel ? Object.entries(P.groupBy(rows.filter((r) => isUncov(r) && (r.ps || r.s) && r.m.store === aSel.id), (r) => (r.ps || r.s).id)).sort((a, b) => b[1].length - a[1].length) : [];
    const otbl = P.table({ id: 'bx-opps', rows: orows, noCols: true, select: false, search: (r) => r.m.name + ' ' + P.storeName(r.m.store) + ' ' + (r.s ? r.s.name : ''), ph: 'Search customer, dark store or SE', noun: 'customers', sort: { k: 'pr', d: 1 }, pageSize: 15, export: false, empty: { t: 'No customers here', s: 'Nothing due matches this filter.' },
      cols: [{ k: 'c', l: 'Customer', v: (r) => r.m.name, r: (r) => `<a href="${P.L.mech(r.m.id)}"><b>${esc(r.m.name)}</b></a><div class="muted small">${esc(P.storeName(r.m.store).replace(/ \(.*\)/, ''))}</div>` },
        { k: 'o', l: 'Why due', v: (r) => r.why, r: (r) => `${esc(r.why)}${r.m.oppValue ? `<div class="muted small">~${P.inr(r.m.oppValue)} est.</div>` : ''}` }, { k: 'pr', l: 'Priority', v: (r) => (r.prio === 'High' ? 0 : 1), r: (r) => P.badge(r.prio, r.prio === 'High' ? 'crit' : 'warn', true) },
        { k: 's', l: 'Responsible SE', v: (r) => ((r.ps || r.s) ? (r.ps || r.s).name : 'zz'), r: (r) => { const se = r.ps || r.s; return se ? `<a href="${P.L.se(se.id)}">${esc(se.name)}</a><div class="muted small">${isUnav(se) ? UNAV[se.att.status] : se.att.status === 'nci' ? 'Not checked in' : `${ex(se).remain} visits left`}</div>` : '<span class="warn-t">No SE</span>'; } },
        { k: 'ai', l: 'Coverage', v: (r) => ({ pnv: 0, np: 1, pool: 2, ok: 3 })[covWhy(r).kind], r: (r) => { const w = covWhy(r); return `<div class="bx-why ${w.kind === 'ok' ? 'ok' : w.kind === 'pnv' ? 'pnv' : 'assign'}"><b>${w.kind === 'ok' ? P.ic('check') : sm('alert', 13)}${esc(w.head)}</b><span>${w.ev.map(esc).join(' · ')}</span></div>`; } },
        { k: 'act', l: 'Action', nosort: 1, r: (r) => { const w = covWhy(r); if (w.kind === 'ok') return '<span class="faint">No action needed</span>'; if (!w.se) return `<span class="faint">${w.kind === 'pool' ? 'No SE to contact' : 'SE unavailable today'}</span>`;
          return `<span data-stop="1" class="row gap4" style="flex-wrap:nowrap"><button class="btn xs" data-act="modal" data-n="nudge" data-ses="${w.se.id}" data-text="${esc(w.txt.slice(0, 160))}" title="Pre-written WhatsApp nudge · you review it before sending">${sm('send', 12)}Ask ${esc(fst(w.se))} to visit</button><a class="btn xs ghost icon" href="#/beat?tab=map&se=${w.se.id}" title="View ${esc(w.se.name)} on the map" aria-label="View on map">${P.ic('pin')}</a></span>`; } }] });
    return `${gaps}<section class="card bx-tbl"><div class="bx-th"><div><h3>Dark-store coverage</h3></div></div>${atbl}</section>
      <section class="card bx-tbl bx-aiopp" id="bx-opps"><div class="bx-th"><div><h3>${sm('sparkle', 16)}Coverage Opportunities</h3><div class="sub">${aSel ? `${esc(aSel.name)} · <a href="#" data-act="bxCovA" data-v="">clear dark store</a> · ` : ''}Due customers and the SE responsible. Plans are AI-owned: you can ask the SE to visit, not change the plan.</div>${aSes.length ? `<div class="sub bx-covse">Responsible SEs: ${aSes.slice(0, 6).map(([id, xs]) => `<a href="${P.L.se(id)}">${esc(D.seById[id].name)}</a> · ${xs.length}`).join(', ')}${aSes.length > 6 ? ` +${aSes.length - 6} more` : ''}</div>` : ''}</div><span class="sp"></span><div class="bx-ctl">${P.ddF('bxcovqf', 'Show', QF.map(([k, l, fn]) => [k, l, rows.filter(fn).filter((r) => !aSel || r.m.store === aSel.id).length]), qf[0], 'bxCovQfC', { on: qf[0] !== 'unc' })}</div></div>${otbl}</section>`;
  }
  P.C.bxCovQfC = (v) => P.A.bxCovQf({ v });
  P.A.bxCovQf = (d) => { X.covQf = d.v; const t = P.S.t['bx-opps']; if (t) t.p = 0; setTimeout(() => { const el = document.getElementById('bx-opps'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };
  P.A.bxCovA = (d) => { X.covA = d.v || null; if (d.v) X.covQf = 'all'; const t = P.S.t['bx-opps']; if (t) t.p = 0; if (d.v) setTimeout(() => { const el = document.getElementById('bx-opps'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };

  P.bxMapSvg = bxMapSvg; P.bxEx = ex; P.bxVST = V_ST;
  P.css(`
  .r-team.bx{display:flex;flex-direction:column;gap:14px}
  .bx-hist{display:flex;align-items:center;gap:10px;background:#f4f7fd;border:1px solid #dfe6f3;border-radius:10px;padding:9px 14px;font-size:12.5px;color:#3a4256}.bx-hist svg{width:15px;height:15px;color:#163a7f;flex:none}.bx-hist span{flex:1}
  .bx .bx-kpis{align-items:stretch}.bx .bx-kpis .c5-kpi{display:flex;flex-direction:column;min-height:168px}.bx .bx-kpis .c5-kpi .cc-tb,.bx .bx-kpis .c5-kpi .cc-sb{margin-top:auto}.bx .bx-kpis .c5-pace{margin-top:10px;justify-content:space-between;gap:10px}.bx .bx-kpis .c5-hero{flex-wrap:nowrap}.bx .bx-kpis .bx-u{white-space:nowrap}
  .bx .bx-kpis .c5-kpi.crit .c5-hero>b{color:#c8423b}.bx .bx-u{font-size:12.5px;color:#6d7794;margin-left:8px;font-weight:500}.bx .bx-kpis .cc-sb{margin-top:10px}
  .bx-tabs{margin-top:2px}
  .bx-body{display:flex;flex-direction:column;gap:14px}
  .bx-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));border:1px solid #e8ebf1;border-radius:10px;background:#fff}
  .bx-sum>div{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-left:1px solid #eef0f4}.bx-sum>div:first-child{border-left:0}
  .bx-sum span{font-size:12px;color:#6d7794}.bx-sum b{font-size:18px;font-weight:600;color:#14224a}.bx-sum b i{font-style:normal;font-size:12px;font-weight:500;color:#6d7794}
  .bx-sum .pos b{color:#15803d}.bx-sum .info b{color:#163a7f}.bx-sum .crit b{color:#c8423b}.bx-sum .warn b{color:#b45309}
  .bx-tbl .bx-sum{margin:0 20px 12px}
  section.bx-gaps{padding:14px 20px!important}.bx-gaps .tm5-ch{margin-bottom:10px}
  section.bx-iss{padding:14px 20px!important}
  .bx-ih{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}.bx-ih h3{margin:0;font-size:15px;font-weight:600;color:#14224a;display:inline-flex;align-items:center;gap:7px}.bx-ih h3::before{content:'✦';color:#7c5ce8;font-size:12px}.bx-ih .muted{font-size:12.5px}
  .bx-il{display:flex;flex-direction:column;gap:6px}
  .bx-va{border:0;background:none;cursor:pointer;font:inherit;font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#163a7f;display:inline-flex;align-items:center;gap:6px;padding:0}.bx-va:hover{text-decoration:underline}
  .bx-ih .sp{flex:1}
  .bx-ig{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.bx-igl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .bx-ic2{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:10px;background:linear-gradient(135deg,#f6f2ff 0%,#fbf7fb 55%,#fff8ea 100%);border:1px solid #e4dcfa;min-height:132px;box-sizing:border-box}
  .bx-ic2 .w{display:flex;flex-direction:column;min-width:0}.bx-ic2 .w a{color:#14224a;text-decoration:none}.bx-ic2 .w a:hover{text-decoration:underline}.bx-ic2 .w b{font-size:13.5px;font-weight:600}.bx-ic2 .w span{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bx-ic2 p{margin:0;flex:1;font-size:12.5px;line-height:1.45;color:#3a4256}.bx-ic2 .btn{align-self:flex-start;color:#163a7f;border-color:#c9d6f2;background:#fff}
  .bx-i{display:grid;grid-template-columns:minmax(160px,220px) minmax(0,1fr) 150px;gap:16px;align-items:center;min-height:52px;box-sizing:border-box;padding:7px 12px 7px 14px;border-radius:8px;background:linear-gradient(100deg,#f6f2ff 0%,#fbf7fb 60%,#fff8ea 100%);border:1px solid #e4dcfa;border-left:2px solid #dc2626}
  .bx-i.warn{border-left-color:#a35a00}
  .bx-i .w{display:flex;flex-direction:column;min-width:0}.bx-i .w a{color:#14224a;text-decoration:none}.bx-i .w a:hover{text-decoration:underline}.bx-i .w b{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.bx-i .w span{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bx-i .m{font-size:12.5px;line-height:1.4;color:#4b5468;min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.bx-i .m b{font-weight:600;color:#14224a}
  .bx-i .btn{justify-self:end;white-space:nowrap;color:#163a7f;border-color:#c9d6f2;background:#fff}
  .bx-more{margin-top:8px;font-size:12.5px}
  .bx-th{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:16px 20px 12px}.bx-th h3{margin:0;font-size:16px;font-weight:600;color:#14224a}.bx-th .sub{font-size:12.5px;color:#6d7794;margin-top:2px}.bx-th .sp{flex:1}
  section.card.bx-tbl{padding:0!important;overflow:visible}.bx-tbl .tbl-wrap{border:0;border-top:1px solid #eef0f4;border-radius:0 0 12px 12px}
  .bx-qf{display:flex;gap:6px;flex-wrap:wrap;padding:0 20px 12px}
  .bx-qf button{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #e8ebf1;border-radius:99px;background:#fff;font:inherit;font-size:12.5px;color:#3a4256;cursor:pointer}
  .bx-qf button b{font-size:11px;font-weight:600;color:#5b6475;background:#eef1f6;border-radius:99px;padding:1px 6px}.bx-qf button:hover{background:#f6f8fc}
  .bx-qf button.on{background:#eef3fd;border-color:#bfd0f3;color:#163a7f;font-weight:600}.bx-qf button.on b{background:#163a7f;color:#fff}
  .bx-fpop{min-width:250px;max-height:420px;overflow:auto;right:0;left:auto}.bx-fx{padding:6px 8px;border-top:1px solid #eef0f4}
  .bx-tbl table.t th,.bx-tbl table.t td{padding-left:10px!important;padding-right:10px!important}.bx-tbl table.t th{white-space:normal!important;line-height:1.25;vertical-align:bottom}.bx-tbl table.t td:first-child,.bx-tbl table.t th:first-child{padding-left:20px!important}
  .bx-ell{max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bx-mw{position:relative;display:inline-block}
  .bx-fullp{display:flex;flex-direction:column;overflow:hidden}.bx-fullp .tbl-wrap{flex:1;overflow:auto}
  .bx-unc{display:flex;align-items:center;gap:10px;margin:0 20px 12px;padding:8px 12px;background:#fff8ec;border:1px solid #f6dfb5;border-radius:8px;font-size:12.5px;color:#5b4a1a}.bx-unc span{flex:1}
  .bx-dc{display:inline-flex;flex-direction:column;min-width:86px;max-width:110px;padding:4px 8px;border-radius:6px;background:#f4f7fc;border:1px solid #e3e9f4}.bx-dc b{font-size:12px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bx-dc i{font-style:normal;font-size:11px;color:#6d7794}
  .bx-dc.off{background:#f6f7f9;border-color:#eceef2;color:#8a93a6;font-size:12px;align-items:flex-start}.bx-dc.crit{background:#fdf2f2;border-color:#f3cfcf}
  .r-team.bx .bx-ph{padding:16px 20px!important;display:flex;flex-direction:column;gap:12px}
  .bx-pt{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.bx-pid{flex:1;min-width:240px}.bx-pid .nm{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.bx-pid h2{margin:0;font-size:19px;font-weight:600;color:#14224a}
  .bx-pid .meta{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:#6d7794;margin-top:4px;align-items:center}.bx-pa{display:flex;gap:8px;flex-wrap:wrap}
  .bx-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.bx-wk>div{display:flex;flex-direction:column;gap:1px;padding:7px 10px;border:1px solid #e8ebf1;border-radius:8px;min-width:0}
  .bx-wk span{font-size:11px;color:#6d7794}.bx-wk b{font-size:12.5px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bx-wk i{font-style:normal;font-size:11px;color:#6d7794}
  .bx-wk .on{background:#eef3fd;border-color:#bfd0f3}.bx-wk .off{background:#f6f7f9}.bx-wk .off b{color:#8a93a6}.bx-wk .crit{background:#fdf2f2;border-color:#f3cfcf}
  .bx-chg{display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:10px;background:#fff8ec;border:1px solid #f6dfb5;font-size:12.5px;color:#5b4a1a}
  .bx-mg{display:grid;grid-template-columns:minmax(280px,3fr) minmax(0,7fr);gap:14px;align-items:stretch}
  section.bx-mlst{padding:12px!important;display:flex;flex-direction:column;gap:10px;max-height:680px;min-height:0}.bx-mq,.bx-mq input{width:100%}
  .bx-mfs{display:flex;flex-wrap:wrap;gap:4px}.bx-mfs button{height:26px;padding:0 8px;border:1px solid #e8ebf1;border-radius:99px;background:#fff;font:inherit;font-size:12px;color:#3a4256;cursor:pointer}.bx-mfs button b{font-weight:600;color:#6d7794;font-size:11px}.bx-mfs button.on{background:#eef3fd;border-color:#bfd0f3;color:#163a7f}
  .bx-mll{overflow:auto;flex:1;display:flex;flex-direction:column;margin:0 -4px}
  .bx-mlh{display:flex;align-items:center;gap:8px;padding:2px 4px}.bx-mlh b{font-size:15px;color:#14224a;font-weight:600}.bx-mlh span{font-size:12px;color:#6d7794;background:#eef1f6;border-radius:99px;padding:1px 8px}
  .bx-emp{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid #eceef3;background:#fff;font:inherit;padding:10px 10px;border-radius:12px;cursor:pointer;margin-bottom:6px}.bx-emp:hover{border-color:#d6d3f5;background:#faf9ff}
  .bx-emp .av{flex:none}.bx-emp .m{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.bx-emp .m b{font-size:13.5px;font-weight:600;color:#14224a;display:flex;align-items:center;gap:6px}.bx-emp .m>span{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bx-emp .r{display:flex;flex-direction:column;align-items:flex-end;gap:3px}.bx-emp .r i{font-style:normal;font-size:11px;color:#6d7794}.bx-emp>svg{color:#8a93a6;flex:none}
  .bx-it{gap:10px!important}.bx-ith .linkbtn{display:inline-flex;align-items:center;gap:4px;font-size:12.5px}
  .bx-itp{display:flex;align-items:center;gap:10px}.bx-itp>div{display:flex;flex-direction:column;gap:3px}.bx-itp b{font-size:16px;color:#14224a;font-weight:600}.bx-itp span{font-size:12px;color:#6d7794;display:flex;align-items:center;gap:6px}
  .bx-ita{display:flex;gap:6px;flex-wrap:wrap}
  .bx-alert{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:#fdf0f0;border:1px solid #f6d6d6;color:#b42318}.bx-alert b{display:block;font-size:13px;font-weight:600}.bx-alert span{font-size:12.5px;color:#3a4256}.bx-alert.mute{background:#f4f6fa;border-color:#e6e9f0;color:#5b6475}
  .bx-itl{display:flex;flex-direction:column;gap:8px;overflow:auto;flex:1;padding-right:2px}
  .bx-ic{display:flex;gap:10px;padding:10px 12px;border-radius:12px;background:#f7f8fb;border:1px solid transparent;cursor:pointer}.bx-ic:hover{border-color:#dcdaf5}.bx-ic.next,.bx-ic.on{background:#f6f8fc;border-color:#c9c5f3}
  .bx-ic .ck{flex:none;width:24px;height:24px;border-radius:50%;border:1.5px solid #c3c8d6;display:grid;place-items:center;color:#17895c;margin-top:1px}.bx-ic.pos .ck{border-color:#7fcfa5;background:#e9f7ef}.bx-ic .ck i{font-style:normal;font-size:11px;font-weight:700;color:#5b6475}.bx-ic.next .ck{border-color:#9db7ec;background:#eef3fd}.bx-ic.next .ck i{color:#3d63b8}
  .bx-ic .b{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.bx-ic .tt{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.bx-ic .tt b{font-size:14px;color:#14224a;font-weight:600;margin-right:2px}
  .bx-ic .ty{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#14224a}.bx-ic .cu{font-size:12.5px;color:#3a4256}.bx-ic .ar{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bx-ic .ac{display:flex;gap:6px;margin-top:6px}
  .bx-ml{display:flex;flex-direction:column;gap:2px;text-align:left;border:0;background:none;font:inherit;padding:8px 8px;border-radius:8px;cursor:pointer;border-bottom:1px solid #f1f3f7}.bx-ml:hover{background:#f6f8fc}.bx-ml.on{background:#eef3fd}
  .bx-ml .t{display:flex;align-items:center;gap:6px}.bx-ml .t b{font-size:13px;font-weight:600;color:#14224a}.bx-ml .t .sp{flex:1}.bx-ml .s{font-size:11.5px;color:#6d7794}.bx-dot{width:7px;height:7px;border-radius:50%;background:#dc2626;display:inline-block}
  section.bx-mapc{position:relative;padding:0!important;overflow:hidden;display:flex;flex-direction:column}
  .bx-mapw{position:relative;height:620px;background:#eceef6;overflow:hidden;touch-action:none}.bx-mapw.drag{cursor:grabbing}.bx-svg{width:100%;height:100%;display:block;cursor:grab}.bx-mapw .bx-blk{opacity:.28}.bx-mapw.zm .bx-blk{opacity:1}
  .bx-zc{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;background:#fff;border-radius:10px;box-shadow:0 2px 10px rgba(20,34,74,.12);overflow:hidden}.bx-zc.b{top:auto;bottom:12px}.bx-mapw:has(.bx-mbar) .bx-zc.b{bottom:112px}
  .bx-zc button{width:36px;height:36px;display:grid;place-items:center;border:0;background:#fff;color:#163a7f;cursor:pointer}.bx-zc button+button{border-top:1px solid #eef0f4}.bx-zc button:hover{background:#f6f8fc}.bx-zc svg{width:17px;height:17px}
  .bx-halo{animation:bxHalo 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes bxHalo{0%,100%{opacity:.12}50%{opacity:.28}}
  .bx-hov{position:absolute;width:240px;background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(20,34,74,.18);padding:12px 14px;display:none;pointer-events:none;z-index:5;font-size:12.5px}.bx-hov.on{display:block}
  .bx-hov .h{display:flex;gap:10px;align-items:center;padding-bottom:9px;margin-bottom:6px;border-bottom:1px solid #eef0f4}.bx-hov .av{width:34px;height:34px;border-radius:50%;border:2px solid #1d4590;display:grid;place-items:center;font-weight:700;font-size:11px;color:#163a7f;background:#eef0fb}.bx-hov .h div{display:flex;flex-direction:column}.bx-hov .h b{font-size:14px;color:#14224a;font-weight:600}.bx-hov .h span{color:#6d7794;font-size:12px}
  .bx-hov .r{display:flex;justify-content:space-between;align-items:center;padding:3px 0;color:#6d7794}.bx-hov .r b{color:#14224a;font-weight:500}.bx-hov .f{margin-top:6px;text-align:center;color:#1d4590;font-weight:600}
  .bx-pill{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:6px;font-size:11.5px;font-weight:500;background:#f1f2f6;color:#5b6475;white-space:nowrap}.bx-pill.pos{background:#e7f6ee;color:#17895c}.bx-pill.warn{background:#fff4e5;color:#c26a12}.bx-pill.crit{background:#fdecec;color:#c8423b}.bx-pill.info{background:#e9f0fd;color:#2c5cc5}.bx-pill.next{background:#eef3fd;color:#3d63b8}.bx-pill.crit-o{background:#fff;color:#c8423b;border:1px solid #f3cfcf}
  .bx-mbar{position:absolute;left:14px;right:60px;bottom:14px;display:flex;align-items:center;gap:18px;background:#fff;border-radius:14px;box-shadow:0 6px 24px rgba(20,34,74,.12);padding:10px 18px;flex-wrap:wrap}
  .bx-mbar .k{display:flex;flex-direction:column;padding-right:18px;border-right:1px solid #eef0f4}.bx-mbar .k span{font-size:11.5px;color:#6d7794}.bx-mbar .k b{font-size:18px;font-weight:600;color:#14224a}
  .bx-mbar .tl{flex:1;min-width:220px;display:flex;align-items:center;gap:10px;font-size:12px;color:#5b6475}
  .bx-mbar .tr{position:relative;flex:1;height:6px;border-radius:99px;background:#e7e6f8;margin-top:6px}.bx-mbar .tr .fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:#163a7f}
  .bx-mbar .tr i{position:absolute;top:-2px;width:3px;height:10px;border-radius:2px;background:#9db7ec;transform:translateX(-50%)}
  .bx-mbar .tr .now{position:absolute;top:50%;width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #163a7f;transform:translate(-50%,-50%);pointer-events:none}.bx-mbar .tr .now em{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);background:#163a7f;color:#fff;font-style:normal;font-size:11px;font-weight:600;padding:2px 7px;border-radius:5px;white-space:nowrap}
  .bx-mbar .tr input{position:absolute;inset:-8px 0;width:100%;opacity:0;cursor:pointer;margin:0}
  .bx-mbar .at{width:100%;font-size:11.5px;color:#6d7794;margin-top:-4px}
  .bx-dev{display:inline-flex;align-items:center;gap:5px;color:#8a5a12;background:#fff6e5;border:1px solid #f6dfb5;border-radius:6px;padding:1px 8px}.bx-dev svg{width:12px;height:12px}
  .bx-leg{display:flex;flex-wrap:wrap;gap:4px 12px;padding:8px 14px;background:#fff;font-size:11.5px;color:#6d7794;border-top:1px solid #eef0f4}.bx-leg span{display:inline-flex;align-items:center;gap:5px}.bx-leg .sp{flex:1}
  .bx-leg .d{width:9px;height:9px;border-radius:50%;display:inline-block}.bx-leg .d.hol{background:#fff;border:1.5px solid #a35a00}.bx-leg .pl{width:16px;border-top:2px dashed #7d8aa6;display:inline-block}.bx-leg .ac{width:16px;border-top:2px solid #163a7f;display:inline-block}.bx-leg .dia{width:8px;height:8px;background:#3d63b8;transform:rotate(45deg);display:inline-block}
  .bx-mp{position:absolute;top:12px;left:12px;width:300px;max-width:calc(100% - 24px);background:#fff;border:1px solid #e3e7ef;border-radius:12px;box-shadow:0 6px 24px rgba(20,34,74,.12);padding:12px 14px;display:flex;flex-direction:column;gap:10px;font-size:12.5px}
  .bx-mp.z{gap:2px;color:#6d7794}.bx-mp.z b{color:#14224a}
  .bx-mp .h{display:flex;align-items:center;gap:10px}.bx-mp .h>div{flex:1;display:flex;flex-direction:column;gap:2px}.bx-mp .h b{font-size:14px;color:#14224a}.bx-mp .h span{color:#6d7794;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .bx-mp .k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.bx-mp .k>div{display:flex;flex-direction:column}.bx-mp .k span{font-size:11px;color:#6d7794}.bx-mp .k b{font-size:14px;font-weight:600;color:#14224a}.bx-mp .k i{font-style:normal;font-size:11px;display:block}
  .bx-mp .st{display:flex;flex-direction:column;gap:3px;padding:8px 10px;background:#f6f8fc;border-radius:8px}.bx-mp .st span{color:#5b6478}.bx-mp .a{display:flex;gap:6px;flex-wrap:wrap}
  .bx-mnote{margin:0}
  .bx-gr{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.bx-gr .ts7-ra{height:100%;box-sizing:border-box}.bx-gr .ts7-ra p{flex:1}
  .bx-rl{display:flex;flex-direction:column;gap:4px;max-height:240px;overflow:auto;border:1px solid #e8ebf1;border-radius:8px;padding:6px}
  .bx-rv{display:flex;gap:10px;align-items:flex-start;padding:6px 8px;border-radius:6px;cursor:pointer}.bx-rv:hover{background:#f6f8fc}.bx-rv span{display:flex;flex-direction:column;gap:2px;font-size:13px}.bx-rvt{font-style:normal;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.bx-rv i{font-style:normal;font-size:11.5px;color:#6d7794}
  .bx-imp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.bx-imp>div{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border:1px solid #e8ebf1;border-radius:8px}.bx-imp span{font-size:12px;color:#6d7794}.bx-imp b{font-size:16px;color:#14224a}.bx-imp i{font-style:normal;font-size:11px;color:#6d7794}
  .bx-jd{gap:10px}.bx-jd .sp2-j{grid-template-columns:minmax(0,1fr)}.bx-jd .sp2-jt{max-height:none}
  @media (max-width:1100px){.bx-ig{grid-template-columns:repeat(2,minmax(0,1fr))}.bx-sum{grid-template-columns:repeat(3,minmax(0,1fr))}.bx-sum>div:nth-child(4){border-left:0}.bx-sum>div:nth-child(n+4){border-top:1px solid #eef0f4}.bx-mg{grid-template-columns:minmax(0,1fr)}section.bx-mlst{max-height:360px}.bx-gr{grid-template-columns:repeat(2,minmax(0,1fr))}.bx-wk{grid-template-columns:repeat(4,minmax(0,1fr))}.bx-i{grid-template-columns:minmax(0,1fr) auto}.bx-i .m{grid-column:1/3;grid-row:2}}
  @media (max-width:640px){.bx-ig,.bx-igl{grid-template-columns:minmax(0,1fr)}.bx-sum{grid-template-columns:repeat(2,minmax(0,1fr))}.bx-gr{grid-template-columns:minmax(0,1fr)}.bx-wk{grid-template-columns:repeat(2,minmax(0,1fr))}.bx-svg{height:380px}.bx-mp{position:static;width:auto;max-width:none;box-shadow:none;border-width:1px 0 0;border-radius:0}.bx-imp{grid-template-columns:minmax(0,1fr)}}
  `);


  /* ===== Brief ef736472 · Beat Plans & Field Tracking final redesign ===== */
  P.css(`
  .r-beat .bx-tabs{margin-top:8px}
  .r-beat section.bx-aiopp{border:1px solid #e6dcfb!important;background:radial-gradient(60% 120% at 0% 0%,rgba(154,108,242,.16) 0%,rgba(154,108,242,.06) 50%,rgba(154,108,242,0) 85%),radial-gradient(60% 120% at 100% 100%,rgba(245,183,80,.16) 0%,rgba(245,183,80,0) 75%),#fff!important}
  .bx-aiopp .bx-th h3{display:flex;align-items:center;gap:8px}.bx-aiopp .bx-th h3 svg{color:#7c4ddb}.bx-aiopp .bx-th .sub{max-width:880px;line-height:1.5}.bx-aiopp .bx-th .sub b{color:#14224a;font-weight:600}
  .bx-aiopp .bx-qf button.on{border-color:#c9b6f5;background:#f3edff;color:#4b2aa8}.bx-aiopp .bx-qf button.on b{background:#6a46d6}
  .bx-why{display:flex;flex-direction:column;gap:3px;min-width:280px;max-width:380px;white-space:normal}.bx-why b{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#4b2aa8}.bx-why b svg{width:13px;height:13px;flex:none;color:#7c4ddb}.bx-why span{font-size:12px;line-height:1.45;color:#5b6478;white-space:normal}
  .bx-why.ok b{color:#15803d}.bx-why.ok b svg{color:#15803d}.bx-why.assign b{color:#b45309}.bx-why.assign b svg{color:#d08a1a}
  .bx-aiopp .btn.bx-aibtn{border-color:#c9b6f5;background:#fff;color:#4b2aa8}.bx-aiopp .btn.bx-aibtn:hover{background:#f3edff}
  .r-beat section.bx-iss{padding:16px 20px 18px!important;border:1px solid #e6dcfb!important;background:radial-gradient(70% 150% at 0% 0%,rgba(154,108,242,.16) 0%,rgba(154,108,242,.06) 50%,rgba(154,108,242,0) 85%),radial-gradient(70% 150% at 100% 100%,rgba(245,183,80,.18) 0%,rgba(245,183,80,0) 75%),#fff!important}
  .r-beat .bx-ih{display:flex;align-items:center;gap:8px;margin-bottom:12px}.r-beat .bx-ih h3{display:flex;align-items:center;gap:8px;margin:0;font-size:18px;font-weight:500;color:#14224a}.r-beat .bx-ih h3 svg{color:#7c4ddb}
  .r-beat .bx-va{border:0;background:none;color:#163a7f;font:inherit;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;text-transform:none;letter-spacing:0}
  .r-beat .bx-ig{grid-template-columns:repeat(3,minmax(0,1fr))!important}
  .r-beat .bx-ic2{background:rgba(255,255,255,.88)!important;border-color:#ece6fb!important;min-height:0!important}
  @media (max-width:900px){.r-beat .bx-ig{grid-template-columns:minmax(0,1fr)!important}}
  .r-beat .bx-gen{display:flex;align-items:center;gap:14px 18px;flex-wrap:wrap;padding:12px 16px;margin:0 0 14px;border:1.5px solid transparent;border-radius:8px;background:var(--ai-fill) padding-box,var(--ai-border) border-box}.r-beat .bx-gen>svg{color:var(--ai-violet,#7c4ddb);flex:none;margin-right:-6px}.r-beat .bx-gen .g{border-right-color:#e2d8f6!important}.r-beat .bx-gen .g b{color:#3f2fa8!important}
  .r-beat .bx-gen .g{display:flex;align-items:baseline;gap:8px;padding-right:18px;border-right:1px solid #e6e9f0}.r-beat .bx-gen .g b{font-size:22px;font-weight:600;color:#14224a}.r-beat .bx-gen .g span{font-size:13px;color:#6d7794}
  .r-beat .bx-gen .s{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:#4b5563}.r-beat .bx-gen .s span{display:inline-flex;align-items:center;gap:6px}.r-beat .bx-gen .s b{color:#14224a}
  .r-beat .bx-gen .s i{width:8px;height:8px;border-radius:50%;background:#c3cad8}.r-beat .bx-gen .s i.ip{background:#9db7ec}.r-beat .bx-gen .s i.dn{background:#5cb88e}.r-beat .bx-gen .s i.ns{background:#efa266}.r-beat .bx-gen .s i.f{background:#e3827a}.r-beat .bx-gen .s .crit{color:#b42318}.r-beat .bx-gen .s .warn{color:#b45309}
  .r-beat .bx-dl{display:flex;flex-direction:column;border:1px solid #eef0f4;border-radius:8px;overflow:hidden}
  .r-beat .bx-dr{border-top:1px solid #eef0f4}.r-beat .bx-dr:first-child{border-top:0}
  .r-beat .bx-dr .h{display:grid;grid-template-columns:150px 170px 110px minmax(0,1fr) 220px 16px;align-items:center;gap:12px;width:100%;padding:12px 16px;border:0;background:#fff;font:inherit;font-size:13px;color:#14224a;text-align:left;cursor:pointer}
  .r-beat .bx-dr .h:hover{background:#f7f9fd}.r-beat .bx-dr .h .a{color:#4b5563;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r-beat .bx-dr .h svg{width:14px;height:14px;color:#6d7794;transition:transform .15s}.r-beat .bx-dr.on .h svg{transform:rotate(180deg)}
  .r-beat .bx-dr .b{padding:0 0 8px;background:#fafbfd}
  .bp .bp-idt .meta.st{margin-top:6px}.bp .bp-ida{align-items:center}.bp .bp-ida .btn.icon{width:34px;height:34px;padding:0;justify-content:center}.bp .bp-ida .btn.icon svg{margin:0;width:16px;height:16px}
  .bp section.bp-ai,.bp section.bp-add{padding:16px 20px 18px!important;border:1px solid #e6dcfb!important;background:radial-gradient(70% 150% at 0% 0%,rgba(154,108,242,.16) 0%,rgba(154,108,242,.06) 50%,rgba(154,108,242,0) 85%),radial-gradient(70% 150% at 100% 100%,rgba(245,183,80,.18) 0%,rgba(245,183,80,0) 75%),#fff!important}
  .bp .bp-aih{display:flex;align-items:baseline;gap:10px;margin-bottom:12px;flex-wrap:wrap}.bp .bp-aih h3{display:flex;align-items:center;gap:8px;margin:0;font-size:18px;font-weight:500;color:#14224a}.bp .bp-aih h3 svg{color:#7c4ddb}
  .bp .bp-aig{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .bp .bp-aic{display:flex;flex-direction:column;gap:5px;padding:12px 14px;border:1px solid #ece6fb;border-radius:8px;background:rgba(255,255,255,.88)}.bp .bp-aic b{font-size:13.5px;font-weight:600;color:#14224a}.bp .bp-aic p{margin:0;flex:1;font-size:12.5px;line-height:1.45;color:#4b5563}.bp .bp-aic .btn{align-self:flex-start;margin-top:4px}
  .bp .bp-aie{display:flex;align-items:center;gap:8px;font-size:13px;color:#4b5563}.bp .bp-aie svg{color:#15803d}
  .bp section.bp-add .bp-adl{border:1px solid #ece6fb;border-radius:8px;background:rgba(255,255,255,.88);overflow:hidden}
  .bp .bp-edb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 20px;background:#fff8e6;border-bottom:1px solid #f6e3b0;position:sticky;top:var(--tm-top,0px);z-index:5}
  .bp .bp-edb .t{display:flex;align-items:center;gap:8px;font-size:13px;color:#5b4a1a}.bp .bp-edb .t svg{width:15px;height:15px}.bp .bp-edb .t span{color:#7a6a3a}
  .bp section.bp-list.ed{border-color:#f0d48a!important}
  .bp .bp-dv{display:flex;align-items:center;gap:6px;padding:8px 20px;background:#f7f8fb;border-bottom:1px solid #eef0f4;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6d7794}.bp .bp-dv.rm{color:#b45309}
  .bp .bp-none{padding:10px 20px;font-size:12.5px;color:#8a93a6;border-bottom:1px solid #f1f3f7}
  .bp .bp-st.lk{background:#fafbfc}.bp .bp-st.lk .m{opacity:.85}.bp .bp-st.gone{opacity:.6}.bp .bp-st.gone b{text-decoration:line-through}
  .bp .bp-st.hl{background:#f6f2ff;box-shadow:none}
  .bp .bp-sgx{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:#5b3fb0}.bp .bp-sgx svg{color:#7c4ddb}
  .bp .bp-st .r .lk{display:inline-flex;align-items:center;gap:4px}
  .bp .bp-ec{align-items:center}.bp .bp-ec .btn.icon{width:26px;height:26px;padding:0;justify-content:center}.bp .bp-ec .btn.icon svg{width:13px;height:13px;margin:0}.bp .bp-x{color:#c8423b}
  .bp .bp-prs{height:26px;border:1px solid #e3e7ef;border-radius:6px;font:inherit;font-size:12px;padding:0 4px;background:#fff;color:#14224a}.bp .bp-prs.High{color:#c8423b;border-color:#f3cfcf}
  .bp .bp-cf,.modal .bp-cf{display:flex;gap:8px;align-items:flex-start;padding:10px 14px;margin:10px 20px;border-radius:8px;background:#fdecea;border:1px solid #f6c9c4;color:#8a1c12;font-size:12.5px}.modal .bp-cf{margin:0 0 12px}
  .bp-rv{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font-size:13px}.bp-rv li span{margin-left:8px;color:#6d7794;font-size:12px}.bp-rv li.lk{color:#8a93a6}
  .bp-hl{margin:4px 0 0;padding-left:18px;font-size:12.5px;color:#4b5563}
  @media (max-width:900px){.bp .bp-aig{grid-template-columns:minmax(0,1fr)}}
  .r-beat .bx-gr3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.r-beat .bx-gr3 .ts7-ra{justify-content:space-between}.r-beat .bx-gr3 .ts7-ra .btn{align-self:flex-start;margin-top:4px}
  @media (max-width:900px){.r-beat .bx-gr3{grid-template-columns:minmax(0,1fr)}}
  .r-beat .bx-ctl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.r-beat .bx-ctl .bx-sq{width:220px}
  .r-beat .bx-vw{margin-left:4px}
  .r-beat .bx-th h3{font-size:18px!important;font-weight:500!important;color:#14224a!important;margin:0}
  /* map view: list 30% · map 70% */
  .app.r-beat section.card.bx-live{padding:16px 0 0!important;overflow:hidden}.r-beat .bx-live .bx-th{padding:0 20px 12px}
  .r-beat .bx-lg{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,7fr);border-top:1px solid #eef0f4;height:600px}
  .r-beat .bx-ll{overflow:auto;padding:10px;border-right:1px solid #eef0f4;display:flex;flex-direction:column;gap:6px}
  .r-beat .bx-li{display:flex;flex-direction:column;gap:3px;text-align:left;width:100%;padding:9px 11px;border:1px solid #eef0f4;border-radius:8px;background:#fff;font:inherit;cursor:pointer}
  .r-beat .bx-li:hover{background:#f7f9fd}
  .r-beat .bx-li .r1{display:flex;align-items:baseline;gap:8px}.r-beat .bx-li .r1>b{flex:1;min-width:0;font-size:13.5px;font-weight:600;color:#14224a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .r-beat .bx-li .vv{font-size:12px;color:#6d7794;white-space:nowrap}.r-beat .bx-li .vv b{color:#14224a}
  .r-beat .bx-li .r2{font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .r-beat .bx-li .r3{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}.r-beat .bx-li .lg{color:#6d7794}.r-beat .bx-li .lg.st{color:#b45309}
  .r-beat .bx-li .r4{display:flex;align-items:center;gap:5px;font-size:12px;color:#b42318;font-weight:500}
  .r-beat .bx-li.attn{background:linear-gradient(90deg,#fff3f2 0%,#fffafa 100%);border-color:#f6d4d0;box-shadow:none}
  .r-beat .bx-li.on{background:#eef3fd;border-color:#8fb0ec;box-shadow:none}
  .r-beat .bx-lmap{position:relative;min-width:0;background:#f3f5f9;isolation:isolate;z-index:0}
  .bx-lmh{position:absolute;inset:0}.bx-lmm{position:absolute;inset:0;background:#f5f7fb}
  .bx-lmz{position:absolute;right:12px;top:12px;z-index:900;display:flex;flex-direction:column;gap:6px}.bx-lmz .btn{background:#fff;width:32px;height:32px;padding:0;justify-content:center;font-size:16px}.bx-lmz .btn svg{width:15px;height:15px;margin:0}
  .bx-lmk{position:absolute;left:12px;bottom:30px;z-index:900;display:flex;flex-wrap:wrap;gap:4px 12px;max-width:calc(100% - 24px);background:rgba(255,255,255,.95);border:1px solid #e3e7ef;border-radius:8px;padding:6px 10px;font-size:11.5px;color:#5b6475}
  .bx-lmk span{display:inline-flex;align-items:center;gap:5px}.bx-lmk i{width:9px;height:9px;border-radius:50%;display:inline-block}.bx-lmk i.o{border:2px dashed #8a93a6;width:7px;height:7px;background:#fff}.bx-lmk i.a{background:#dc2626;width:7px;height:7px}
  .bx-lms{position:absolute;left:12px;bottom:8px;z-index:900;font-size:10.5px;color:#8a93a6}
  .bx-lml span{display:block;text-align:center;font:600 11px Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7d879c;text-shadow:0 0 3px #fff,0 0 3px #fff}
  .bx-lmst i{display:block;width:10px;height:10px;border-radius:2px;background:#14224a;border:1.5px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.25)}
  .bx-lcl span{display:grid;place-items:center;border-radius:50%;background:rgba(22,58,127,.88);color:#fff;font:700 12px Inter,system-ui,sans-serif;box-shadow:0 0 0 5px rgba(22,58,127,.15);position:relative;cursor:pointer}
  .bx-lcl em{position:absolute;top:-4px;right:-6px;min-width:16px;height:16px;border-radius:8px;background:#dc2626;color:#fff;font:700 10px Inter,system-ui,sans-serif;font-style:normal;display:grid;place-items:center;padding:0 3px;border:1.5px solid #fff}
  .bx-lpt{position:relative}.bx-lpt span{display:grid;place-items:center;width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:var(--c);border:2px solid #fff;box-shadow:0 1px 3px rgba(20,34,74,.35);cursor:pointer}
  .bx-lpt span.st{background:#fff;border:2.5px dashed var(--c)}
  .bx-lpt em{position:absolute;top:-3px;right:-3px;width:8px;height:8px;border-radius:50%;background:#dc2626;border:1.5px solid #fff}
  .bx-lpt.sel span{background:#163a7f;border:3px solid #fff;box-shadow:0 0 0 4px rgba(22,58,127,.25),0 2px 6px rgba(20,34,74,.4)}.bx-lpt.sel span b{color:#fff;font:700 10px Inter,system-ui,sans-serif}
  .bx-ltt{font:12px Inter,system-ui,sans-serif;color:#14224a;border-radius:8px;border:1px solid #e3e7ef;box-shadow:0 4px 14px rgba(20,34,74,.12)}
  .bx-lpop .leaflet-popup-content-wrapper{border-radius:10px;box-shadow:0 8px 28px rgba(20,34,74,.18);border:1px solid #e3e7ef}.bx-lpop .leaflet-popup-content{margin:12px 14px;font:13px Inter,system-ui,sans-serif;color:#14224a}
  .bx-lpp .h{display:flex;gap:10px;align-items:flex-start}.bx-lpp .h>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.bx-lpp .h b{font-size:14px}.bx-lpp .h span{font-size:12px;color:#6d7794}.bx-lpp .h .warn-t{color:#b45309}
  .bx-lpp .x{border:0;background:none;color:#8a93a6;cursor:pointer;padding:2px}.bx-lpp .x svg{width:14px;height:14px}
  .bx-lpp .k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0;padding:8px 0;border-top:1px solid #eef0f4;border-bottom:1px solid #eef0f4}.bx-lpp .k span{display:block;font-size:11px;color:#6d7794}.bx-lpp .k b{font-size:13px}.bx-lpp .k b.pos{color:#15803d}.bx-lpp .k b.neg{color:#b45309}
  .bx-lpp .a{display:flex;flex-wrap:wrap;gap:6px}.bx-lpp .a .btn{text-decoration:none}
  .bx-lmx{padding:40px}
  @media (max-width:900px){.r-beat .bx-lg{grid-template-columns:minmax(0,1fr);height:auto}.r-beat .bx-ll{max-height:320px;border-right:0}.r-beat .bx-lmap{height:460px}}
  `);

})();
