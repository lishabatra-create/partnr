/* Settings, My profile (with the activity log) and the profile menu (21 Dec 2026).
   User: Settings has three tabs (Preferences, Rules & Alerts, Approvals); everything about the person moves to the profile menu.
   Look: Figma "Partnr dashboard design system" (SwB1ooWuOqMmuA2KBj6XiK) · css/account.css. Data and save handlers stay in mod-settings.js (P.acct).
   Routes: #/admin?s=prefs|rules|approvals · #/profile. The activity log is a card on My profile, so old links #/activity, #/admin?s=account and ?s=log all open it. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc, K = P.acct; if (!K) return;
  const M = D.manager, S = P.S.st;
  const ic = (n, s = 16) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px" `);
  const OUT = '<svg style="width:20px;height:20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>';
  const isVP = () => !!(P.role && P.role() === 'vp');
  const VPN = { name: (M.vp || {}).name || 'VP of Sales', role: 'VP of Sales', phone: '98110 20001' };
  const CMT = 'Cluster Man\u2060ager'; // the word joiner keeps P.term from shortening the role

  /* ---------- parts (one per Figma component) ---------- */
  const btn = (l, attrs, o = {}) => `<button type="button" class="pd-btn ${o.t || 'sec'} ${o.sm ? 'sm' : ''}" ${attrs}>${o.i ? ic(o.i, 20) : ''}<span>${l}</span></button>`;
  const card = (o) => `<section class="pd-card ${o.flush ? 'flush' : ''}" ${o.id ? `id="${o.id}"` : ''}><div class="pd-ch"><div class="pd-ct"><div class="pd-h" role="heading" aria-level="2">${o.t}</div>${o.sub ? `<div class="pd-sub">${o.sub}</div>` : ''}</div>${o.acts ? `<div class="pd-acts">${o.acts}</div>` : ''}</div>${o.body}</section>`;
  const row = (l, d, v) => `<div class="pd-row"><div class="pd-rl"><b>${l}</b>${d ? `<span>${d}</span>` : ''}</div><div class="pd-rv">${v}</div></div>`;
  const det = (l, v, num) => `<div class="pd-det"><span>${l}</span><b class="${num ? 'pd-num' : ''}">${v}</b></div>`;
  const dd = (ch, cur, opts, lab) => `<select class="pd-sel" data-ch="${ch}" aria-label="${esc(lab)}">${opts.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const sw = (on, act, lab) => `<button type="button" class="pd-sw ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${esc(lab)}" data-act="${act}" data-v="${on ? 'off' : 'on'}"><i></i></button>`;
  const person = (name, photo, sub, right) => `<div class="pd-per">${P.av(name, photo, 'pd-av')}<div class="pd-rl"><b>${esc(name)}</b><span>${sub}</span></div>${right || ''}</div>`;
  const grpOpen = (id) => !(S.shut || {})[id];
  const grpRow = (id, name, n, cols) => `<tr class="pd-gh"><th colspan="${cols}" scope="rowgroup"><button type="button" id="${id}" data-act="pdGrp" data-id="${id}" aria-expanded="${grpOpen(id)}">${ic(grpOpen(id) ? 'down' : 'right', 16)}<b>${esc(name)}</b><span>${n}</span></button></th></tr>`; // Figma: Table group row, Dot off
  const page = (h) => `<div class="pd">${h}</div>`;

  /* ================= Settings ================= */
  const TABS = [['prefs', 'Preferences'], ['rules', 'Rules & Alerts'], ['approvals', 'Approvals']];
  const tl = (v) => { const [h, m] = v.split(':').map(Number); return `${h > 12 ? h - 12 : h}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`; };
  const hrs = (from, to, cur) => { const o = []; for (let h = 5; h <= 23; h++) for (const m of ['00', '30']) { const v = `${String(h).padStart(2, '0')}:${m}`; if (v >= from && v <= to) o.push(v); } if (cur && !o.includes(cur)) o.push(cur); return o.sort().map((v) => [v, tl(v)]); };

  function prefs() {
    const R = P.prefs(), q = R.quiet;
    return card({ t: 'Language', body: row('Dashboard language', 'Also used for AI insights', dd('stLang', R.lang, [['en', 'English'], ['hi', 'Hindi']], 'Dashboard language')) })
      + card({ t: 'Notifications', body: row('Quiet hours', q.on ? 'Paused between these times' : 'Notifications can reach you any time', `${q.on ? `<span class="pd-tm">${dd('stQf', q.from, hrs('05:00', '23:30', q.from), 'Quiet hours from')}<span>to</span>${dd('stQt', q.to, hrs('05:00', '23:30', q.to), 'Quiet hours until')}</span>` : ''}${sw(q.on, 'stQuiet', 'Quiet hours')}`)
        + row('Morning summary', 'Before the 8:30 stand-up', dd('stSumAm', R.sumAm, hrs('05:00', '08:30', R.sumAm), 'Morning summary time'))
        + row('End of day summary', 'How the day closed', dd('stSumPm', R.sumPm, hrs('17:00', '23:30', R.sumPm), 'End of day summary time')) });
  }

  const TRIG = {
    idle: ['SE is nudged after {idle_sys_h} without a visit', 'You are alerted if still idle {idle_cm_h} later'],
    punch: ['Late: checks in after {reporting_time}', 'Missing: no check-in {nci_after_min} after that'],
    chk: ['{rand_checks_day} a day, at random times'],
    fvisit: ['First visit starts after {late_first_visit}'],
    driveby: ['Visit is {short_visit}', 'Or check-in is over {geofence_m} from the customer', 'You are alerted when drive-bys pass {driveby_pct}'],
    pace: ['Far behind: below {bucket_red_below} of target pace', 'On track: {bucket_green_from} of target pace or more'],
    zero: ['No orders by {zero_orders_after}'],
    behind: ['Below {pip_pct} of target {pip_flag_wk} in a row'],
    gate: ['Below {gate_risk_pct} with {gate_risk_days} left in the month'],
    lapse: ['No order for {inactive_days}'],
    hvrisk: ['Orders drop by {hv_drop_pct}', 'Or no order for {hv_quiet_days}'],
    complaint: ['Complaint is still open after {complaint_open_h}'],
    cancel: ['Over {esc_cancel_pct} of orders cancelled in 7 days', 'Or {esc_cancel_n} cancellations in 7 days'],
    returns: ['Dark store: returns above {high_returns_pct} of GMV', 'SE: return rate above {high_returns_se}'],
    noack: ['No response from the SE in {nudge_ack_min}'],
    ainudge: ['Drafted nudges are {system_nudges}'],
  };
  function rules() {
    // each trigger is one short sentence with its value in bold; {id} is the live value from the rule settings
    const val = (id) => { const t = P.CFG[id] ? String(P.cfgFmt(id)) : 'not set'; return `<b>${esc(t.replace(/^([\d.]+) h$/, (m, n) => `${n} hour${n === '1' ? '' : 's'}`).replace(/^([\d.]+) min$/, '$1 minutes').replace(/^Under/, 'under').replace(/^Send/, 'sent').replace(/^Suggest.*/, 'held for your review'))}</b>`; };
    const say = (r) => (TRIG[r.id] || r.params.map((x) => `${x[3]} {${x[0]}}`)).map((l) => `<div class="pd-trg">${esc(l).replace(/\{(\w+)\}/g, (m, id) => val(id))}</div>`).join('');
    const groups = K.RULES.reduce((a, r) => { const g = a.find((x) => x[0] === r.g); if (g) g[2].push(r); else a.push([r.g, r.gl, [r]]); return a; }, []);
    const body = groups.map(([g, l, rs]) => `<tbody>${grpRow('pd-g-rules-' + g, l, rs.length, 3)}${!grpOpen('pd-g-rules-' + g) ? '' : rs.map((r) => `<tr><td><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></td><td>${say(r)}</td><td>${esc(r.you)}</td></tr>`).join('')}</tbody>`).join('');
    return card({ flush: 1, t: 'What triggers an alert', sub: 'Set centrally for all clusters. You can view them here.', body: `<div class="pd-tw"><table class="pd-t pd-t-rules"><thead><tr><th scope="col">Rule</th><th scope="col">Trigger</th><th scope="col">When you see it</th></tr></thead>${body}</table></div>` });
  }

  const cms = () => { try { return P.vpData({ all: true }).rows.filter((r) => r.cm !== M.name).map((r) => ({ id: r.id, name: r.cm, sub: r.name })); } catch (e) { return []; } };
  const dayL = (s) => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? esc(s) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/ /g, '\u00a0'); };
  const NEED = [['Local incentive drive', 'A new incentive for your cluster'], ['Target change', 'For a city or a dark store'], ['Rule change', 'Any trigger in Rules & Alerts'], ['Campaign request', 'A new campaign or offer'], ['Payout dispute', 'After your first review'], ['Discount or budget', 'Anything that needs extra spend']];
  function approvals() {
    const dg = P.prefs().deleg; const to = dg && (cms().find((x) => x.id === dg.to) || { name: dg.to, sub: '' });
    const away = to ? person(to.name, null, `${to.sub ? esc(to.sub) + ' · ' : ''}${dayL(dg.from)} to ${dayL(dg.to2)}`, `<div class="pd-acts">${btn('Change', 'data-act="modal" data-n="stDelegM"', { sm: 1 })}${btn('Stop', 'data-act="stDelegOff"', { sm: 1 })}</div>`)
      : `<div class="pd-per"><span class="pd-ico">${ic('users', 16)}</span><div class="pd-rl"><b>No one selected</b><span>Your approvals stay with you while you are away</span></div>${btn('Choose a CM', 'data-act="modal" data-n="stDelegM"', { sm: 1 })}</div>`;
    return card({ t: 'While you are away', sub: 'Another CM can approve leave and other requests for you.', body: away })
      + card({ flush: 1, t: 'What needs approval from the VP', sub: `These go to ${esc(VPN.name)}, ${VPN.role}, before they take effect.`, body: `<div class="pd-tw"><table class="pd-t"><thead><tr><th scope="col">Request</th><th scope="col">What it covers</th></tr></thead><tbody>${NEED.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table></div>` });
  }

  P.settingsView = (Rt) => {
    const s = (Rt.q || {}).s; const old = { account: '#/profile', log: '#/profile' }[s];
    if (old) { setTimeout(() => { if (P.R && P.R.name === 'admin') P.go(old); }, 0); return page(''); } // old links
    const t = TABS.some((x) => x[0] === s) ? s : 'prefs';
    return page(`<nav class="pd-tabs" role="tablist" aria-label="Settings">${TABS.map(([id, l]) => `<a role="tab" data-name="1" class="${id === t ? 'on' : ''}" aria-selected="${id === t}" href="#/admin?s=${id}">${l}</a>`).join('')}</nav><div class="pd-col">${{ prefs, rules, approvals }[t]()}</div>`);
  };

  // same fields and save handler as before; the list holds the other CMs (it used to offer the National Head, a level that does not exist)
  P.modals.stDelegM = () => { const dg = P.prefs().deleg || {}; const f = (id, l, h) => `<div class="pd-fld"><label for="${id}">${l}</label>${h}</div>`;
    return { title: 'Choose a CM', sub: 'Approvals that need you go to this CM between these dates. You still see them.',
      body: `<div class="pd-form">${f('st-dt', 'Send my approvals to', `<select class="pd-sel" id="st-dt" name="to" style="width:100%">${cms().map((c) => `<option value="${esc(c.id)}" ${dg.to === c.id ? 'selected' : ''}>${esc(c.name)} · ${esc(c.sub)}</option>`).join('')}</select>`)}<div class="pd-two">${f('st-df', 'From', `<input class="pd-in" id="st-df" name="from" type="date" value="${esc(dg.from || '')}">`)}${f('st-du', 'Until', `<input class="pd-in" id="st-du" name="to2" type="date" value="${esc(dg.to2 || '')}">`)}</div></div>`,
      foot: `<span class="sp"></span>${btn('Cancel', 'data-act="close" data-w="modal"')}${btn('Save', 'data-act="stDelegSave"', { t: 'pri' })}` }; };

  /* ================= My profile ================= */
  function profile() {
    if (isVP()) { setTimeout(() => { if (P.R && P.R.name === 'profile' && isVP()) P.go('#/admin'); }, 0); return page(''); } // this page is the CM's; the VP's details stay in VP Settings
    const c = P.prefs().contact, C = K.cov(), cl = C.cl[0] || {}; const clN = `${esc(String(cl.full || '').split(' · ')[1] || '')} cluster (${esc(cl.name || '')})`;
    const kpi = (k, l, v, i) => `<button type="button" class="pd-kpi" data-act="modal" data-n="stCovM" data-k="${k}" aria-haspopup="dialog"><span class="pd-kh"><span>${l}</span><i>${ic(i, 16)}</i></span><b class="pd-num">${v}</b><span class="pd-kl">View all</span></button>`;
    return page(`<section class="pd-top"><div class="pd-ban" aria-hidden="true"></div><div class="pd-tb"><div class="pd-who">${P.av(M.name, M.photo, 'pd-avl')}<div><div class="pd-nm" role="heading" aria-level="2">${esc(K.nameOf())}</div><div class="pd-ro">${CMT} · ${clN}</div></div></div>${btn('Edit', 'data-act="modal" data-n="stContact"')}</div></section>
      <div class="pd-split"><div class="pd-col">
        ${card({ t: 'Your details', body: `<div class="pd-dets one">${det('Employee ID', esc(M.id), 1)}${det('Phone', c.phone ? esc(c.phone) : 'Not added', 1)}${det('Email', esc(c.email || M.email || 'Not added'))}</div>` })}
        ${card({ t: 'Reports to', body: `${person(VPN.name, null, VPN.role)}<div class="pd-dets one">${det('Phone', VPN.phone, 1)}</div>` })}
      </div><div class="pd-col">
        ${card({ t: 'Your coverage', body: `<div class="pd-kg">${kpi('cities', 'Cities', C.cities.length, 'pin')}${kpi('stores', 'Dark stores', C.stores.length, 'store')}${kpi('ses', 'SEs', P.num(C.ses.length), 'users')}</div>` })}
        ${logCard()}
      </div></div>`);
  }
  P.route('profile', { title: 'My profile', noFilters: true, crumbs: () => [['My profile']], render: profile });

  /* ---------- coverage pop-ups: Figma "Table" (Used for=In a pop-up) with "Table group row". Read-only; an SE row opens that SE ---------- */
  const CB = { pos: 'ok', warn: 'ap', crit: 'no' };
  const two = (a, b) => `<b>${esc(a)}</b><span>${esc(b)}</span>`;
  const nCell = (n, bad) => `<b class="pd-num${bad ? ' bad' : ''}">${P.num(n)}</b>`;
  const covT = (k, title, heads, groups) => ({ wide: 1, title, body: `<table class="pd-cov"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>${groups.map((g) => { const id = `pd-g-${k}-${g.id}`, open = grpOpen(id);
    return `<tbody>${g.id ? grpRow(id, g.name, g.rows.length, heads.length) : ''}${!g.id || open ? g.rows.join('') : ''}</tbody>`; }).join('')}</table>` });
  P.A.pdGrp = (d) => { S.shut = S.shut || {}; S.shut[d.id] = !S.shut[d.id]; };
  P.modals.stCovM = (m) => { const C = K.cov(); const city = (id) => (D.cities.find((x) => x.id === id) || {}).name || id; const inS = (id) => C.ses.filter((s) => s.store === id); const nm = (st) => st.short || st.name;
    if (m.k === 'cities') { const rows = C.cities.map((ct) => { const ss = C.stores.filter((s) => s.city === ct.id); const xs = C.ses.filter((s) => ss.some((st) => st.id === s.store)); return { ct, ss, xs, g: K.mtd(xs).g }; }).sort((a, b) => b.g - a.g);
      return covT('cities', `${rows.length} cities`, ['City', 'Dark stores', 'SEs'], [{ rows: rows.map((r) => `<tr><td>${two(r.ct.name, r.ss.map(nm).join(', '))}</td><td>${nCell(r.ss.length)}</td><td>${nCell(r.xs.length)}</td></tr>`) }]); }
    if (m.k === 'stores') return covT('stores', `${C.stores.length} dark stores`, ['Dark store', 'SEs', 'Far behind'], C.cities.map((ct) => ({ id: ct.id, name: ct.name, rows: C.stores.filter((s) => s.city === ct.id).map((st) => { const xs = inS(st.id), far = xs.filter((s) => s.band === 'red').length; return `<tr><td>${two(nm(st), st.id)}</td><td>${nCell(xs.length)}</td><td>${nCell(far, far > 0)}</td></tr>`; }) })).filter((g) => g.rows.length));
    return covT('ses', `${P.num(C.ses.length)} SEs`, ['SE', 'Cohort', 'Status'], C.stores.map((st) => ({ id: st.id, name: nm(st).startsWith(city(st.city)) ? nm(st) : `${nm(st)}, ${city(st.city)}`, rows: inS(st.id).sort((a, b) => (K.mtd([a]).a || 0) - (K.mtd([b]).a || 0)).map((s) => { const b = (P.BAND || {})[s.band] || [s.band, '']; const go = `data-act="stGo" data-href="${esc(P.L.se(s.id))}"`;
      return `<tr class="go" ${go}><td><div class="pd-cw">${P.av(s.name, s.photo, 'sm')}<div class="pd-rl"><a href="${esc(P.L.se(s.id))}" ${go}>${esc(s.name)}</a><span>${esc(s.id)}</span></div></div></td><td>${P.cohort(s.cohort)}</td><td><span class="st-chip ${CB[b[1]] || ''}">${esc(b[0])}</span></td></tr>`; }) })).filter((g) => g.rows.length)); };

  P.modals.stContact = () => { const c = P.prefs().contact; const f = (id, l, a) => `<div class="pd-fld"><label for="${id}">${l}</label><input class="pd-in" id="${id}" ${a}></div>`;
    return { title: 'Edit your details', sub: 'Your employee ID, role and reporting line are set by your organisation.',
      body: `<div class="pd-form">${f('st-nm', 'Name', `name="name" autocomplete="name" value="${esc(K.nameOf())}"`)}<div class="pd-two">${f('st-ph', 'Phone', `name="phone" inputmode="tel" autocomplete="tel" value="${esc(c.phone)}"`)}${f('st-em', 'Email', `name="email" type="email" autocomplete="email" placeholder="name@company.com" value="${esc(c.email || M.email || '')}"`)}</div></div>`,
      foot: `<span class="sp"></span>${btn('Cancel', 'data-act="close" data-w="modal"')}${btn('Save', 'data-act="stContactSave"', { t: 'pri' })}` }; };

  /* ================= Activity log: a card on My profile (the CM's own actions) ================= */
  const LT = [['all', 'All activity'], ['nudge', 'Nudges sent'], ['decision', 'Decisions'], ['request', 'Requests'], ['setting', 'Settings changes']];
  const PER = 10;
  const when = (at) => { const min = Math.max(1, Math.round((Date.now() - at) / 60000)); if (min < 60) return `${min} min ago`; if (min < 1440) return `${Math.round(min / 60)} h ago`;
    return new Date(D.now.getTime() - min * 60000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }; // dates count back from the demo day, not the real one
  function logCard() {
    const ty = S.lt || 'all'; const xs = K.logRows().filter((x) => ty === 'all' || x.type === ty);
    const pages = Math.max(1, Math.ceil(xs.length / PER)); const pg = S.lp = Math.min(Math.max(0, S.lp || 0), pages - 1); const vis = xs.slice(pg * PER, pg * PER + PER);
    const nav = (d, l, i, off) => `<button type="button" class="pd-ib" data-act="pdLogPg" data-v="${d}" aria-label="${l}" ${off ? 'disabled' : ''}>${ic(i, 16)}</button>`;
    const body = vis.length ? `<ul class="pd-log">${vis.map((r) => `<li><div class="pd-rl"><b>${esc(r.t)}</b>${r.d ? `<span>${esc(r.d)}</span>` : ''}</div><span class="pd-when">${when(r.at)}</span></li>`).join('')}</ul>
      <div class="pd-tf"><span class="pd-num">${pg * PER + 1}–${pg * PER + vis.length} of ${xs.length}</span><span class="pd-acts">${nav(-1, 'Previous page', 'left', pg === 0)}${nav(1, 'Next page', 'right', pg >= pages - 1)}</span></div>`
      : '<div class="pd-empty"><b>Nothing here yet</b><span>What you send, decide and change shows here.</span></div>';
    return card({ flush: 1, id: 'pd-log', t: 'Activity log', sub: 'What you sent, decided and changed', acts: dd('pdLogT', ty, LT, 'Show'), body });
  }
  P.C.pdLogT = (v) => { S.lt = v; S.lp = 0; };
  P.A.pdLogPg = (d) => { S.lp = (S.lp || 0) + (+d.v); };
  P.route('activity', { title: 'Activity log', noFilters: true, crumbs: () => [['Activity log']], render: () => { setTimeout(() => { if (P.R && P.R.name === 'activity') P.go('#/profile'); }, 0); return page(''); } }); // old links

  /* ================= Help ================= */
  P.modals.pdHelp = () => ({ title: 'Help', body: `<div class="pd-help">${[['sparkle', 'What’s new', 'Changes in the latest release'], ['phone', 'Contact support', 'Call or message the Partnr team']].map(([i, t, d]) => `<button type="button" class="pd-hr" data-act="toast" data-msg="${t} (prototype)"><span class="pd-ico">${ic(i, 16)}</span><span class="pd-rl"><b>${t}</b><span>${d}</span></span>${ic('right', 16)}</button>`).join('')}</div>` });

  /* ================= Profile menu (Figma: Final · Components, "Profile menu") ================= */
  P.meMenu = (vpName) => { const cur = P.R && P.R.name, role = 'cm'; // CM only; the VP keeps the menu in mod-vp.js
    const it = (l, i, a, on) => `<button type="button" class="pd-mi ${on ? 'on' : ''}" role="menuitem" ${a}>${ic(i, 20)}<span>${l}</span></button>`;
    const go = (l, i, name) => it(l, i, `data-act="pdGo" data-href="#/${name}"${cur === name ? ' aria-current="page"' : ''}`, cur === name);
    const opt = (v, l, sub) => `<button type="button" class="pd-mi two ${role === v ? 'on' : ''}" role="menuitemradio" aria-checked="${role === v}" data-act="vpRole" data-v="${v}"><span class="pd-rl"><b>${l}</b><span>${sub}</span></span>${role === v ? ic('check', 16) : ''}</button>`;
    return `<div class="pop up pd-menu" role="menu" aria-label="Profile" data-stop="1">
      <div class="pd-mh">${P.av(M.name, M.photo, 'pd-av')}<div class="pd-rl"><b>${esc(K.nameOf())}</b><span>CM · NC1 (North)</span></div></div><div class="pd-ms"></div>
      ${go('My profile', 'user', 'profile')}${it('Help', 'info', 'data-act="pdHelpOpen"')}
      <div class="pd-ms"></div><div class="pd-ml">Switch view</div>${opt('cm', 'CM Dashboard', esc(M.name) + ' · North (NC1)')}${opt('vp', 'VP Dashboard', esc(vpName) + ' · All India')}
      <div class="pd-ms"></div><button type="button" class="pd-mi out" role="menuitem" data-act="pdOutAsk">${OUT}<span>Log out</span></button></div>`; };
  P.A.pdGo = (d) => { P.S.pop = null; P.go(d.href); };
  // Log out asks first; Cancel or the cross keeps the CM logged in. sys-static keeps this Cancel: mod-controls.js removes it from every other pop-up (user, 22 Dec)
  P.modals.pdOut = () => ({ title: 'Log out?', body: '<p class="pd-ask">You will need to log in again to use the dashboard.</p>', foot: `<span class="sp"></span><span class="sys-static">${btn('Cancel', 'data-act="close" data-w="modal"')}</span>${btn('Log out', 'data-act="pdOut"', { t: 'dng' })}` });
  P.A.pdOutAsk = () => { P.S.pop = null; P.S.modal = { n: 'pdOut' }; };
  P.A.pdOut = () => { P.S.modal = null; P.toast('Logged out (prototype)', { icon: 'check' }); };
  P.A.pdHelpOpen = () => { P.S.pop = null; P.S.modal = { n: 'pdHelp' }; };

  // dropdown lists open outside the page, so the page marks the body while one of these pages (or its pop-ups) is showing
  P.after.push(() => { try { document.body.classList.toggle('pd-on', !!(P.R && ((P.R.name === 'admin' && !isVP() && !P.R.q.tab) || P.R.name === 'profile' || P.R.name === 'activity'))); } catch (e) { /* no DOM */ } });
})();
