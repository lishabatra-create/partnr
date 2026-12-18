/* Settings (CM-facing) — final structure, 23 Nov 2026
   Two tabs: My Account (profile · coverage · preferences · security) and Rules & Alerts (every alert has an adjustable trigger and reaches the CM straight away; no on/off).
   Owns #/admin (mod-admin.js hands over unless an old admin tab is opened by direct link; that configuration stays intact but is no longer linked from Settings).
   Sources: D.manager, D.clusters / D.cities / D.stores, the versioned config registry P.CFG / P.setCfg (thresholds), the role-based policy P.PERM.
   Personal preferences save automatically to this browser (prototype: nothing is sent to a server). */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const M = D.manager;

  /* ---------- personal preferences (auto-saved, persist across sessions in this browser) ---------- */
  const KEY = 'pmd.prefs';
  const DEF = () => ({ period: 'mtd', remember: false, view: null, morning: { on: true, t: '08:00' }, weekly: true, monthly: true, alerts: {}, proactive: true, geo: null, contact: { phone: M.phone || '', email: '' }, lang: 'en', numFmt: 'short', week: 'mon', quiet: { on: true, from: '20:00', to: '08:00' }, sumAm: '08:15', sumPm: '19:00', deleg: null, log: [] });
  let PR = DEF();
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v) PR = Object.assign(DEF(), v, { morning: Object.assign(DEF().morning, v.morning || {}), contact: Object.assign(DEF().contact, v.contact || {}), alerts: v.alerts || {} }); } catch (e) { /* storage blocked: defaults only */ }
  const logIt = (t, d) => { PR.log = (PR.log || []); PR.log.unshift({ at: Date.now(), type: 'setting', t, d: d || '' }); PR.log = PR.log.slice(0, 200); };
  P.actLog = (type, t, d) => { PR.log = (PR.log || []); PR.log.unshift({ at: Date.now(), type, t, d: d || '' }); PR.log = PR.log.slice(0, 200); try { localStorage.setItem(KEY, JSON.stringify(PR)); } catch (e) { /* ignore */ } };
  const save = (msg) => { if (msg && msg !== false) logIt(msg); try { localStorage.setItem(KEY, JSON.stringify(PR)); } catch (e) { /* ignore */ } if (msg !== false) P.toast(msg || 'Saved', { icon: 'check' }); };
  P.prefs = () => PR;

  // default reporting period: applies when a session starts (pages with a fixed period ignore it)
  let fresh = true; try { fresh = !sessionStorage.getItem('pmd.f'); } catch (e) { /* ignore */ }
  if (fresh && PR.period && P.PERIODS[PR.period]) P.S.f.period = PR.period;
  // remember last filters: cluster / city / dark store carry across pages and sessions (values are always within the CM's coverage)
  const GEO = ['cluster', 'city', 'store'];
  if (P.loadPageF && !P._stWrap) { P._stWrap = 1; const orig = P.loadPageF; P.loadPageF = (name) => { const keep = PR.remember ? GEO.map((k) => [k, (P.S.f[k] || []).slice()]) : null; orig(name); if (keep) keep.forEach(([k, v]) => { P.S.f[k] = v; }); }; }
  if (PR.remember && PR.geo && fresh) GEO.forEach((k) => { if (Array.isArray(PR.geo[k])) P.S.f[k] = PR.geo[k].slice(); });
  P.after.push(() => {
    if (PR.remember) { const g = {}; GEO.forEach((k) => { g[k] = (P.S.f[k] || []).slice(); }); if (JSON.stringify(g) !== JSON.stringify(PR.geo)) { PR.geo = g; save(false); } }
    if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('pfx-noai', !PR.proactive);
  });
  // preferred data view on pages offering both (My Team › All SEs; Incentives & Payouts)
  P.prefView = () => PR.view;
  if (PR.view && P.S.tm) P.S.tm.layout = PR.view === 'table' ? 'table' : 'cards';

  /* ---------- building blocks (Command Centre card · Nudges-panel rows) ---------- */
  const card = (id, t, sub, body, right) => `<section class="cc5 st-c" id="${id}"><div class="c5-h"><div class="c5-ht"><h3>${t}</h3>${sub ? `<div class="c5-sub">${sub}</div>` : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>${body}</section>`;
  const row = (l, d, v) => `<div class="st-r"><div class="st-l"><b>${l}</b>${d ? `<span>${d}</span>` : ''}</div><div class="st-v">${v}</div></div>`;
  const tog = (k, on, lab, dis) => `<button type="button" class="st-tg ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(lab)}" ${dis ? 'disabled' : `data-act="stTog" data-k="${k}"`}><i></i></button>`;
  const lockNote = (t) => `<span class="st-lk">${ic('lock', 12)}${t}</span>`;
  const selT = (ch, cur, opts, lab, dis) => `<select class="inp st-sel" data-ch="${ch}" aria-label="${esc(lab)}" ${dis ? 'disabled' : ''}>${opts.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const seg = (act, cur, opts, lab) => `<div class="pseg st-seg" role="radiogroup" aria-label="${esc(lab)}">${opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${cur === v}" class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const browser = () => { const u = (typeof navigator !== 'undefined' && navigator.userAgent) || ''; const b = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : /Firefox\//.test(u) ? 'Firefox' : 'Browser'; const o = /Mac OS/.test(u) ? 'macOS' : /Windows/.test(u) ? 'Windows' : /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Linux/.test(u) ? 'Linux' : ''; return b + (o ? ' on ' + o : ''); };
  P.S.st = P.S.st || {};
  const S = P.S.st; S.open = S.open || { field: 1 }; S.q = S.q || '';

  /* ================= Tab 1 · My Account (profile · coverage · preferences · security) ================= */
  const cov = () => { const cl = D.clusters.filter((x) => x.inScope); const ids = cl.map((x) => x.id); const cities = D.cities.filter((x) => ids.includes(x.cluster)); const stores = D.stores.filter((s) => ids.includes(s.cluster)); const sids = stores.map((x) => x.id); return { cl, cities, stores, ses: D.ses.filter((s) => sids.includes(s.store)) }; };
  const mtd = (xs) => { const g = P.sum(xs, (s) => s.p.mtd.gmv), t = P.sum(xs, (s) => s.p.mtd.tgt); return { g, t, a: t ? g / t : null }; };
  const nameOf = () => PR.contact.name || M.name;
  function account() {
    const f = (l, v) => `<div class="st-f"><span>${l}</span><b>${v}</b></div>`;
    const c = PR.contact; const C = cov();
    const cl0 = C.cl[0] || {}; const clLbl = `${esc(String(cl0.full || '').split(' · ')[1] || '')} cluster (${esc(cl0.name || '')})`;
    const tile = (l, v, num) => `<div class="st-bt"><span>${l}</span><b class="${num ? 'num' : ''}">${v}</b></div>`;
    // banner card: the manager's photo, name, role · cluster, then detail tiles (Man&#8288;ager keeps P.term from shortening the role)
    const prof = `<section class="cc5 st-c st-bn" id="st-prof"><div class="st-bnb"><button type="button" class="btn sm st-bne" data-act="modal" data-n="stContact">${ic('edit', 13)}Edit profile</button></div><div class="st-bnh">${P.av(M.name, M.photo, 'st-bna')}<div class="st-bnn"><b>${esc(nameOf())}</b><span>Cluster Man&#8288;ager (CM) · ${clLbl}</span></div></div>
      <div class="st-btg">${tile('Employee ID', esc(M.id), 1)}${tile('Reports to', esc(M.reportsTo.name))}${tile('Phone', c.phone ? esc(c.phone) : `<button type="button" class="st-add" data-act="modal" data-n="stContact">+ Add phone</button>`, 1)}${tile('Email', `<span title="${esc(c.email || M.email || 'amit.joshi@partnr.in')}">${esc(c.email || M.email || 'amit.joshi@partnr.in')}</span>`)/* 24 Nov comment: show the added email only, no "+ Add email" CTA (edit it via Edit profile) */}</div></section>`;
    // sections sit on the page background: heading, then one bordered surface (no card around them)
    const secH = (id, t, sub, body) => `<section class="st-sec" id="${id}"><div class="st-sh"><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${body}</section>`;
    // coverage: 2 × 2 Command Centre KPI tiles (four separate cards); a whole tile opens the existing pop-up with the detail
    const KIC = { Cluster: 'layers', Cities: 'pin', 'Dark stores': 'store', SEs: 'users' };
    const kt = (k, l, v, foot) => `<${k ? `button type="button" class="cc5 c5-kpi st-kc" data-act="modal" data-n="stCovM" data-k="${k}" aria-haspopup="dialog"` : 'div class="cc5 c5-kpi st-kc st-kc0"'}><div class="c5-kh st-kh"><span>${l}</span><span class="c5-ic">${ic(KIC[l] || 'layers', 16)}</span></div><div class="c5-hero"><b class="num">${v}</b></div>${foot ? `<div class="st-kf">${foot}</div>` : ''}</${k ? 'button' : 'div'}>`;
    const covC = secH('st-cov', 'Assigned coverage', '', `<div class="st-kg4">${kt('', 'Cluster', esc(cl0.name || ''))/* 24 Nov comment: no "North cluster" line under the cluster code */}${kt('cities', 'Cities', C.cities.length)}${kt('stores', 'Dark stores', C.stores.length)}${kt('ses', 'SEs', P.num(C.ses.length))}</div>`);
    const per = [['today', 'Today'], ['yday', 'Yesterday'], ['l7', 'Last 7 days'], ['mtd', 'Month to date'], ['lm', 'Last month']];
    // dashboard defaults: one table, every choice is the same segmented control
    const dd = (ch, cur, opts, lab) => `<select class="inp st-dd" data-ch="${ch}" aria-label="${esc(lab)}">${opts.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const pr = (l, d, v) => `<div class="st-pr"><div class="st-l"><b>${l}</b></div><div class="st-prv">${v}</div></div>`; void 0; /* 24 Nov user: no subtext under Language, Quiet hours, summaries */
    void per;
    // 24 Nov user: preferences = language, number format, start of week
    const pref = secH('st-pref', 'Preferences', '', `<div class="st-box">
      ${pr('Language', 'For the dashboard and AI insights.', dd('stLang', PR.lang, [['en', 'English'], ['hi', 'Hindi']], 'Language'))}</div>`); /* 24 Nov user: no Number format or Week starts on */
    const hrs = []; for (let h = 5; h <= 23; h++) for (const m of ['00', '30']) hrs.push([`${String(h).padStart(2, '0')}:${m}`, `${h > 12 ? h - 12 : h}:${m} ${h >= 12 ? 'pm' : 'am'}`]);
    const notif = secH('st-notif', 'Notifications', '', `<div class="st-box">
      ${pr('Quiet hours', '', `<span class="st-qh2">${PR.quiet.on ? `<span>From</span>${dd('stQf', PR.quiet.from, hrs, 'Quiet from')}<span>until</span>${dd('stQt', PR.quiet.to, hrs, 'Quiet until')}` : ''}${seg('stQuiet', PR.quiet.on ? 'on' : 'off', [['off', 'Off'], ['on', 'On']], 'Quiet hours')}</span>`)} ${''/* 24 Nov user: the times sit at the right end of the quiet-hours row */}
      ${pr('Morning summary', 'Before the 8:30 stand-up.', dd('stSumAm', PR.sumAm, hrs.filter(([v]) => v < '09:00'), 'Morning summary time'))}
      ${pr('End of day summary', 'How the day closed.', dd('stSumPm', PR.sumPm, hrs.filter(([v]) => v >= '17:00'), 'End of day summary time'))}</div>`);
    // rules & alerts: read-only here (set centrally); one request button
    const rl = RULES.map((r) => `<div class="st-rlr"><span class="st-rn"><b>${esc(r.name)}</b><small>${esc(r.gl)}</small></span><span class="st-rv">${esc(valTxt(r))}</span><span class="st-rs">${esc(r.you)}</span></div>`).join('');
    const rulesS = secH('st-rl', 'Rules &amp; alerts', '', `<div class="st-box st-rlb"><div class="st-rlh"><span>Rule</span><span>Trigger</span><span>Where it shows</span></div>${rl}</div>`);
    // approvals: who decides what · contacts · leave · delegation
    const NH = M.reportsTo, VP = M.vp || { name: 'VP of Sales', role: 'VP of Sales' };
    const APR = [['Local incentive drive', 'National Head, then VP'], ['Target change for a city or store', 'National Head'], ['Rule or threshold change', 'National Head'], ['Campaign request', 'National Head'], ['Payout dispute', 'National Head'], ['Discount or budget', 'VP']];
    const ct = (l, p) => `<div class="st-ct">${P.av(p.name, p.photo, 'sm')}<div class="st-l"><b>${esc(p.name)}</b><span>${esc(l)}</span></div><span class="num st-mu">${esc(p.phone || (p === NH ? '98110 20002' : '98110 20001'))}</span></div>`;
    const dg = PR.deleg; const dgName = dg ? ((D.managers || []).find((x) => x.id === dg.to) || {}).name || dg.to : '';
    const dgP = dg ? (((D.managers || []).find((x) => x.id === dg.to)) || (dg.to === NH.id || dg.to === 'NH-02' ? NH : { name: dgName })) : null;
    const dgV = dgP ? `<span class="st-dgs">${P.av(dgP.name, dgP.photo, 'sm')}<span class="st-l"><b>${esc(dgP.name)}</b><span>${esc(dg.from)} to ${esc(dg.to2)}</span></span></span>` : '<span class="st-mu">No one selected</span>';
    const appr = secH('st-appr', 'Approvals', '', `<div class="st-two st-two-a"><div class="st-box"><div class="st-rlh st-ah"><span>Your reporting man\u2060agers</span></div><div class="st-cts">${ct('Reporting man\u2060ager · National Head', NH)}${ct('VP of Sales', VP)}</div>
        <div class="st-rlh st-ah st-dgh"><span>Delegate approvals</span></div><div class="st-ct st-dg2">${dgP ? '' : `<span class="st-dg0">${ic('users', 16)}</span><div class="st-l"><b>No one selected</b><span>Your approvals stay with you while you are away</span></div>`}<div class="st-prv st-inl">${dgP ? dgV : ''}${dg ? `<button type="button" class="btn sm" data-act="modal" data-n="stDelegM">Change</button><button type="button" class="btn sm" data-act="stDelegOff">Stop</button>` : `<button type="button" class="btn sm" data-act="modal" data-n="stDelegM">Set up</button>`}</div></div></div>
      <div class="st-box"><div class="st-rlh st-ah"><span>Decision</span><span>Approved by</span></div>${APR.map(([a, b]) => `<div class="st-ar"><span>${a}</span><b>${b}</b></div>`).join('')}</div></div>`);
    const help = secH('st-help', 'Help', '', `<div class="st-box st-hlp">${[['sparkle', 'What\'s new', 'Changes in the latest release'], ['phone', 'Contact support', 'Call or message the Partnr team']].map(([i, t, d]) => `<button type="button" class="st-hb" data-act="toast" data-msg="${esc(t)} (prototype)"><span class="li2">${ic(i, 15)}</span><span class="st-l"><b>${t}</b><span>${d}</span></span>${ic('right', 15)}</button>`).join('')}</div>`);
    // security: sign-in is owned by the Partnr account; this dashboard only hands off to it
    const sec = secH('st-secu', 'Security', '', `<div class="st-pid"><span class="st-pidi" aria-hidden="true">${ic('lock', 20)}</span><div class="st-l"><b>Sign-in, password and verification</b><span>You sign in with your mobile number${c.phone ? ' ' + esc(c.phone) : ''} and a one-time code. Change it in your Partnr account.</span></div><span class="st-inl"><button type="button" class="btn sm" data-act="stSignOut">Sign out of other devices</button><button type="button" class="btn sm" data-act="toast" data-msg="Opens your Partnr account in a new tab (prototype)">Manage sign-in ${ic('out', 13)}</button></span></div>`);
    const out = `<div class="st-out"><button type="button" class="btn st-outb" data-act="stSignOutMe">${ic('logout', 15)}Sign out</button></div>`;
    void sec; return prof + covC + pref + notif + rulesS + appr + help + out; /* 24 Nov user: Sign out back at the end of the page */ /* 24 Nov user: no Security section (sign-in lives in the Partnr account) and no second Sign out (it is in the profile menu) */
  }
  // coverage pop-ups: cities · dark stores · SEs (read-only; SE rows open the SE profile)
  const achCell = (a) => (a == null ? '<span class="st-mu">—</span>' : `<span class="st-xn"><b class="${a < 0.7 ? 'neg' : ''}">${P.pct(a)}</b><i class="st-xb"><i style="width:${Math.min(100, a * 100).toFixed(0)}%"></i></i></span>`);
  const salesCell = (m) => `<span class="st-xn"><b>${P.inr(m.g)}</b><small>/ ${P.inr(m.t)}</small></span>`;
  const bandChip = (b) => { const x = (P.BAND || {})[b] || [b, '']; const cls = { pos: 'ok', warn: 'ap', crit: 'no' }[x[1]] || ''; return `<span class="st-chip ${cls}">${esc(x[0])}</span>`; };
  P.modals.stCovM = (m) => {
    const C = cov(); const k = m.k; const city = (id) => (D.cities.find((x) => x.id === id) || {}).name || id;
    if (k === 'cities') {
      const rows = C.cities.map((ct) => { const ss = C.stores.filter((s) => s.city === ct.id); const xs = C.ses.filter((s) => ss.some((st) => st.id === s.store)); return { ct, ss, xs, m: mtd(xs) }; }).sort((a, b) => b.m.g - a.m.g);
      return { wide: 1, title: `${C.cities.length} cities`,
        body: `<div class="st-x st-xc3"><div class="st-xr hd"><span>City</span><span>Dark stores</span><span>SEs</span></div>${rows.map((r) => `<div class="st-xr"><span class="st-xw"><b>${esc(r.ct.name)}</b><small>${r.ss.map((s) => esc(s.short || s.name)).join(', ')}</small></span><span class="st-xn"><b>${r.ss.length}</b></span><span class="st-xn"><b>${r.xs.length}</b></span></div>`).join('')}</div>` };
    }
    if (k === 'stores') {
      const g = C.cities.map((ct) => [ct, C.stores.filter((s) => s.city === ct.id).map((st) => { const xs = C.ses.filter((s) => s.store === st.id); return { st, xs, m: mtd(xs), behind: xs.filter((s) => s.band === 'red').length }; })]).filter((x) => x[1].length);
      return { wide: 1, title: `${C.stores.length} dark stores`,
        body: `<div class="st-x st-xs3"><div class="st-xr hd"><span>Dark store</span><span>SEs</span><span>Far behind</span></div>${g.map(([ct, rs]) => `<div class="st-xg"><b>${esc(ct.name)}</b><span>${rs.length} dark store${rs.length === 1 ? '' : 's'}</span></div>${rs.map((r) => `<div class="st-xr"><span class="st-xw"><b>${esc(r.st.short || r.st.name)}</b><small>${esc(r.st.id)}</small></span><span class="st-xn"><b>${r.xs.length}</b></span><span class="st-xn"><b class="${r.behind ? 'neg' : ''}">${r.behind}</b></span></div>`).join('')}`).join('')}</div>` };
    }
    const g = C.stores.map((st) => [st, C.ses.filter((s) => s.store === st.id).map((s) => ({ s, m: mtd([s]) })).sort((a, b) => (a.m.a || 0) - (b.m.a || 0))]).filter((x) => x[1].length);
    return { wide: 1, title: `${P.num(C.ses.length)} SEs`,
      body: `<div class="st-x st-xe3"><div class="st-xr hd"><span>SE</span><span>Cohort</span><span>Status</span></div>${g.map(([st, rs]) => `<div class="st-xg"><b>${esc(st.short || st.name)}</b><span>${esc(city(st.city))} · ${rs.length} SE${rs.length === 1 ? '' : 's'}</span></div>${rs.map((r) => `<div class="st-xr go" role="button" tabindex="0" data-act="stGo" data-href="${esc(P.L.se(r.s.id))}"><span class="st-xwho">${P.av(r.s.name, r.s.photo, 'sm')}<span class="st-xw"><b>${esc(r.s.name)}</b><small>${esc(r.s.id)}</small></span></span><span>${P.cohort ? P.cohort(r.s.cohort) : esc(r.s.cohort)}</span><span>${bandChip(r.s.band)}</span></div>`).join('')}`).join('')}</div>` }; /* 24 Nov user: coverage pop-ups show who and where, not sales or targets; no subtitle; no Open My Team button */
  };
  P.A.stGo = (d) => { P.S.modal = null; P.go(d.href); return false; };

  /* ================= Tab 3 · Notifications & AI ================= */
  const POLICY = { morning: { mandatory: false } }; // organisational policy (prototype): the briefing is optional
  const ALERTS = [['sales', 'Sales & target updates', 'Pace, targets and incentive gates'], ['team', 'Team performance', 'Attendance, activity and coaching needs'], ['cust', 'Customer opportunities', 'Slipping customers and new leads'], ['beat', 'Beat plan updates', 'Missed, reassigned or changed visits'], ['nudge', 'Nudge & follow-up updates', 'Nudges handed to you or fixed by SEs']];
  const aOn = (k) => PR.alerts[k] !== false;

  /* ================= Tab 2 · Rules & Alerts (Notifications & AI merged into Rules & Thresholds, 23 Nov) ================= */
  // each rule = one or more values in the versioned config registry (P.CFG); defaults are the registry's, unchanged
  // settings this tab needs that the central registry doesn't have yet (same shape as core's cfgItem)
  const cfgAdd = (id, group, label, value, type, o = {}) => { if (!P.CFG[id]) P.CFG[id] = Object.assign({ id, group, label, value, type, owner: 'Sales ops (central)', illustrative: true, effective: 'W46', history: [{ value, week: 'W46', reason: 'Initial value (illustrative)', by: 'System', at: '1 Nov' }] }, o); };
  cfgAdd('late_grace_min', 'Field rules', 'Late after reporting time by', 0, 'num', { unit: 'min' }); /* 24 Nov user: one check-in cut-off, 10:30, on every page */
  cfgAdd('nci_after_min', 'Field rules', 'Not checked in after reporting time by', 60, 'num', { unit: 'min' });
  cfgAdd('rand_checks_day', 'Field rules', 'Random selfie checks a day', 3, 'num', { unit: 'checks' }); /* 10 Dec user (item 4): Gopala, 3 Dec: keep it configurable, 2 to 4 */
  cfgAdd('gate_risk_days', 'Incentives', 'Days before month end', 7, 'num', { unit: 'days' });
  cfgAdd('gate_risk_pct', 'Incentives', 'Gate progress below', 0.7, 'pct');
  cfgAdd('hv_drop_pct', 'Customer rules', 'Orders drop by', 0.4, 'pct');
  cfgAdd('hv_quiet_days', 'Customer rules', 'Or no order for', 21, 'num', { unit: 'days' });
  cfgAdd('complaint_open_h', 'Customer rules', 'Complaint still open after', 48, 'num', { unit: 'h' });
  cfgAdd('nudge_ack_min', 'Nudges', 'SE hasn’t acknowledged a nudge within', 60, 'num', { unit: 'min' });
  // Rules & Alerts: every rule has an adjustable trigger and reaches the CM as soon as it's crossed (no on/off)
  // perm: the role-based policy key that decides Edit / Request change / View only; you: how the alert reaches the CM
  const R = (id, name, desc, params, perm, mods, you) => ({ id, name, desc, params, perm, mods, you });
  const GROUPS = [
    ['field', 'Field discipline', [
      R('idle', 'Idle time', 'An SE with no visit for too long during working hours is nudged first, then escalated to you.', [['idle_sys_h', 1, 8, 'Nudge the SE after no visit for'], ['idle_cm_h', 1, 8, 'Alert you if still idle after a further']], 'rule.edit', ['Command Centre alerts', 'Nudges', 'My Team'], 'After the SE is nudged'),
      R('punch', 'Late or no check-in', 'Check-ins after reporting time count as late; no check-in at all is escalated.', [['reporting_time', '08:00', '11:00', 'Late after'], ['nci_after_min', 15, 180, 'Not checked in after reporting time by']], 'rule.edit', ['Attendance', 'My Team', 'Nudges'], 'At the trigger time'),
      R('chk', 'Check-in checks', 'Random selfies between 2 and 4 PM, each with a T-shirt and liveness check. A failed check comes to you.', [['rand_checks_day', 2, 4, 'Random checks a day']], 'rule.global', ['Action Centre', 'Attendance'], 'When a check fails'),
      R('fvisit', 'Late first visit', 'Flags SEs whose first visit of the day starts late.', [['late_first_visit', '10:00', '15:00', 'First visit after']], 'rule.edit', ['Beat Plans & Field', 'Nudges'], 'At the trigger time'),
      R('driveby', 'Short visit / drive-by', 'Flags visits that are too short or checked in outside the customer’s location.', [['short_visit', null, null, 'Short visit'], ['geofence_m', 50, 500, 'Outside the geofence by'], ['driveby_pct', 0.05, 0.5, 'Alert you when drive-bys pass']], 'rule.edit', ['Visits & Calls', 'Beat Plans & Field'], 'When the share is crossed'),
    ]],
    ['sales', 'Sales & targets', [
      R('pace', 'Red / green sales pace', 'Sets when an SE is far behind or on track against target pace.', [['bucket_red_below', 0.4, 0.95, 'Far behind below'], ['bucket_green_from', 0.8, 1.2, 'On track from']], 'rule.global', ['Command Centre', 'My Team', 'Sales Analytics', 'Reports & MIS'], 'When an SE turns red'),
      R('zero', 'Zero orders', 'Flags SEs with visits but no orders by the set time.', [['zero_orders_after', '11:00', '18:00', 'No orders by']], 'rule.edit', ['Command Centre alerts', 'Nudges'], 'At the trigger time'),
      R('behind', 'Behind target for weeks', 'Flags an SE who stays below the target line week after week.', [['pip_pct', 0.5, 1, 'Below this share of weekly target'], ['pip_flag_wk', 1, 6, 'For this many weeks in a row']], 'rule.edit', ['My Team', 'Targets'], 'Monday morning'),
      R('gate', 'Incentive gate at risk', 'Flags SEs unlikely to clear their incentive gate before month end.', [['gate_risk_days', 3, 15, 'Days before month end'], ['gate_risk_pct', 0.3, 0.95, 'Gate progress below']], 'rule.edit', ['Incentives & Payouts', 'My Team'], 'At the trigger date'),
    ]],
    ['cust', 'Customers', [
      R('lapse', 'Customer lapse', 'A customer becomes inactive after this many days without an order.', [['inactive_days', 30, 120, 'Inactive after']], 'rule.global', ['Customers & Opportunities', 'Campaigns', 'Reports & MIS'], 'In the SE’s customer list'),
      R('hvrisk', 'High-value customer at risk', 'Flags a high-value customer whose ordering is slipping.', [['hv_drop_pct', 0.2, 0.8, 'Orders drop by'], ['hv_quiet_days', 7, 60, 'Or no order for']], 'rule.edit', ['Customers & Opportunities', 'Command Centre alerts'], 'As soon as it’s flagged'),
      R('complaint', 'Customer complaints', 'Escalates complaints that stay unresolved.', [['complaint_open_h', 12, 120, 'Complaint still open after']], 'rule.edit', ['Orders & Service', 'Command Centre alerts'], 'When the time passes'),
    ]],
    ['orders', 'Orders', [
      R('cancel', 'Cancellations', 'Flags an SE whose orders are being cancelled too often.', [['esc_cancel_pct', 0.02, 0.4, 'Cancellation rate (7 days) above'], ['esc_cancel_n', 2, 20, 'Or cancellations in 7 days']], 'rule.edit', ['Orders & Service', 'Command Centre alerts'], 'As soon as it’s crossed'),
      R('returns', 'High returns', 'Flags high returns for a dark store or an SE.', [['high_returns_pct', 0.01, 0.2, 'Store returns above (% of GMV)'], ['high_returns_se', 0.02, 0.3, 'SE return rate above']], 'rule.global', ['Orders & Service', 'Command Centre alerts'], 'As soon as it’s crossed'),
    ]],
    ['nudge', 'Nudges', [
      R('noack', 'Unacknowledged nudges', 'Escalates to you when an SE doesn’t respond to a nudge.', [['nudge_ack_min', 15, 240, 'SE hasn’t acknowledged a nudge within']], 'rule.edit', ['Nudges', 'My Team'], 'When the time passes'),
      R('ainudge', 'AI and system nudges', 'Decides whether nudges drafted by AI and rules go to SEs straight away or wait for your review.', [['system_nudges', null, null, 'Nudges drafted by AI and rules']], 'rule.edit', ['Nudges', 'Command Centre'], 'In your Nudges queue'),
    ]],
  ];
  const RULES = GROUPS.reduce((a, g) => a.concat(g[2].map((r) => Object.assign(r, { g: g[0], gl: g[1] }))), []);
  const ruleById = (id) => RULES.find((r) => r.id === id);
  const CF = (id) => P.CFG[id];
  const act = (r) => { const p = (P.PERM[r.perm] || ['unc'])[0]; return p === 'direct' ? 'edit' : p === 'nh' || p === 'vp' ? 'req' : 'view'; };
  const approver = (r) => ((P.PERM[r.perm] || [])[0] === 'vp' ? `${(M.vp || {}).name || 'VP of Sales'} (VP of Sales)` : `${M.reportsTo.name} (National Head)`);
  const scope = (r) => (act(r) === 'edit' ? `${(D.clusters.find((x) => x.inScope) || {}).name || 'Your cluster'} · your territory` : 'All clusters · central');
  const valTxt = (r) => r.params.map(([id]) => (CF(id) ? P.cfgFmt(id) : '—')).join(' · ');
  const lastH = (r) => r.params.map(([id]) => CF(id)).filter(Boolean).map((c) => c.history[c.history.length - 1]).sort((a, b) => (b.week > a.week ? 1 : -1))[0] || {};
  const reqs = () => (S.reqs = S.reqs || []);
  const pending = (r) => reqs().find((x) => x.rule === r.id && x.status === 'Pending');
  const actBtn = (r) => { const a = act(r); return a === 'edit' ? `<button type="button" class="btn xs" data-act="stEdOpen" data-id="${r.id}">${ic('edit', 12)}Edit</button>`
    : a === 'req' ? (pending(r) ? '<span class="st-pend">Requested</span>' : `<button type="button" class="btn xs" data-act="stEdOpen" data-id="${r.id}">${ic('send', 12)}Request</button>`) : '<span class="st-mu">View only</span>'; };
  // category colours (shared with the rule panel): text · tint
  const CAT = { field: ['#2f6fdb', '#e9f1fe'], sales: ['#0b7a47', '#e8f6ee'], cust: ['#7c5cd6', '#f3effd'], orders: ['#b45309', '#fdf1e3'], nudge: ['#0b7a6a', '#e7f6f3'] };
  const catTag = (r) => `<span class="st-tag" style="color:${CAT[r.g][0]};background:${CAT[r.g][1]}"><i></i>${esc(r.gl)}</span>`;
  function rules() {
    const q = S.q.trim().toLowerCase(); const cat = S.cat || 'all';
    const hitQ = (r) => !q || (r.name + ' ' + r.desc + ' ' + r.gl).toLowerCase().includes(q);
    const xs = RULES.filter((r) => hitQ(r) && (cat === 'all' || r.g === cat));
    const chip = (k, l, n, col) => `<button type="button" class="st-chp ${cat === k ? 'on' : ''}" data-act="stCat" data-v="${k}" aria-pressed="${cat === k}">${col ? `<i style="background:${col}"></i>` : ''}${l}<em>${n}</em></button>`;
    const chips = chip('all', 'All', RULES.filter(hitQ).length) + GROUPS.map(([k, l]) => chip(k, esc(l), RULES.filter((r) => r.g === k && hitQ(r)).length, CAT[k][0])).join('');
    const tbl = xs.length ? `<div class="st-rt"><div class="st-rh"><span>Category</span><span>Rule</span><span>Trigger</span><span>Reaches you</span><span></span></div>${xs.map((r) => `<div class="st-rr" data-act="drawer" data-n="stRule" data-id="${r.id}" role="button" tabindex="0"><span>${catTag(r)}</span><span class="st-rn"><b>${esc(r.name)}</b></span><span class="st-rv">${esc(valTxt(r))}</span><span class="st-rs">${esc(r.you)}</span><span class="st-ra" data-stop="1">${actBtn(r)}</span></div>`).join('')}</div>`
      : `<div class="st-box st-empty">${P.empty ? P.empty('No rules match', 'Try another word or category.', 'search') : 'No rules match'}</div>`;
    return `<section class="st-sec st-rules" id="st-rules"><div class="st-sh"><h3>Rules &amp; Alerts</h3></div>
      <div class="st-rtb"><label class="st-sr">${ic('search', 15)}<span class="sr">Search rules</span><input id="st-rq" type="search" data-in="stRq" value="${esc(S.q)}" placeholder="Search rules" autocomplete="off"></label><div class="st-chps" role="group" aria-label="Filter by category">${chips}</div></div>${tbl}</section>`;
  }
  P.A.stCat = (d) => { S.cat = d.v; };
  // rule drawer (option F): today's effect first, an AI suggestion, the values, then history on demand
  const AL = { punch: ['late', 'nci'], driveby: ['short'], pace: ['behind'], behind: ['behind'], hvrisk: ['hvrisk'], complaint: ['complaint'], cancel: ['cancel'] };
  const ruleHits = (r) => { const ty = AL[r.id] || []; const xs = D.alerts.filter((x) => ty.includes(x.type) && x.se && D.seById[x.se]); const ses = [...new Set(xs.map((x) => x.se))]; return { xs, ses, open: xs.filter((x) => x.status !== 'Resolved').length, nudges: D.nudges.filter((n) => n.se && ses.includes(n.se) && n.source === 'System').length }; };
  const aiTip = (r, h) => {
    if (!h.ses.length) return { t: 'No SEs crossed this rule today. The current value looks right for your cluster, so no change is suggested.', a: '' };
    const byStore = {}; h.ses.forEach((id) => { const st = D.seById[id].store; byStore[st] = (byStore[st] || 0) + 1; });
    const top = Object.entries(byStore).sort((x, y) => y[1] - x[1])[0]; const stN = (D.stores.find((x) => x.id === top[0]) || {}).short || top[0];
    if (top[1] >= 2 && top[1] / h.ses.length >= 0.4) return { t: `${top[1]} of the ${h.ses.length} SEs flagged are in ${esc(stN)}. That points to a store issue rather than the threshold, so review ${esc(stN)}’s beat before changing the value.`, a: `<button type="button" class="btn xs" data-act="go" data-href="#/team">Review SEs</button>` };
    return { t: `${h.ses.length} SEs are flagged across ${Object.keys(byStore).length} dark stores, so no single store stands out. If most flags turn out to be false alarms, consider relaxing the value slightly.`, a: act(r) === 'edit' ? `<button type="button" class="btn xs" data-act="stEdOpen" data-id="${r.id}">Adjust value</button>` : '' };
  };
  P.drawers.stRule = (d) => {
    const r = ruleById(d.id); if (!r) return { title: 'Rule', body: P.empty ? P.empty('Rule not found', '', 'info') : '' };
    const a = act(r); const lh = lastH(r); const pd = pending(r); const h = ruleHits(r); const tip = aiTip(r, h);
    const hist = r.params.map(([id, , , l]) => (CF(id) ? CF(id).history.map((x) => Object.assign({ l, id }, x)) : [])).reduce((x, y) => x.concat(y), []).concat(reqs().filter((x) => x.rule === r.id).map((x) => ({ l: 'Change request', id: null, week: x.week, at: x.at, by: M.name, reason: x.reason, req: x }))).reverse();
    const tl = P.timeline(hist.map((x) => ({ t: x.week || '', c: x.req ? 'n' : '', h: x.req ? `<b>Requested</b> · ${esc(x.req.summary)} · ${esc(x.at)}<div class="muted small">${esc(x.reason)} · pending ${esc(approver(r))}</div>` : `<b>${esc(x.l)}: ${esc(P.cfgFmt(x.id, x.value))}</b> · ${esc(x.by)} · ${esc(x.at)}<div class="muted small">${esc(x.reason)}</div>` })));
    const k = (v, l) => `<div class="st-dk"><b class="num">${v}</b><span>${l}</span></div>`;
    const imp = `<div class="st-dks">${k(P.num(h.ses.length), 'SEs flagged')}${k(P.num(h.open), 'Open alerts')}${k(P.num(h.nudges), 'System nudges sent')}</div>`;
    const vals = r.params.filter(([id]) => CF(id)).map(([id, , , l]) => `<div class="st-dv"><span>${esc(l)}</span><b class="num">${esc(P.cfgFmt(id))}</b></div>`).join('');
    const access = a === 'edit' ? 'You can edit this rule' : a === 'req' ? `Changes need approval from ${esc(approver(r))}` : 'View only';
    const sec = (t, body, right) => `<section class="st-ds"><div class="st-dsh"><span class="st-dl">${t}</span>${right || ''}</div>${body}</section>`;
    return { title: esc(r.name), sub: `${esc(r.gl)} · ${esc(r.desc)}`,
      body: `<div class="st-dw2">${pd ? `<div class="note">${ic('send', 13)} Change requested ${esc(pd.at)} · waiting for ${esc(approver(r))}</div>` : ''}
        ${imp ? sec(`Today in ${esc((D.clusters.find((x) => x.inScope) || {}).name || 'your cluster')}`, imp) : ''}
        <div class="st-dai"><span class="st-dai-i" aria-hidden="true">${ic('sparkle', 16)}</span><div><b>AI suggestion</b><p>${tip.t}</p>${tip.a ? `<div class="st-dai-a">${tip.a}</div>` : ''}</div></div>
        ${sec('Rule values', `<div class="st-dvs">${vals}</div>`)}
        ${sec('Details', `<div class="st-dvs">${[['Reaches you', esc(r.you)], ['Scope', esc(scope(r))], ['Used in', esc(r.mods.join(', '))], ['Your access', access]].map(([l, v]) => `<div class="st-dv"><span>${l}</span><em>${v}</em></div>`).join('')}</div>`)}
        <section class="st-ds"><div class="st-dlc"><span>${lh.at ? `Last changed ${esc(lh.at)} by ${esc(lh.by)}` : 'Not changed yet'}</span><button type="button" class="st-lnk" data-act="stHistT" aria-expanded="${!!S.hOpen}">${S.hOpen ? 'Hide change history' : 'Change history'}</button></div>${S.hOpen ? `<div class="st-dhl">${tl}</div>` : ''}</section></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="drawer">Close</button>${a === 'edit' ? `<button class="btn primary" data-act="stEdOpen" data-id="${r.id}">Edit values</button>` : a === 'req' && !pd ? `<button class="btn primary" data-act="stEdOpen" data-id="${r.id}">Request</button>` : ''}` };
  };
  P.A.stHistT = () => { S.hOpen = !S.hOpen; };
  // all threshold changes, newest first (single View history action)
  // edit / request form: validated values, reason, effective week, confirmation step
  const isPct = (c) => c.type === 'pct'; const isTime = (c) => c.type === 'time';
  const fmtIn = (c, v) => (isPct(c) ? Math.round(v * 1000) / 10 : v);
  const WEEKS = [['W47', 'W47 · this week'], ['W48', 'W48 · next week'], ['W49', 'W49']];
  P.modals.stRuleEdit = (m) => {
    const r = ruleById(m.id); const a = act(r); const st = S.ed && S.ed.id === r.id ? S.ed : (S.ed = { id: r.id, step: 1, v: {}, err: {} });
    if (st.step === 2) {
      const ch = r.params.filter(([id]) => st.v[id] !== undefined && String(st.v[id]) !== String(CF(id).value));
      return { title: a === 'edit' ? 'Confirm change' : 'Confirm request', sub: esc(r.name),
        body: `<div class="st-cf">${ch.map(([id, , , l]) => `<div class="st-cfr"><span>${esc(l)}</span><b>${esc(P.cfgFmt(id))}</b>${ic('right', 13)}<b class="new">${esc(P.cfgFmt(id, st.v[id]))}</b></div>`).join('')}
          <div class="st-cfm">Effective <b>${esc(st.week)}</b> · ${esc(st.reason)}</div><div class="note">${a === 'edit' ? `${ic('info', 13)} Applies to ${esc(scope(r))}. Flags across ${esc(r.mods.join(', '))} recalculate, and a new version is recorded.` : `${ic('send', 13)} Goes to ${esc(approver(r))} for approval. The current value stays until it’s approved.`}</div></div>`,
        foot: `<button class="btn" data-act="stEdBack">Back</button><span class="sp"></span><button class="btn primary" data-act="stEdSave" data-id="${r.id}">${a === 'edit' ? 'Save change' : 'Send request'}</button>` };
    }
    const fld = ([id, lo, hi, l]) => { const c = CF(id); if (!c) return ''; const v = st.v[id] !== undefined ? st.v[id] : c.value; const e = st.err[id]; const raw = e && st.raw ? st.raw[id] : undefined;
      const input = c.options ? `<select class="inp" id="se-${id}" name="${id}">${c.options.map(([o, ol]) => `<option value="${esc(o)}" ${String(o) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`
        : isTime(c) ? `<input class="inp st-tm" id="se-${id}" name="${id}" type="time" value="${esc(raw !== undefined ? raw : v)}" min="${lo}" max="${hi}">`
          : `<div class="st-in"><input class="inp" id="se-${id}" name="${id}" type="number" inputmode="decimal" step="any" value="${esc(raw !== undefined ? raw : fmtIn(c, v))}"><span>${isPct(c) ? '%' : esc(c.unit && c.unit !== '₹' ? c.unit : '')}</span></div>`;
      const range = c.options ? '' : isTime(c) ? `between ${lo} and ${hi}` : `allowed ${fmtIn(c, lo)}–${fmtIn(c, hi)}${isPct(c) ? '%' : c.unit ? ' ' + c.unit : ''}`;
      return `<div class="fld ${e ? 'err' : ''}"><label for="se-${id}">${esc(l)}${c.unconfirmed ? ' <span class="st-un">Unconfirmed</span>' : ''}</label>${input}<span class="hint">${e ? `<b class="neg">${esc(e)}</b>` : `Now ${esc(P.cfgFmt(id))}${range ? ' · ' + range : ''}`}</span></div>`; };
    return { title: a === 'edit' ? 'Edit rule' : 'Request change', sub: `${esc(r.name)} · ${a === 'edit' ? esc(scope(r)) : 'needs approval from ' + esc(approver(r))}`,
      body: `<div class="form">${r.params.map(fld).join('')}
        <div class="two"><div class="fld"><label for="se-wk">Effective from</label><select class="inp" id="se-wk" name="week">${WEEKS.map(([w, l]) => `<option value="${w}" ${w === (st.week || 'W48') ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="fld ${st.err.reason ? 'err' : ''}"><label for="se-rs">Reason for change</label><input class="inp" id="se-rs" name="reason" value="${esc(st.reason || '')}" placeholder="Why is this changing?"><span class="hint">${st.err.reason ? `<b class="neg">${esc(st.err.reason)}</b>` : 'Recorded in the version history'}</span></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="stEdCancel">Cancel</button><button class="btn primary" data-act="stEdNext" data-id="${r.id}">Review</button>` };
  };
  P.A.stEdOpen = (d) => { S.ed = null; P.S.modal = { n: 'stRuleEdit', id: d.id }; P.S.pop = null; };
  P.A.stEdCancel = () => { S.ed = null; P.S.modal = null; };
  P.A.stEdBack = () => { if (S.ed) S.ed.step = 1; };
  P.A.stEdNext = (d) => {
    const r = ruleById(d.id); const st = S.ed; if (!st) return; const v = P.vals('.modal'); st.err = {}; st.v = {}; st.raw = v;
    r.params.forEach(([id, lo, hi]) => { const c = CF(id); if (!c || v[id] === undefined) return; let x = v[id];
      if (c.options) { const o = c.options.find((p) => String(p[0]) === String(x)); x = o ? o[0] : c.value; }
      else if (isTime(c)) { if (!/^\d{2}:\d{2}$/.test(x)) { st.err[id] = 'Enter a time'; return; } if (x < lo || x > hi) { st.err[id] = `Must be between ${lo} and ${hi}`; return; } }
      else { const n = Number(x); if (x === '' || !isFinite(n)) { st.err[id] = 'Enter a number'; return; } x = isPct(c) ? Math.round(n * 10) / 1000 : n; if (x < lo || x > hi) { st.err[id] = `Allowed ${fmtIn(c, lo)}–${fmtIn(c, hi)}${isPct(c) ? '%' : ''}`; return; } }
      st.v[id] = x; });
    if (r.id === 'pace') { const red = st.v.bucket_red_below, grn = st.v.bucket_green_from; if (red !== undefined && grn !== undefined && red >= grn) st.err.bucket_red_below = 'Must be below the on-track value'; }
    st.reason = String(v.reason || '').trim(); st.week = v.week || 'W48';
    if (!st.reason) st.err.reason = 'Add a reason';
    const changed = r.params.some(([id]) => st.v[id] !== undefined && String(st.v[id]) !== String(CF(id).value));
    if (!Object.keys(st.err).length && !changed) { P.toast('Nothing changed', { err: 1 }); return false; }
    if (!Object.keys(st.err).length) st.step = 2;
  };
  P.A.stEdSave = (d) => {
    const r = ruleById(d.id); const st = S.ed; if (!st) return;
    const ch = r.params.filter(([id]) => st.v[id] !== undefined && String(st.v[id]) !== String(CF(id).value));
    if (act(r) === 'edit') {
      let ok = true; ch.forEach(([id]) => { if (!P.setCfg(id, st.v[id], { reason: st.reason, week: st.week })) ok = false; });
      if (ok) { P.S.modal = null; S.ed = null; P.toast(`${esc(r.name)} updated · effective ${esc(st.week)}`, { icon: 'check' }); }
    } else {
      const summary = ch.map(([id, , , l]) => `${l} ${P.cfgFmt(id)} → ${P.cfgFmt(id, st.v[id])}`).join('; ');
      reqs().push({ rule: r.id, summary, reason: st.reason, week: st.week, at: 'Today ' + P.clock(), status: 'Pending' });
      P.log(`Requested change to ${r.name}: ${summary} · ${st.reason}`); P.S.modal = null; S.ed = null; P.toast(`Request sent to ${esc(approver(r).replace(/ \(.*\)/, ''))}`, { icon: 'check' });
    }
  };

  /* ================= shell: four horizontal tabs (the app's tab component) ================= */
  const TABS = [['account', 'My account'], ['log', 'Activity log']]; /* 24 Nov user: the first tab is My account, not Settings */
  P.settingsView = (Rt) => {
    const q = Rt.q || {}; const t = TABS.some((x) => x[0] === q.s) ? q.s : 'account';
    if (t === 'rules' && S.lastTab !== 'rules') { S.open = { field: 1 }; S.q = ''; } S.lastTab = t;
    const body = t === 'log' ? activity() : account(); void rules;
    return `<div class="st">${P.tabs(TABS.map(([id, l]) => ({ id, l })), t, (id) => '#/admin?s=' + id)}<div class="st-main">${body}</div></div>`;
  };

  /* ================= Tab 2 · Activity log: what the CM sent, decided, requested and changed ================= */
  const AGO = (min) => Date.now() - min * 60000;
  function logRows() {
    const me = M.name; const out = [];
    (D.nudges || []).filter((n) => n.by === me && (n.source === 'Manual' || n.source === 'Broadcast')).forEach((n) => out.push({ at: AGO(n.sentAgo || 0), type: 'nudge', t: n.source === 'Broadcast' ? `Nudge to ${n.audience} (${P.num(n.count || 0)} SEs)` : `Nudge to ${n.audience}`, d: n.text }));
    (D.approvals || []).filter((a) => a.status && a.status !== 'Pending').forEach((a) => out.push({ at: AGO((a.ageMin || 60) + 30), type: 'decision', t: `${a.status}: ${a.kind}`, d: ((D.seById[a.se] || {}).name || '') + (a.detail ? ' · ' + a.detail : '') }));
    (D.campaigns || []).filter((c) => c.owner === me).forEach((c, i) => out.push({ at: AGO(60 * 24 * (3 + i)), type: 'request', t: `Campaign request: ${c.name}`, d: c.status }));
    (S.reqs || []).forEach((r) => out.push({ at: r.at || Date.now(), type: 'request', t: `Rule change request: ${(ruleById(r.rule) || {}).name || r.rule}`, d: r.status }));
    (PR.log || []).forEach((x) => out.push(x));
    return out.sort((a, b) => b.at - a.at);
  }
  const LT = [['all', 'All'], ['nudge', 'Nudges sent'], ['decision', 'Decisions'], ['request', 'Requests'], ['setting', 'Settings changes']];
  const when = (t) => { const d = new Date(t); const min = Math.round((Date.now() - t) / 60000); return min < 60 ? `${Math.max(1, min)} min ago` : min < 1440 ? `${Math.round(min / 60)} h ago` : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
  function activity() {
    const ty = S.lt || 'all'; const all = logRows(); const xs = all.filter((x) => ty === 'all' || x.type === ty);
    const seg2 = `<div class="pseg" role="tablist" aria-label="Show">${LT.map(([k, l]) => `<button type="button" role="tab" class="${ty === k ? 'on' : ''}" aria-selected="${ty === k}" data-act="stLt" data-v="${k}">${l}</button>`).join('')}</div>`;
    const TL = { nudge: 'Nudge', decision: 'Decision', request: 'Request', setting: 'Settings' };
    const tbl = P.table({ id: 'st-log', rows: xs.map((x, i) => Object.assign({ id: 'l' + i }, x)), noun: 'entries', pageSize: 15, noCols: true, sort: { k: 'at', d: -1 },
      cols: [{ k: 'at', l: 'Time', v: (r) => r.at, r: (r) => `<span class="num">${esc(when(r.at))}</span>` }, { k: 'type', l: 'Type', v: (r) => TL[r.type] || r.type, r: (r) => `<span class="st-tag">${esc(TL[r.type] || r.type)}</span>` }, { k: 't', l: 'Activity', v: (r) => r.t, r: (r) => `<b>${esc(r.t)}</b>${r.d ? `<div class="small muted">${esc(r.d)}</div>` : ''}` }] });
    /* 24 Nov user: filters at the right end with Export beside them; no entry count */
    return `<section class="st-sec" id="st-log"><div class="st-sh st-lh"><h3>Activity log</h3><span class="st-lhr">${seg2}<button class="btn sm" data-act="export" data-t="st-log" data-n="${xs.length}">${ic('download', 15)}Export</button></span></div>${tbl}</section>`;
  }
  P.A.stLt = (d) => { S.lt = d.v; };

  /* ---------- new Settings handlers ---------- */
  P.C.stLang = (v) => { PR.lang = v; save(v === 'hi' ? 'Language set to Hindi' : 'Language set to English'); };
  P.C.stNum = (v) => { PR.numFmt = v; save('Number format saved'); };
  P.C.stWeek = (v) => { PR.week = v; save(v === 'sun' ? 'Week starts on Sunday' : 'Week starts on Monday'); };
  P.C.stQf = (v) => { PR.quiet.from = v; save('Quiet hours saved'); };
  P.C.stQt = (v) => { PR.quiet.to = v; save('Quiet hours saved'); };
  P.C.stSumAm = (v) => { PR.sumAm = v; save('Morning summary time saved'); };
  P.C.stSumPm = (v) => { PR.sumPm = v; save('End of day summary time saved'); };
  P.A.stQuiet = (d) => { const on = d.v === 'on'; if (on === PR.quiet.on) return false; PR.quiet.on = on; save(on ? 'Quiet hours on' : 'Quiet hours off'); };
  P.A.stSignOutMe = () => { P.toast('Signed out (prototype)', { icon: 'check' }); };
  P.A.stSignOut = () => { save('Signed out of other devices'); };
  P.A.stReqSend = () => { const v = P.vals ? P.vals('.modal') : {}; if (String(v.why || '').trim().length < 5) { P.toast('Say what should change', { err: 1 }); return false; } reqs().push({ rule: v.rule, status: 'Pending', why: v.why, at: Date.now() }); P.S.modal = null; P.toast('Request sent to ' + M.reportsTo.name, { icon: 'check' }); };
  P.modals.stDelegM = () => { const peers = (D.managers || []).filter((x) => x.id !== M.id); const opts = peers.length ? peers.map((x) => [x.id, x.name]) : [['NH-02', M.reportsTo.name + ' (National Head)']]; const dg = PR.deleg || {};
    return { title: 'Delegate approvals', sub: 'Approvals that need you go to this person between these dates. You still see them.',
      body: `<div class="form"><div class="fld"><label for="st-dt">Send my approvals to</label><select class="inp" id="st-dt" name="to">${opts.map(([v, l]) => `<option value="${v}" ${dg.to === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div><div class="two"><div class="fld"><label for="st-df">From</label><input class="inp" id="st-df" name="from" type="date" value="${esc(dg.from || '')}"></div><div class="fld"><label for="st-du">Until</label><input class="inp" id="st-du" name="to2" type="date" value="${esc(dg.to2 || '')}"></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="stDelegSave">Save</button>` }; };
  P.A.stDelegSave = () => { const v = P.vals ? P.vals('.modal') : {}; if (!v.from || !v.to2 || v.to2 < v.from) { P.toast('Choose a start and end date', { err: 1 }); return false; } PR.deleg = { to: v.to, from: v.from, to2: v.to2 }; P.S.modal = null; save('Approvals delegated'); };
  P.A.stDelegOff = () => { PR.deleg = null; save('Delegation stopped'); };

  /* ---------- saved views: "+ New view" (name, then pick cities, dark stores or SEs) ---------- */
  P.modals.newView = () => { const C = cov(); const ck = (n, v, l) => `<label class="st-ck"><input type="checkbox" name="${n}" value="${esc(v)}"><span>${esc(l)}</span></label>`;
    return { title: 'New view', sub: 'A saved shortcut to the SEs, dark stores or cities you pick.',
      body: `<div class="form"><div class="fld"><label for="nv-n">Name</label><input class="inp" id="nv-n" name="name" placeholder="e.g. Okhla new joiners"></div>
        <div class="fld"><label>Cities</label><div class="st-cks">${C.cities.map((c) => ck('city', c.id, c.name)).join('')}</div></div>
        <div class="fld"><label>Dark stores</label><div class="st-cks">${C.stores.map((x) => ck('store', x.id, x.name)).join('')}</div></div>
        <div class="fld"><label>SEs</label><div class="st-cks st-cks-se">${C.ses.slice().sort(P.by ? P.by('name') : undefined).map((x) => ck('se', x.id, x.name)).join('')}</div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="newViewSave">Save view</button>` }; };
  P.A.newViewSave = () => { const md = document.querySelector('.modal'); const pick = (n) => [...md.querySelectorAll(`input[name="${n}"]:checked`)].map((x) => x.value); const name = (md.querySelector('#nv-n').value || '').trim();
    const city = pick('city'), store = pick('store'), se = pick('se'); if (name.length < 2) { P.toast('Name the view', { err: 1 }); return false; } if (!city.length && !store.length && !se.length) { P.toast('Pick at least one city, dark store or SE', { err: 1 }); return false; }
    const href = se.length ? '#/team?nv=1&view=all&ids=' + encodeURIComponent(se.join(',')) + '&focus=' + encodeURIComponent(name) : '#/overview';
    P.S.views.push({ id: 'u' + Date.now(), name, href, f: (city.length || store.length) ? { city, store } : null }); P.S.modal = null; P.actLog('setting', 'Saved view created: ' + name, [city.length ? city.length + ' cities' : '', store.length ? store.length + ' dark stores' : '', se.length ? se.length + ' SEs' : ''].filter(Boolean).join(' · ')); P.toast('View saved', { icon: 'check' }); };

  /* ---------- actions ---------- */
  P.A.stTog = (d) => { let v; if (d.k === 'quiet') { v = PR.quiet.on = !PR.quiet.on; save(v ? 'Quiet hours on' : 'Quiet hours off'); return; } if (d.k === 'morning') v = PR.morning.on = !PR.morning.on; else if (d.k.startsWith('a.')) { const k = d.k.slice(2); v = !aOn(k); PR.alerts[k] = v; } else { v = PR[d.k] = !PR[d.k]; }
    if (d.k === 'remember') { PR.geo = v ? (() => { const g = {}; GEO.forEach((k) => { g[k] = (P.S.f[k] || []).slice(); }); return g; })() : null; }
    save(v ? 'Turned on' : 'Turned off'); };
  P.A.stPer = (d) => { PR.period = d.v; P.S.f.period = d.v; save('Default period saved'); };
  P.C.stPerS = (v) => P.A.stPer({ v });
  P.C.stViewS = (v) => { if (!v) { PR.view = null; save('Preferred view saved'); return; } P.A.stView({ v }); };
  P.A.stRem = (d) => { const v = d.v === 'on'; if (v === PR.remember) return false; P.A.stTog({ k: 'remember' }); };
  P.A.stView = (d) => { if (!d.v) { PR.view = null; save('Saved'); return; } PR.view = d.v; if (P.S.tm) P.S.tm.layout = d.v === 'table' ? 'table' : 'cards'; save('Preferred view saved'); };
  P.after.push(() => { if (P.R && P.R.name !== 'admin') S.lastTab = null; });
  P.A.stGrp = (d) => { S.open[d.g] = !S.open[d.g]; };
  P.I.stRq = (v) => { S.q = v; };
  P.C.stMt = (v) => { PR.morning.t = v; save('Briefing time saved'); };
  P.modals.stContact = () => { const c = PR.contact; const ro = (l, v) => `<div class="st-ro"><span>${l}</span><b>${v}</b></div>`;
    return { title: 'Edit profile', sub: 'Employee ID, designation and reporting line are set by your organisation.',
      body: `<div class="form"><div class="st-rog">${ro('Employee ID', esc(M.id))}${ro('Designation', 'CM · Level ' + M.level)}${ro('Reporting to', `${esc(M.reportsTo.name)} · ${esc(M.reportsTo.role)}`)}</div>
        <div class="fld"><label for="st-nm">Name</label><input class="inp" id="st-nm" name="name" autocomplete="name" value="${esc(nameOf())}"></div>
        <div class="two"><div class="fld"><label for="st-ph">Phone</label><input class="inp" id="st-ph" name="phone" inputmode="tel" autocomplete="tel" value="${esc(c.phone)}"></div><div class="fld"><label for="st-em">Email</label><input class="inp" id="st-em" name="email" type="email" autocomplete="email" placeholder="name@company.com" value="${esc(c.email || M.email || '')}"></div></div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="stContactSave">Save</button>` }; };
  P.A.stContactSave = () => { const v = P.vals ? P.vals('.modal') : {}; const em = String(v.email || '').trim(); const ph = String(v.phone || '').trim();
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { P.toast('Enter a valid email address', { err: 1 }); return false; }
    if (ph && !/^[+\d][\d\s-]{7,15}$/.test(ph)) { P.toast('Enter a valid phone number', { err: 1 }); return false; }
    const nm = String(v.name || '').trim(); if (nm.length < 2) { P.toast('Enter your name', { err: 1 }); return false; }
    PR.contact = { name: nm === M.name ? '' : nm, phone: ph, email: em }; P.S.modal = null; save('Profile saved'); };

  P.css(`
  .st .st-bt{align-items:center;text-align:center}
  .st .st-kg4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}@media (max-width:900px){.st .st-kg4{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .st .st-kh{display:flex;align-items:center;justify-content:space-between}.st .st-kh .c5-ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#eef2fa;color:#163a7f}
  .st .st-dgs{display:inline-flex;align-items:center;gap:8px}.st .st-dgs .st-l{display:flex;flex-direction:column}.st .st-dgs .st-l span{font-size:12px;color:#6b7385}.st .st-dgr{border-top:1px solid #e8ebf1}
  .st .st-out{display:flex;justify-content:flex-end;padding-top:4px}.st .st-outb:not(#ds){color:#c0322a!important}.st .st-outb svg{color:#c0322a}
  .st-inl{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
  .st-rlb{padding:0!important}.st-rlh,.st-rlr{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1.2fr);gap:12px;padding:12px 16px;align-items:center}.st-rlh{background:#f7f8fb;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6d7794;border-radius:8px 8px 0 0}.st-rlr{border-top:1px solid #e8ebf1;font-size:13px}.st-rlr .st-rn{display:flex;flex-direction:column}.st-rlr .st-rn small{font-size:12px;color:#6b7385}.st-rlr .st-rs{color:#5b6478;font-size:12.5px}
  .st-rlf{display:flex;align-items:center;justify-content:space-between;margin-top:10px}
  .st-two-a{grid-template-columns:repeat(2,minmax(0,1fr))!important}.st-ah{grid-template-columns:minmax(0,1fr) auto!important}.st-ar{display:flex;justify-content:space-between;gap:12px;padding:12px 16px;border-top:1px solid #e8ebf1;font-size:13px}.st-ar b{font-weight:600;color:#14224a}
  .st-cts{display:flex;flex-direction:column}.st-ct{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #e8ebf1}.st-ct .st-l{flex:1;display:flex;flex-direction:column}.st-ct .st-l span{font-size:12px;color:#6b7385}
  .st-hlp{display:flex;flex-direction:column;padding:0!important}.st-hb{display:flex;align-items:center;gap:12px;padding:14px 16px;border:0;border-top:1px solid #e8ebf1;background:none;text-align:left;font:inherit;cursor:pointer;color:inherit}.st-hb:first-child{border-top:0}.st-hb:hover{background:#f4f7fe}.st-hb .st-l{flex:1;display:flex;flex-direction:column}.st-hb .st-l span{font-size:12px;color:#6b7385}.st-hb .li2{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;background:#eef3fd;color:#163a7f}
  .st-lh{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
  .st .st-lh:not(#ds){display:flex!important;flex-direction:row!important;justify-content:space-between!important;align-items:center!important;text-align:left}.st .st-lh h3{margin:0!important}.st-lhr{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto}#tbl-st-log .tbar{display:none!important}
  #tbl-st-log table{table-layout:fixed;width:100%}#tbl-st-log th:nth-child(1){width:180px}#tbl-st-log th:nth-child(2){width:200px}#tbl-st-log td,#tbl-st-log th{padding-left:20px!important;padding-right:20px!important}
  .st-x.st-xc3 .st-xr{grid-template-columns:minmax(0,1fr) 140px 100px}.st-x.st-xs3 .st-xr{grid-template-columns:minmax(0,1fr) 100px 120px}.st-x.st-xe3 .st-xr{grid-template-columns:minmax(0,1fr) 160px 160px}
  .st-qh{display:flex;align-items:center;gap:10px;margin:-4px 20px 16px;padding:10px 14px;border-radius:8px;background:#f6f8fc;font-size:13px;color:#5b6478}.st-qh .st-dd{width:auto}.st .st-qh .cdd:not(#ds){width:124px!important;min-width:0!important;flex:none}
  .st-cks{display:flex;flex-wrap:wrap;gap:6px 14px;max-height:150px;overflow:auto;padding:8px 10px;border:1px solid #e8ebf1;border-radius:8px}.st-ck{display:inline-flex;align-items:center;gap:6px;font-size:13px}.st-cks-se{max-height:180px}
  .st{display:flex;flex-direction:column;gap:20px;color:#14224a}
  .st>.tabs{margin:0}
  .st-main{display:flex;flex-direction:column;gap:40px;min-width:0}
  .st .st-c{margin:0}
  .st-c .c5-sub svg{vertical-align:-2px;color:#8a93ab}
  .st-r{display:flex;align-items:center;gap:24px;padding:14px 0;border-top:1px solid #f0f2f6}.st-c .c5-h+.st-r{border-top:0;padding-top:4px}.st-c>.st-r:last-child{padding-bottom:0}
  .st-l{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.st-l b{font-size:14px;font-weight:500;color:#111a33}.st-l span{font-size:13px;line-height:1.45;color:#6d7794}
  .st-v{display:flex;align-items:center;gap:12px;flex:none}
  .st .st-tg{display:inline-flex;align-items:center;flex:none;margin:0;padding:0;border:0;background:none;cursor:pointer}.st .st-tg i{display:block;position:relative;width:32px;height:18px;border-radius:99px;background:#d6dbe4;transition:background .15s}.st .st-tg i::after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(20,34,74,.2);transition:transform .15s}.st .st-tg.on i{background:#163a7f}.st .st-tg.on i::after{transform:translateX(14px)}
  .st .st-tg:disabled{opacity:.45;cursor:not-allowed}.st .st-tg:focus-visible{outline:2px solid #4f86ef;outline-offset:3px;border-radius:99px}
  .st .st-seg{display:inline-flex}.st .st-seg button{display:inline-flex;align-items:center;gap:6px}
  .st-mu{font-size:13px;color:#6d7794}
  .st-act{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#0b7a47;font-weight:500}.st-act i{width:7px;height:7px;border-radius:50%;background:#17895c}
  .st-lk{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#6d7794}.st-lk svg{flex:none;color:#8a93ab}
  .st-c .c5-r{display:flex;align-items:center;gap:12px}
  .st .cc5.st-bn,.app #main .st .cc5.st-bn{padding:0;overflow:hidden}.st-bnb{height:64px;background:linear-gradient(110deg,#eef3fd 0%,#f3f0fd 55%,#fdf5ec 100%);border-bottom:1px solid #eef0f4}
  .st-bnh{display:flex;align-items:flex-end;gap:20px;padding:0 24px;margin-top:-30px}.st-bnh>.btn{margin-bottom:8px}
  .st .st-bna{width:80px;height:80px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 1px #e3e7ef;object-fit:cover;flex:none;background:#eef3fd}
  .st-bnn{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding-bottom:6px}.st-bnn b{font-size:22px;font-weight:600;letter-spacing:-.01em;color:#111a33}.st-bnn span{font-size:14px;color:#33405e}
  .st-btg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;padding:20px 24px 24px}
  .st-bt{display:flex;flex-direction:column;gap:4px;min-width:0;padding:12px 14px;border-radius:8px;background:#f7f8fb}.st-bt>span{font-size:12px;color:#6d7794}.st-bt b{font-size:14px;font-weight:500;color:#111a33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-bt b.num{font-family:Geist,Inter,sans-serif;font-weight:600}.st-bt em{font-style:normal;font-weight:400;color:#8a93ab}
  .st-add{all:unset;cursor:pointer;font:500 14px Inter,sans-serif;color:#163a7f}.st-add:hover{text-decoration:underline}.st-add:focus-visible{outline:2px solid #4f86ef;outline-offset:2px;border-radius:4px}
  .st-li{display:grid;grid-template-columns:36px minmax(0,1fr) 240px;gap:16px;align-items:center;padding:16px 0;border-top:1px solid #f0f2f6}.st-c .c5-h+.st-li{border-top:0;padding-top:4px}.st-c>.st-li:last-child{padding-bottom:0}
  .st-lic{width:36px;height:36px;border-radius:8px;background:#eef3fd;display:grid;place-items:center;color:#163a7f}
  .st-l label{font-size:14px;font-weight:500;color:#111a33}.st-liv{display:flex;justify-content:flex-end}.st .st-lsel{width:100%}
  .st-pid{display:flex;align-items:center;gap:16px;padding:20px 24px;border-radius:8px;background:#f1f3f6;border:1px solid #e1e5eb}
  .st-pidi{width:40px;height:40px;border-radius:8px;background:#fff;border:1px solid #dde1e8;display:grid;place-items:center;color:#163a7f;flex:none}
  .st-secu .st-pid+.st-r{border-top:0}.st .st-so{color:#c8423b}
  @media (max-width:900px){.st-btg{grid-template-columns:repeat(2,minmax(0,1fr))}.st-li{grid-template-columns:36px minmax(0,1fr)}.st-liv{grid-column:2;justify-content:flex-start}.st-bnh{flex-wrap:wrap}}
  .st-cvg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #eceef3;border-radius:8px;overflow:hidden}
  .st-cvx{display:flex;flex-direction:column;gap:6px;padding:18px 20px;min-width:0;border:0;background:#fff;font:inherit;text-align:left;color:#111a33}.st-cvx+.st-cvx{border-left:1px solid #eceef3}
  .st-cvx.go{cursor:pointer}.st-cvx.go:hover{background:#f8f9fc}.st-cvx.go:focus-visible{outline:2px solid #4f86ef;outline-offset:-2px}
  .st-cvl{font-size:12px;color:#6d7794}.st-cvx b{font-size:16px;font-weight:500;line-height:28px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-cvx b.num{font:600 24px/28px Geist,Inter,sans-serif}
  .st-cvf{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;color:#6d7794}.st-cvx.go .st-cvf{color:#163a7f;font-weight:500}
  .st-dw2{display:flex;flex-direction:column;gap:28px;padding:4px 0 8px}
  .st-ds{display:flex;flex-direction:column;gap:12px}.st-dsh{display:flex;align-items:center;justify-content:space-between}
  .st-dl{font-size:11.5px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#6d7794}
  .st-dks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .st-dk{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:8px;background:#f6f8fc}.st-dk b{font:600 24px/1 Geist,Inter,sans-serif;color:#111a33}.st-dk span{font-size:12.5px;color:#6d7794}
  .st-dai{display:flex;gap:12px;padding:16px;border-radius:8px;background:#f4f7fd;border:1px solid #e3eaf8}
  .st-dai-i{width:32px;height:32px;border-radius:8px;background:#fff;border:1px solid #d6e1f7;display:grid;place-items:center;color:#163a7f;flex:none}
  .st-dai>div{display:flex;flex-direction:column;gap:6px;min-width:0}.st-dai b{font-size:13.5px;font-weight:600;color:#111a33}.st-dai p{margin:0;font-size:13.5px;line-height:1.55;color:#33405e}.st-dai-a{margin-top:6px}
  .st-dvs{display:flex;flex-direction:column}.st-dv{display:flex;align-items:baseline;justify-content:space-between;gap:24px;padding:12px 0;border-top:1px solid #f0f2f6;font-size:13.5px;color:#33405e}.st-dv:last-child{border-bottom:1px solid #f0f2f6}
  .st-dv b{font:600 14px Geist,Inter,sans-serif;color:#111a33;white-space:nowrap}.st-dv em{font-style:normal;color:#111a33;text-align:right}
  .st-dlc{display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:12.5px;color:#6d7794}
  .st-lnk{all:unset;cursor:pointer;font-size:12.5px;font-weight:500;color:#163a7f}.st-lnk:hover{text-decoration:underline}.st-lnk:focus-visible{outline:2px solid #4f86ef;outline-offset:2px;border-radius:4px}
  .st-dhl{padding-top:4px}
  @media (max-width:900px){.st-cvg{grid-template-columns:repeat(2,minmax(0,1fr))}.st-cvx:nth-child(3){border-left:0}.st-cvx:nth-child(n+3){border-top:1px solid #eceef3}.st-dks{grid-template-columns:1fr 1fr}}
  .st-pf{display:flex;align-items:center;gap:32px}
  .st-who{display:flex;align-items:center;gap:14px;flex:none;min-width:220px}.st-who .av{width:52px;height:52px;border-radius:50%}.st-who>div{display:flex;flex-direction:column;gap:2px}.st-who b{font-size:16px;font-weight:500;color:#111a33}.st-who span{font-size:13px;color:#6d7794}
  .st-fg{flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 24px;padding-left:32px;border-left:1px solid #f0f2f6}
  .st-f{display:flex;flex-direction:column;gap:4px;min-width:0}.st-f>span{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#6d7794}.st-f>span svg{color:#a3acc4}
  .st-f b{font-size:14px;font-weight:500;color:#111a33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st-f em{font-style:normal;font-weight:400;color:#8a93ab}
  .st-csg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  .st-cs{display:flex;flex-direction:column;gap:2px;padding:12px;border:1px solid #eceef3;border-radius:6px}.st-cs b{font-size:16px;font-weight:600;color:#14224a}.st-cs span{font-size:11.5px;color:#6d7794}
  .st-cv{display:flex;flex-direction:column;margin-top:14px}
  .st-cvr{display:grid;grid-template-columns:160px minmax(0,1fr);gap:16px;padding:12px 0;border-top:1px solid #f0f2f6}
  .st-cvc{display:flex;flex-direction:column;gap:2px}.st-cvc b{font-size:14px;font-weight:500}.st-cvc span{font-size:12px;color:#6d7794}
  .st-cvs{display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start}
  .st-pl{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border:1px solid #e3e7ef;border-radius:6px;background:#fafbfc;font-size:12.5px;font-weight:500;color:#33405e;white-space:nowrap}.st-pl em{font-style:normal;font-weight:400;color:#8a93ab}
  .st .st-sel{width:128px}
  .st-note{margin-top:-4px}
  .st-rtb{display:flex;margin-bottom:12px}.st-sr{display:flex;align-items:center;gap:8px;width:320px;max-width:100%;height:36px;padding:0 12px;box-sizing:border-box;border:1px solid #e3e7ef;border-radius:8px;background:#fff;cursor:text}.st-sr:focus-within{border-color:#8fb0e8;box-shadow:0 0 0 3px rgba(22,58,127,.08)}.st-sr svg{flex:none;color:#6b7385}.st-sr input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:13px;color:#14224a}.st-sr input::placeholder{color:#8a93ab}.st .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .st-pgs{display:flex;flex-direction:column;border:1px solid #eceef3;border-radius:8px;overflow:hidden}
  .st-pg+.st-pg{border-top:1px solid #eceef3}
  .st-pgh{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;border:0;background:#fff;font:inherit;text-align:left;cursor:pointer;color:#14224a}.st-pgh:hover{background:#f8f9fc}.st-pgh>b{flex:1;font-size:14px;font-weight:500}.st-pgh>svg{color:#6d7794}.st-pgc{font-size:12.5px;color:#6d7794}
  .st-pgh:focus-visible,.st-rr:focus-visible{outline:2px solid #4f86ef;outline-offset:-2px}
  .st-rl{border-top:1px solid #f0f2f6}
  .st-rh,.st-rr{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) 190px 150px;align-items:center;gap:16px;padding:0 16px}
  .st-rh{height:34px;background:#f4f6fa;font-size:11.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#6d7794}
  .st-rr{padding-top:12px;padding-bottom:12px;border-top:1px solid #f0f2f6;cursor:pointer}.st-rr:hover{background:#f8f9fc}
  .st-rn{display:flex;flex-direction:column;gap:2px;min-width:0}.st-rn b{font-size:13.5px;font-weight:500;color:#14224a}.st-rn em{font-style:normal;font-size:12.5px;color:#6d7794;line-height:1.4}
  .st-rv{font-size:13.5px;color:#14224a;font-family:Geist,Inter,sans-serif;font-variant-numeric:tabular-nums}.st-rs{font-size:12.5px;color:#6d7794}
  .st-ra{display:flex;justify-content:flex-end}
  .st-pend{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;border:1px solid #f5dcb0;background:#fffaf2;font-size:12px;font-weight:500;color:#a35a00}
  .st-un{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;border:1px solid #f5dcb0;background:#fffaf2;font-size:11px;font-weight:500;color:#a35a00;vertical-align:1px}
  .st-empty{padding:24px}
  .st-dw{display:flex;flex-direction:column;gap:20px}.st-dw .kv{grid-template-columns:130px minmax(0,1fr);gap:10px 16px;font-size:13.5px}.st-dw .kv dt{font-weight:400;color:#6d7794;font-size:13px}.st-dw .kv dd b{font-weight:600}
  .st-in{display:flex;align-items:center;gap:8px}.st-in .inp{max-width:160px}.st-in span{font-size:13px;color:#6d7794}.st-tm{max-width:160px}
  .st-cf{display:flex;flex-direction:column;gap:12px}
  .st-cfr{display:grid;grid-template-columns:minmax(0,1fr) auto 16px auto;align-items:center;gap:10px;padding:10px 12px;border:1px solid #eceef3;border-radius:6px;font-size:13.5px}.st-cfr span{color:#6d7794}.st-cfr b{font-weight:500;color:#6d7794;text-decoration-line:line-through!important}.st-cfr b.new{color:#14224a;font-weight:600;text-decoration-line:none!important}.st-cfr svg{color:#8a93ab}
  .st-cfm{font-size:13px;color:#33405e}
  .st-sec{display:flex;flex-direction:column;gap:12px;margin-top:8px}.st-sh h3{margin:0;font-size:18px;font-weight:500;color:#111a33;letter-spacing:-.01em}
  .st-kg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
  .st .st-kc{margin:0;font:inherit;text-align:left;color:inherit;width:100%;min-width:0}
  .st button.st-kc{cursor:pointer}.st button.st-kc:hover{border-color:#c9d6f2;box-shadow:0 6px 18px -12px rgba(20,34,74,.35)}.st button.st-kc:focus-visible{outline:2px solid #4f86ef;outline-offset:2px}
  .st .st-kc .c5-pace span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .st-ro{display:flex;flex-direction:column;gap:3px}.st-ro span{font-size:12px;color:#6d7794}.st-ro b{font-size:14px;font-weight:500;color:#111a33}
  .st-rog{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:12px 14px;border-radius:8px;background:#f7f8fb}
  .modal.wide:has(.st-x){width:min(980px,calc(100vw - 48px))}
  .st-x{display:flex;flex-direction:column}
  .st-xr{display:grid;align-items:center;gap:16px;padding:12px 4px;border-bottom:1px solid #f1f3f7}
  .st-x4 .st-xr{grid-template-columns:minmax(0,1.6fr) 100px 70px 170px 150px}.st-x5 .st-xr{grid-template-columns:minmax(0,1.4fr) 70px 170px 150px 90px}.st-x6 .st-xr{grid-template-columns:minmax(0,1.4fr) 110px 170px 150px 120px}
  .st-xr.hd{padding:0 4px 8px;font-size:11.5px;font-weight:500;color:#6d7794;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid #eef0f4}
  .st-xr.go{cursor:pointer}.st-xr.go:hover{background:#f8faff}.st-xr.go:focus-visible{outline:2px solid #4f86ef;outline-offset:-2px}
  .st-xg{display:flex;align-items:baseline;gap:8px;padding:16px 4px 6px}.st-xg b{font-size:13px;font-weight:600;color:#111a33}.st-xg span{font-size:12px;color:#6d7794}
  .st-xw{display:flex;flex-direction:column;gap:2px;min-width:0}.st-xw b{font-size:13.5px;font-weight:500;color:#111a33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.st-xw small{font-size:12px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .st-xwho{display:flex;align-items:center;gap:10px;min-width:0}
  .st-xn{display:flex;flex-direction:column;gap:4px;font-variant-numeric:tabular-nums}.st-xn b{font-size:13px;font-weight:600;color:#111a33;font-family:Geist,Inter,sans-serif}.st-xn b.neg{color:#c8423b}.st-xn small{font-size:12px;color:#6d7794}
  .st-xb{display:block;height:4px;width:90px;border-radius:99px;background:#eef0f4;overflow:hidden}.st-xb>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#9db7ec,#3d63b8)}
  .st-chip{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border-radius:6px;border:1px solid #e3e7ef;background:#fafbfc;font-size:12px;font-weight:500;color:#33405e;white-space:nowrap}.st-chip::before{content:'';width:6px;height:6px;border-radius:50%;background:#a3acc4}
  .st-chip.ok{color:#0b7a47;background:#f6fdf9;border-color:#bfe5cf}.st-chip.ok::before{background:#17895c}.st-chip.ap{color:#a35a00;background:#fffaf2;border-color:#f5dcb0}.st-chip.ap::before{background:#e8833a}.st-chip.no{color:#b42318;background:#fffbfa;border-color:#fecdca}.st-chip.no::before{background:#c0322a}
  @media (max-width:1100px){.st-kg{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .st .st-sec{margin-top:0;gap:16px}
  .st-sh{display:flex;flex-direction:column;gap:6px}.st-sh p{margin:0;font-size:13px;line-height:1.5;color:#6d7794}
  .st .st-l{gap:4px}.st .st-l b,.st .st-l label{font-size:14px;font-weight:500;color:#111a33}.st .st-l span{font-size:13px;line-height:1.5;color:#6d7794}
  .st .st-cvl,.st .st-bt>span{font-size:12.5px;color:#6d7794}.st .st-cvx b{font-size:16px;font-weight:500}.st .st-cvx b.num{font:600 22px/28px Geist,Inter,sans-serif}.st .st-bt b{font-size:14px}
  .st .st-bnn b{font-size:22px;font-weight:600}.st .st-bnn span{font-size:14px;color:#6d7794}
  .st .st-dd{width:200px}
  .st-box{background:#fff;border:1px solid #e8ebf1;border-radius:8px}
  .st-pr{display:flex;align-items:center;gap:24px;padding:20px 24px}.st-pr+.st-pr{border-top:1px solid #f0f2f6}.st-prv{flex:none;display:flex}
  .st-dev{display:flex;align-items:center;gap:24px;padding:16px 20px}
  .st .st-bnb{position:relative;height:96px;background:linear-gradient(110deg,#dbe6fb 0%,#e7e1fa 55%,#fbe9d6 100%);border-bottom:1px solid #e6e9f2}
  .st .st-bnh{position:relative;z-index:1;margin-top:0;padding-top:16px;gap:24px}.st .st-bna{width:104px;height:104px;margin-top:-68px;align-self:flex-start}.st .st-bnn{padding-bottom:6px;gap:4px}
  .st .st-bne{position:absolute;top:16px;right:20px}
  .st .st-cvx{gap:8px;padding:20px 24px}
  .st-rt{background:#fff;border:1px solid #e8ebf1;border-radius:8px;overflow:hidden}
  .st .st-rt .st-rh,.st .st-rt .st-rr{grid-template-columns:150px minmax(0,1.7fr) minmax(0,1fr) minmax(0,1fr) 150px}
  .st .st-rt .st-rh{height:40px}.st .st-rt .st-rr{padding-top:14px;padding-bottom:14px}.st-ra{display:flex;justify-content:flex-end}
  .st-rc{font-size:13px;color:#33405e}
  @media (max-width:1100px){.st .st-rt .st-rh,.st .st-rt .st-rr{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) 140px}.st-rt .st-rc,.st-rt .st-rh>span:first-child,.st-rt .st-rs,.st-rt .st-rh>span:nth-child(4){display:none}.st-pr{flex-wrap:wrap}}
  /* consistency with Command Centre / My Team cards: 8px radius, #e8ebf1 border, soft card shadow, #14224a headings */
  .st .st-box,.st .st-rt,.st .cc5.st-bn,.st .st-pid{border-color:#e8ebf1;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 16px -8px rgba(16,24,40,.1)}
  .st .st-sh h3{color:#14224a;letter-spacing:-.012em}
  .st-two{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,7fr);gap:24px;align-items:stretch}
  .st-two>.st-sec{min-width:0}.st-two>.st-sec>.st-kg2,.st-two>.st-sec>.st-box{flex:1}
  .st-kg2{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:16px}
  .st .st-kg2 .st-kc{display:flex;flex-direction:column;gap:14px;padding:16px;justify-content:flex-start}
  .st .st-kg2 .c5-kh{gap:8px}.st .st-kg2 .c5-kh>span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.st .st-kg2 .c5-ic{width:28px;height:28px;flex:none;border-radius:8px}.st .st-kg2 .c5-ic svg{width:15px;height:15px}
  .st .st-kg2 .c5-hero b{font-size:28px}
  .st-kf{font-size:13px;color:#6d7794;margin-top:-8px}
  .st-two .st-box{display:flex;flex-direction:column}.st-two .st-pr{flex:1}
  @media (max-width:1100px){.st-two{grid-template-columns:1fr}}
  .st-cg{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;position:relative;background:#fff;border:1px solid #e8ebf1;border-radius:8px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 16px -8px rgba(16,24,40,.1)}
  .st-cg::before{content:"";position:absolute;left:50%;top:16px;bottom:16px;width:1px;background:#eceef3}
  .st-cg::after{content:"";position:absolute;top:50%;left:16px;right:16px;height:1px;background:#eceef3}
  .st-cc{display:flex;flex-direction:column;justify-content:flex-start;gap:10px;padding:24px;min-width:0;border:0;background:none;font:inherit;text-align:left;color:#111a33;position:relative;z-index:1;border-radius:8px}
  .st-cc.go{cursor:pointer}.st-cc.go:hover{background:#f8f9fc}.st-cc.go:focus-visible{outline:2px solid #4f86ef;outline-offset:-4px}
  .st-ccl{font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#5b6478}.st-cc b{font:600 28px/1 Geist,Inter,sans-serif;color:#111a33}.st-ccf{font-size:13px;color:#6d7794}
  .st .st-pid{background:#fff}.st .st-pidi{background:#f2f4f8;border-color:#e3e7ef;color:#33405e}
  .st .st-rtb{justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:0}
  .st-chps{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-left:auto}
  .st-chp{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border:1px solid #e3e7ef;border-radius:99px;background:#fff;font:500 13px Inter,sans-serif;color:#33405e;cursor:pointer}.st-chp:hover{border-color:#c9d3ea}
  .st-chp i{width:8px;height:8px;border-radius:50%}.st-chp em{font-style:normal;font:600 12px Geist,Inter,sans-serif;color:#6d7794}
  .st-chp.on{background:#14224a;border-color:#14224a;color:#fff}.st-chp.on em{color:#c9d3ea}.st-chp:focus-visible{outline:2px solid #4f86ef;outline-offset:2px}
  .st-tag{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}.st-tag i{width:6px;height:6px;border-radius:50%;background:currentColor}
  .st .st-rt .st-rh,.st .st-rt .st-rr{grid-template-columns:160px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) 110px}
  .st .st-rt .st-rr{padding-top:12px;padding-bottom:12px}
  @media (max-width:760px){.st-x .st-xr{grid-template-columns:minmax(0,1fr) auto!important}.st-x .st-xr>*:nth-child(n+3){display:none}.st-rog{grid-template-columns:1fr}}
  body.pfx-noai .hm-ais,body.pfx-noai .in2-d1,body.pfx-noai .in2-sai,body.pfx-noai .cpx-rai,body.pfx-noai .bx-lai,body.pfx-noai .ng-ai{display:none!important}
  @media (max-width:1100px){.st-pf{flex-direction:column;align-items:flex-start;gap:18px}.st-fg{padding-left:0;border-left:0;width:100%}}
  @media (max-width:760px){.st-fg{grid-template-columns:repeat(2,minmax(0,1fr))}.st-csg{grid-template-columns:repeat(2,minmax(0,1fr))}.st-r{flex-wrap:wrap}.st-cvr{grid-template-columns:1fr}.st-rh{display:none}.st-rr{grid-template-columns:1fr auto}.st-rv{grid-column:1}.st .st-seg{flex-wrap:wrap}}
  `);
})();

/* 24 Nov user: Settings follows the My Team design system (design-system.md §6.69) · flat cards, one border shade,
   the profile banner in the plain brand tint (not the AI purple-to-peach), name 18 / 500, the category filter as the
   standard toggle (light blue chosen option), and "+ Add email" as a secondary button, not a text link. */
(function () { const P = window.P; if (!P || !P.css) return; P.css(`
  .st-box,.st .st-rt,.st .cc5.st-bn,.st .st-pid,.st-bn,.st .cc5{box-shadow:none!important}
  .st-pid,.st-pidi,.st-bnb{border-color:#e8ebf1!important}
  .st-bnb{background:#eef3fd!important}
  .st-bnn b{font-size:18px!important;font-weight:500!important;letter-spacing:-.012em!important;color:#14224a!important}
  .st-chps{flex-wrap:wrap;gap:2px!important;padding:3px;background:#fff;border:1px solid #e6e9ef;border-radius:12px;flex:none}
  .st-chp{height:28px!important;padding:0 12px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:#3a4256!important;font:500 13px Inter,sans-serif!important}
  .st-chp:hover{background:#f5f7fc!important}
  .st-chp.on{background:#edf2fc!important;color:#1d4590!important;font-weight:600!important}
  .st-chp.on em{color:#1d4590!important}
  .st-add{all:unset;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;box-sizing:border-box;border:1px solid #e1e3e8;border-radius:8px;background:radial-gradient(120% 170% at 50% 50%,#fff 0%,#f4f5f7 55%,#e4e6ea 100%);font:600 13px Inter,sans-serif;color:#111318;cursor:pointer}
  .st-add:hover{text-decoration:none!important;filter:brightness(.975)}
`); })();
