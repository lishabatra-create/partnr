/* Module 13 — Settings & Configuration (permission-controlled; not part of the daily workflow) */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const S = (P.S.ad = P.S.ad || { reqs: [], tpl: null });
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;vertical-align:-2px" `);
  const TABS = [['users', 'Users'], ['assignments', 'Manager–SE assignments'], ['mappings', 'Cluster / city / store'], ['access', 'Access rights'], ['decisions', 'Open decisions'], ['thresholds', 'Thresholds'], ['rules', 'Nudge rules'], ['nudgelog', 'Nudge history'], ['cohorts', 'Cohort rules'], ['incentive', 'Incentive rules'], ['focus', 'Focus products'], ['targets', 'Target settings'], ['campaign', 'Campaign permissions'], ['templates', 'Templates'], ['data', 'Data sources'], ['audit', 'Audit history']];
  D.templates = D.templates || [
    { id: 'TP-1', name: 'Beat plan reminder', ch: 'App push', text: 'Please acknowledge today’s beat plan — {visits} visits planned.' },
    { id: 'TP-2', name: 'Win-back offer', ch: 'App push', text: 'Win-back offer live: 7% off, up to ₹300, on ₹1,500+. Valid till {date}.' },
    { id: 'TP-3', name: 'Gate at risk', ch: 'App push', text: 'Your incentive gate is at {pct}. {gap} more new or reactivated customers unlock it.' },
    { id: 'TP-4', name: 'Manager call request', ch: 'App + WhatsApp', text: 'Please call me when free — {topic}.' },
    { id: 'TP-5', name: 'Complaint follow-up', ch: 'App push', text: 'Visit {mechanic} today about their {complaint} complaint.' },
  ];
  // "Request change" helper: anything the Manager cannot edit directly
  const reqBtn = (what, perm) => (P.can(perm) ? '' : `<button class="btn sm" data-act="modal" data-n="adReq" data-what="${esc(what)}" data-perm="${perm}">${P.ic('send')}Request change</button>`);
  const canEditTpl = () => !!P.cfg('asm_edit_templates');
  const editGate = () => `<span class="note">${canEditTpl() ? 'You can edit templates and nudge rules' : 'Read-only for CMs'} · setting “${esc(P.CFG.asm_edit_templates.label)}” ${P.cfgBadge('asm_edit_templates')} <a href="#/admin?tab=decisions">Change</a></span>`;
  const reqBtnAlways = (what) => `<button class="btn sm" data-act="modal" data-n="adReq" data-what="${esc(what)}" data-perm="rule.global">${P.ic('send')}Request change</button>`;
  const sec = (title, sub, perm, body, acts) => P.card({ t: title, sub, acts: `${P.permBadge(perm)}${acts || ''}`, body });

  /* 23 Nov: the CM-facing Settings (My Account · Preferences · Notifications & AI · Rules & Thresholds) lives in mod-settings.js and owns #/admin.
     The administrative configuration below stays intact (#/admin?tab=…) for existing deep links but is no longer linked from Settings; Thresholds open Settings › Rules & Thresholds.
     Access rights and Campaign permissions moved to Settings › Account & Access; Open decisions left the CM-facing UI (still reachable by link for product review); Nudge history lives in Nudges. */
  const ADMIN_TABS = TABS.filter(([id]) => !['access', 'campaign', 'decisions', 'nudgelog'].includes(id));
  const isAdmin = (R) => !!(R && R.q && R.q.tab && TABS.some((t) => t[0] === R.q.tab) && !['access', 'campaign', 'thresholds'].includes(R.q.tab));
  P.route('admin', {
    title: (R) => (isAdmin(R) ? 'Administration' : 'Settings'), noFilters: true,
    crumbs: (R) => (isAdmin(R) ? [['Settings', '#/admin'], ['Administration', '#/admin?tab=users'], [(TABS.find((t) => t[0] === R.q.tab) || [0, ''])[1]]] : [['Settings']]),
    render(R) {
      if (!isAdmin(R) && P.settingsView) return P.settingsView(R);
      const tab = R.q.tab || 'users';
      const fn = { thresholds: () => P.thresholdsView(), nudgelog, decisions, focus, users, assignments, mappings, access, rules, cohorts, incentive, targets, campaign, templates, data, audit }[tab] || users;
      const failed = D.integrations.filter((i) => i.status !== 'Healthy').length;
      return `<div class="errbox info">${ic('lock', 15)} <div>Permission-controlled. You can view everything in your scope; items marked <b>Needs National Head</b> open a change request instead of editing directly. Not part of the daily workflow.</div></div>
        ${S.reqs.length ? `<div class="note">${ic('send', 13)} ${S.reqs.length} change request${S.reqs.length > 1 ? 's' : ''} sent to ${esc(D.manager.reportsTo.name)} this session.</div>` : ''}
        ${P.tabs(ADMIN_TABS.map(([id, l]) => ({ id, l, c: id === 'data' && failed ? failed : id === 'decisions' ? DECISIONS.length : '', tone: id === 'decisions' ? 'crit' : 'crit' })), tab, (id) => '#/admin?tab=' + id)}${fn(R)}`;
    },
  });

  function users() {
    const rows = [{ id: D.manager.reportsTo.id, name: D.manager.reportsTo.name, role: 'National Head', level: 2, scope: 'North (NC1, NC2)', status: 'Active', store: null }, { id: D.manager.id, name: D.manager.name, role: 'Manager', level: 3, scope: 'NC1 · North', status: 'Active (you)', store: null }]
      .concat(D.ses.map((s) => ({ id: s.id, name: s.name, role: 'Sales Executive', level: 4, scope: P.storeName(s.store) + ' · ' + s.city, status: s.att.status === 'leave' ? 'On leave' : 'Active', store: s.store, cohort: s.cohort, phone: s.phone })));
    const cols = [
      { k: 'name', l: 'Name', r: (u) => (u.level === 4 ? P.who(u.id) : `<b>${esc(u.name)}</b><div class="small muted">${u.id}</div>`), lock: 1 },
      { k: 'role', l: 'Role', r: (u) => P.badge(u.role, u.level === 3 ? 'dark' : u.level === 2 ? 'gold' : 'info') },
      { k: 'level', l: 'Level', num: 1 },
      { k: 'scope', l: 'Scope', r: (u) => `<span class="small">${esc(u.scope)}</span>` },
      { k: 'cohort', l: 'Cohort', r: (u) => (u.cohort ? P.cohort(u.cohort) : '—') },
      { k: 'phone', l: 'Phone', r: (u) => esc(u.phone || '—'), hide: 1 },
      { k: 'status', l: 'Status', r: (u) => P.badge(u.status, /Active/.test(u.status) ? 'pos' : 'info') },
      { k: 'x', l: '', nosort: 1, r: (u) => (u.level === 4 ? `<button class="btn xs" data-act="modal" data-n="adReq" data-what="Edit user ${esc(u.name)}" data-perm="admin.users">Request change</button>` : '') },
    ];
    return `<div class="card tight"><div class="sec-t">Hierarchy</div><div class="row wrap gap4">${D.hierarchy.map((h, i) => `${i ? ic('right', 14) : ''}<span class="badge ${h.level === 3 ? 'dark' : 'out'}">L${h.level} · ${esc(h.role)}</span>`).join('')}</div><div class="note mt8">Approval path: SE → Manager → National Head → VP of Sales. CM and Cluster Head roles are consolidated into Manager.</div></div>
      ${sec('Users', `${rows.length} users in your scope`, 'admin.users', P.table({ id: 'ad-users', rows, cols, noun: 'users', search: (u) => u.name + ' ' + u.id + ' ' + u.scope, ph: 'Search users', groups: [{ k: 'role', l: 'Role', fn: (u) => u.role }, { k: 'store', l: 'Dark store', fn: (u) => u.store || '—', label: (k) => (k === '—' ? 'Management' : P.storeName(k)) }] }), reqBtn('Add new user', 'admin.users'))}`;
  }

  function assignments() {
    const rows = D.stores.map((st) => { const ses = D.ses.filter((s) => s.store === st.id); return { id: st.id, st, n: ses.length, mechs: P.sum(ses, (s) => s.mechs.length), pool: D.mechanics.filter((m) => m.openPool && m.store === st.id).length, avg: Math.round(P.sum(ses, (s) => s.mechs.length) / Math.max(1, ses.length)) }; });
    const cols = [
      { k: 'name', l: 'Dark store', v: (r) => r.st.name, r: (r) => `<b>${esc(r.st.name)}</b><div class="small muted">${esc(D.cityById[r.st.city].name)} · ${r.st.cluster}</div>` },
      { k: 'mgr', l: 'Manager', nosort: 1, r: () => esc(D.manager.name) },
      { k: 'n', l: 'SEs', num: 1, r: (r) => `<a href="#/team?view=all&store=${r.id}" data-stop="1">${r.n}</a>` },
      { k: 'mechs', l: 'Mapped mechanics', num: 1 },
      { k: 'avg', l: 'Mechanics / SE', num: 1, r: (r) => `<span class="${r.avg > 20 ? 'warn-t b' : ''}">${r.avg}</span>` },
      { k: 'pool', l: 'Open pool', num: 1, r: (r) => (r.pool ? `<a href="#/mechanics?tab=pool&store=${r.id}" data-stop="1">${r.pool}</a>` : '0') },
    ];
    return sec('Manager-to-SE assignments', `${D.ses.length} SEs across ${D.stores.length} dark stores report to you`, 'admin.users',
      `${P.table({ id: 'ad-assign', rows, cols, noun: 'stores', search: (r) => r.st.name, export: true })}
      <div class="row mt12 small">${P.permBadge('mech.reassign.store')}<span class="muted">Move mechanics within a store from <a href="#/mechanics?tab=pool">Customers → Open Pool</a>.</span></div>
      <div class="row mt4 small">${P.permBadge('mech.reassign.cross')}<span class="muted">Moving SEs or mechanics across stores needs approval.</span></div>`, reqBtn('Reassign SE to another store or manager', 'admin.users'));
  }

  function mappings() {
    const tree = P.scopeClusters().map((c) => `<div class="card flat tight"><div class="row"><b>${esc(c.full)}</b>${P.badge('In your scope', 'pos')}</div>
      ${D.cities.filter((x) => x.cluster === c.id).map((ct) => `<div class="mt12"><div class="sb">${ic('pin', 13)} ${esc(ct.name)} <span class="muted small">· ${D.ses.filter((s) => s.city === ct.id).length} SEs</span></div><div class="tag-list mt4" style="padding-left:20px">${D.stores.filter((s) => s.city === ct.id).map((s) => `<a class="badge info" href="#/analytics?view=store&focus=${s.id}">${ic('store', 12)} ${esc(s.name)} · ${s.seCount}</a>`).join('')}</div></div>`).join('')}</div>`).join('');
    return sec('Cluster → City → Dark store', 'Geographic reporting levels. State and Area are not mandatory levels (unconfirmed).', 'admin.users',
      `<div class="grid g2">${tree}</div><div class="sec-t mt16">Other clusters (outside your scope)</div><div class="tag-list">${D.clusters.filter((c) => !c.inScope).map((c) => `<span class="badge out">${ic('lock', 11)} ${esc(c.name)}</span>`).join('')}</div><div class="note mt8">${D.clusters.length} operational clusters nationally. NC1 and NC2 may appear combined in some client reports.</div>`, reqBtn('Change store mapping', 'admin.users'));
  }

  const label = (k) => ({ nudge: 'Send nudges', task: 'Assign tasks', message: 'Message SEs', call: 'Call SEs', 'beat.edit': 'Edit beat plans', 'beat.publish': 'Publish beat plans', 'visit.reassign.store': 'Reassign visits (same store)', 'visit.reassign.cross': 'Reassign visits (cross-store)', 'mech.reassign.store': 'Reassign mechanics (same store)', 'mech.reassign.cross': 'Reassign mechanics (cross-store)', 'order.cancel': 'Cancel orders', 'alert.resolve': 'Resolve alerts', 'alert.escalate': 'Escalate alerts', 'target.adjust': 'Adjust SE targets', 'target.total': 'Change territory target', 'scheme.change': 'Change incentive schemes', 'discrepancy.decide': 'Decide incentive discrepancies', 'cohort.change': 'Change SE cohort', 'campaign.create': 'Create campaigns / discounts', 'campaign.assign': 'Assign SEs to campaigns', 'rule.edit': 'Edit territory nudge rules', 'rule.global': 'Edit central nudge rules', 'admin.users': 'Manage users & mappings' }[k] || k);
  P.adPermLabel = label;
  P.adCampPerms = () => campRows();
  function access() {
    const L = { direct: 'Manager', nh: 'National Head', vp: 'VP of Sales', unc: 'Not confirmed' };
    const groups = { 'Field actions': ['nudge', 'task', 'message', 'call', 'beat.edit', 'beat.publish', 'visit.reassign.store', 'visit.reassign.cross'], Customers: ['mech.reassign.store', 'mech.reassign.cross', 'order.cancel'], Alerts: ['alert.resolve', 'alert.escalate'], 'Targets & incentives': ['target.adjust', 'target.total', 'scheme.change', 'discrepancy.decide', 'cohort.change'], 'Campaigns & rules': ['campaign.create', 'campaign.assign', 'rule.edit', 'rule.global', 'admin.users'] };
    return sec('Access rights', 'What a Manager can do directly vs. what needs higher approval', 'admin.users',
      `${P.err('Assumed permission matrix — the client has not confirmed these rules (Q&A rows 10, 13, 58, 64). Shown so decisions can be reviewed.', '')}
      <table class="t mt12"><thead><tr><th>Action</th><th>Decided by</th><th>Your access</th><th>Note</th></tr></thead><tbody>${Object.entries(groups).map(([g, ks]) => `<tr class="grp"><td colspan="4">${esc(g)}</td></tr>${ks.map((k) => { const p = P.PERM[k] || ['unc', '']; return `<tr><td class="b">${esc(label(k))}</td><td>${esc(L[p[0]])}</td><td>${P.permBadge(k)}</td><td class="small muted wrap">${esc(p[1])}</td></tr>`; }).join('')}`).join('')}</tbody></table>`, reqBtn('Change access rights', 'admin.users'));
  }

  // Nudge rules, history, WhatsApp templates and compose moved here from the old Action Centre (views live in mod-actions.js as P.acViews).
  function rules() {
    return `<div class="row wrap">${P.illus('Thresholds awaiting confirmation')}${editGate()}<span class="sp"></span>${canEditTpl() ? '' : reqBtnAlways('New nudge rule')}</div>${P.acViews ? P.acViews.rules() : ''}`;
  }
  function nudgelog(R) {
    // the full nudge history now lives in Nudges & Follow-ups; Settings keeps this view for configuration context
    const sub = R.q.sub === 'contacts' ? 'contacts' : 'log';
    return `<div class="row wrap">${P.pills([['log', 'Nudge log'], ['contacts', 'Contact log']], sub, (id) => '#/admin?tab=nudgelog' + (id === 'contacts' ? '&sub=contacts' : ''))}<span class="sp"></span><button class="btn sm" data-act="modal" data-n="broadcast">${P.ic('megaphone')}Broadcast</button><button class="btn sm primary" data-act="acComposeOpen">${P.ic('msg')}Compose nudge</button></div>
      ${P.acViews ? (sub === 'contacts' ? P.acViews.contacts() : P.acViews.nudges()) : ''}`;
  }

  function cohorts() {
    return sec('Cohort rules', 'Incentive cohorts are separate from performance buckets (Red / Yellow / Green / New)', 'cohort.change',
      `<div class="grid g4">${Object.values(D.cohorts).map((c) => { const n = D.ses.filter((s) => s.cohort === c.id).length; return `<div class="card flat tight"><div class="row">${c.id === 'None' ? '<span class="cohort"><i style="background:#a3acc4"></i>No target</span>' : P.cohort(c.id)}<span class="sp"></span><a href="#/team?view=all&cohort=${c.id}" class="small">${n} SEs</a></div><div class="sec-t mt12">Placement rule</div><div class="small muted">${c.id === 'None' ? 'No incentive target set for the week' : 'Not confirmed — performance, experience or territory?'}</div></div>`; }).join('')}</div>
      <div class="sec-t mt16">Gate rules per cohort · versioned by week</div>${P.gateRuleRows ? P.gateRuleRows(true) : ''}
      <div class="row mt12 wrap">${P.illus('Client to confirm cohort names and placement rules')}<span class="sp"></span>${reqBtn('Change cohort rules', 'cohort.change')}</div>`);
  }

  /* ---- Incentive program builder ---- */
  const COMPS = [['order', 'Order slabs', '₹20 / ₹50 / ₹100 at ₹1.5k / ₹3k / ₹5k'], ['partnr', 'Partnr leg', '₹3,200 at 100% · ₹4,800 at 120%'], ['ft', 'New-customer bonus', '₹3,500 on reaching the monthly new-customer target'], ['sales', 'Total sales milestones', '80% / 100% / 120%'], ['fwd', 'Fair-workday gate', 'Cut if too few 8+ order days']];
  function incentive() {
    return sec('Incentive rules', 'Programs, components, slabs, gates and cohorts. Live schemes are owned centrally; your edits go as drafts.', 'scheme.change',
      `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Program</th><th>Thresholds / slabs</th><th>Gate</th><th>Cohorts</th><th>Status</th><th></th></tr></thead><tbody>${D.programs.map((p) => `<tr><td class="b">${esc(p.name)}<div class="faint xs">${esc(p.version)}${p.components ? ' · ' + p.components.length + ' components' : ''}</div></td><td class="small wrap">${P.progThr ? P.progThr(p) : esc(p.thresholds)}</td><td class="small">${esc(p.gate)}</td><td class="small">${esc((p.cohorts || ['Blue', 'Yellow', 'Orange', 'Green']).join(', '))}</td><td>${P.badge(p.status, p.status === 'Active' ? 'pos' : 'warn')}</td><td><button class="btn xs" data-act="modal" data-n="adProgram" data-id="${p.id}">${P.ic('edit')}Open</button></td></tr>`).join('')}</tbody></table></div></div>
      <div class="row mt12 wrap">${P.illus('All values illustrative — pending scheme documents')}<span class="sp"></span><button class="btn sm" data-act="modal" data-n="changeRequest">${P.ic('send')}Scheme change request</button>${P.btn('New program', { act: 'modal', args: { n: 'adProgram' }, icon: 'plus', cls: 'sm primary' })}</div>`);
  }
  P.modals.adProgram = (m) => {
    const p = D.programs.find((x) => x.id === m.id) || { name: '', objective: '', components: ['order'], slabs: {}, gate: 'Cohort gate must be open', cohorts: ['Blue', 'Yellow', 'Orange', 'Green'], period: 'Weekly', status: 'Draft' };
    const comps = p.components || (p.id === 'INC-OPD' ? ['order'] : p.id === 'INC-PBM' ? ['partnr'] : p.id === 'INC-NCB' ? ['ft'] : p.id === 'INC-TSM' ? ['sales'] : p.id === 'INC-FWD' ? ['fwd'] : []);
    return { title: p.id ? 'Program · ' + esc(p.name) : 'New incentive program', sub: 'Saved as a draft. Publishing needs National Head approval. ' + P.permBadge('scheme.change'), wide: true,
      body: `<div class="form"><div class="two"><div class="fld"><label for="pg-n">Name</label><input class="inp" id="pg-n" name="name" value="${esc(p.name)}" placeholder="e.g. Week 47 Partnr push"></div><div class="fld"><label for="pg-pe">Period</label><select class="inp" id="pg-pe" name="period">${['Weekly', 'Monthly'].map((x) => `<option ${p.period === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
        <div class="fld"><span class="lb">Components and slabs</span>${COMPS.map(([k, l, def]) => `<div class="row" style="padding:4px 0"><label class="row small" style="min-width:200px"><input type="checkbox" name="comp" data-multi="1" value="${k}" ${comps.includes(k) ? 'checked' : ''}> <b>${l}</b></label><input class="inp" style="height:32px" name="slab_${k}" value="${esc((p.slabs || {})[k] || def)}" aria-label="${l} slabs"></div>`).join('')}</div>
        <div class="two"><div class="fld"><label for="pg-g">Gate</label><select class="inp" id="pg-g" name="gate">${['Cohort gate must be open', 'No gate', 'Fair-workday gate only'].map((x) => `<option ${p.gate === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          <div class="fld"><span class="lb">Cohorts</span><div class="row wrap">${['Blue', 'Yellow', 'Orange', 'Green'].map((c) => `<label class="row small"><input type="checkbox" name="coh" data-multi="1" value="${c}" ${(p.cohorts || ['Blue', 'Yellow', 'Orange', 'Green']).includes(c) ? 'checked' : ''}> ${P.cohort(c)}</label>`).join('')}</div></div></div>
        <div class="fld"><label for="pg-r">Reason (required)</label><input class="inp" id="pg-r" name="reason" placeholder="Why this program or change?"></div>
        <div class="note">Live amounts follow Settings › Open decisions (Partnr and first-time slabs) ${P.cfgBadge('partnr_slabs')}</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="adProgramSave" data-id="${esc(p.id || '')}">${P.ic('save')}Save draft</button>` };
  };
  P.A.adProgramSave = (d) => {
    const v = P.vals('.modal'); if (!String(v.reason || '').trim()) { P.toast('Add a reason first', { err: 1 }); return false; }
    const comps = v.comp || []; const slabs = {}; comps.forEach((k) => { slabs[k] = v['slab_' + k]; });
    const src = D.programs.find((x) => x.id === d.id);
    const draft = { id: 'INC-D' + (D.programs.length + 1), name: v.name || (src ? src.name + ' (draft)' : 'New program'), objective: src ? src.objective : 'Draft program', eligible: 'Cohorts: ' + (v.coh || []).join(', '), kpi: comps.join(', '), thresholds: comps.map((k) => slabs[k]).join(' · '), gate: v.gate, payout: v.period, period: v.period, status: 'Draft — needs National Head', version: src ? src.version + '-draft' : 'v0.1', components: comps, slabs, cohorts: v.coh || [], reason: v.reason };
    D.programs.push(draft); P.log('Saved incentive program draft “' + draft.name + '” · ' + v.reason); P.S.modal = null; P.toast('Program draft saved · send for approval from Change requests');
  };

  /* ---- Weekly focus products ---- */
  D.focusSkus = D.focusSkus || ['P-OIL-SN5', 'P-OIL-SL', 'P-BS', 'HERO-CK', 'CH-SPB'];
  D.focusHistory = D.focusHistory || [{ week: 'W46', by: 'Category team', list: D.focusSkus.slice(), reason: 'Weekly focus list' }];
  function focus() {
    const list = D.focusSkus.map((id) => D.skuById[id]).filter(Boolean);
    return sec('Weekly focus products', `Week ${D.week.no} · ${list.length} of 5 SKUs · shown to SEs as “Products to pitch”`, 'rule.edit',
      `<div class="list">${list.map((k, i) => `<div class="li"><span class="badge dark">${i + 1}</span><div class="lm"><div class="lt"><a href="${P.L.sku(k.id)}">${esc(k.name)}</a>${k.partnr ? P.badge('Partnr', 'gold') : ''}</div><div class="ls">${esc(k.id)} · ₹${P.num(k.price)} · ${esc(P.oilGroup ? P.oilGroup(k.id) : k.sub)}</div></div><button class="btn xs" data-act="adFocusRm" data-id="${k.id}">Remove</button></div>`).join('')}</div>
      <div class="row mt12 wrap"><select class="inp" id="fs-add" style="width:auto;height:34px">${D.skus.filter((k) => !D.focusSkus.includes(k.id)).map((k) => `<option value="${k.id}">${esc(k.name)}</option>`).join('')}</select><button class="btn sm" data-act="adFocusAdd" ${list.length >= 5 ? 'disabled title="Maximum 5 — remove one first"' : ''}>${P.ic('plus')}Add</button><span class="sp"></span>${P.illus('5 per week — illustrative')}</div>
      <div class="sec-t mt16">History</div>${P.timeline(D.focusHistory.slice().reverse().map((h, i) => ({ t: h.week, c: i ? 'n' : 'g', h: `<b>${h.list.map((id) => esc((D.skuById[id] || {}).name || id)).join(', ')}</b><div class="muted small">${esc(h.by)} · ${esc(h.reason)}</div>` })))}`);
  }
  const focusLog = (reason) => { D.focusHistory.push({ week: 'W' + D.week.no, by: D.manager.name, list: D.focusSkus.slice(), reason }); P.log(reason); };
  P.A.adFocusRm = (d) => { D.focusSkus = D.focusSkus.filter((x) => x !== d.id); focusLog('Removed ' + ((D.skuById[d.id] || {}).name || d.id) + ' from focus list'); P.toast('Removed from focus list'); };
  P.A.adFocusAdd = () => { const el = typeof document !== 'undefined' && document.getElementById('fs-add'); const id = el ? el.value : D.skus.find((k) => !D.focusSkus.includes(k.id)).id; if (D.focusSkus.length >= 5) { P.toast('Maximum 5 focus SKUs', { err: 1 }); return; } D.focusSkus.push(id); focusLog('Added ' + D.skuById[id].name + ' to focus list'); P.toast('Added to focus list'); };

  function targets() {
    const w = P.wk();
    return sec('Target settings', 'How targets are set and edited', 'target.adjust',
      `${P.kvList([['Target KPIs', P.WKPIS.map((k) => esc(k.l)).join(', ') + ' ' + P.illus('Final list pending')], ['Granularity', 'Per SE × week × KPI · monthly view = roll-up of weeks'], ['Daily target', `Week target ÷ ${w.len} days ${P.cfgBadge('week_len')}`], ['Derived target formula', esc(P.cfg('derived_target_formula')) + ' ' + P.cfgBadge('derived_target_formula')], ['Edits', 'Reason and effective date required · versioned'], ['Current version', `v${D.targetVersions[D.targetVersions.length - 1].v} · ${esc(D.targetVersions[D.targetVersions.length - 1].status)}`], ['Who approves', 'SE target changes: National Head · Territory total: VP of Sales']])}
      <div class="row mt12 wrap">${P.permBadge('target.total')}<span class="sp"></span><button class="btn sm" data-act="modal" data-n="wtUpload">${P.ic('download')}Target upload (CSV)</button><a class="btn sm" href="#/targets?tab=weekly">Weekly targets</a><a class="btn sm" href="#/targets?tab=allocation">Open allocation</a></div>`);
  }

  /* ---- Open decisions (Phase 6) ---- */
  const DECISIONS = [
    ['yellow_gate_pct', 'Yellow gate', 'October tracker vs November PULSE'],
    ['week_len', 'Week length', 'Changes daily target and needed per day'],
    ['short_visit', 'Short visit', 'Drives the short-visit badge and coaching flags'],
    ['ft_incentive', 'First-time customer incentive', 'Tracker default replaces ₹150 each'],
    ['partnr_slabs', 'Partnr component', 'Tracker slabs are the default'],
    ['complaints_edit', 'Complaints', 'Support owns complaints; CM read-only by default'],
    ['system_nudges', 'System nudges', 'Suggest first, CM reviews before sending'],
    ['asm_edit_templates', 'Templates & nudge rules', 'CM can edit only if allowed'],
  ];
  const altsOf = (c) => (c.options ? c.options : c.type === 'bool' ? [[true, 'Yes'], [false, 'No']] : []);
  function decisions() {
    return `<div class="errbox info">${ic('info', 15)}<div>These choices are <b>not confirmed by the client</b>. Each is a setting: switch it once the client decides. Every switch needs a reason and is versioned.</div></div>
      <div class="grid g2">${DECISIONS.map(([id, t, why]) => { const c = P.CFG[id]; if (!c) return ''; const alts = altsOf(c).filter(([v]) => String(v) !== String(c.value)); return `<section class="card"><div class="ch"><div><h2>${esc(t)}</h2><div class="sub">${esc(why)}</div></div><div class="acts">${P.cfgBadge(id)}</div></div>
        ${P.kvList([['Current choice', `<b>${esc(P.cfgFmt(id))}</b>`], ['Alternative', alts.map(([v, l]) => esc(l)).join(' · ') || '—'], ['Effective', esc(c.effective) + ' · v' + c.history.length], ['Owner', esc(c.owner)]])}
        <div class="row mt12 wrap">${alts.map(([v, l]) => `<button class="btn sm" data-act="modal" data-n="adDecide" data-id="${id}" data-v="${esc(String(v))}">Switch to ${esc(l)}</button>`).join('')}<span class="sp"></span><button class="btn sm ghost" data-act="drawer" data-n="cfgHistory" data-id="${id}">History</button></div></section>`; }).join('')}</div>`;
  }
  P.modals.adDecide = (m) => { const c = P.CFG[m.id]; const lab = (altsOf(c).find(([v]) => String(v) === String(m.v)) || [0, m.v])[1]; return { title: 'Switch: ' + esc(c.label), sub: `${esc(P.cfgFmt(m.id))} → ${esc(lab)}`, body: `<div class="form"><div class="two"><div class="fld"><label for="dc-w">Effective week</label><select class="inp" id="dc-w" name="week"><option>W46</option><option selected>W47</option><option>W48</option></select></div><div class="fld"><label for="dc-r">Reason (required)</label><input class="inp" id="dc-r" name="reason" placeholder="e.g. Client confirmed on call, 12 Nov"></div></div><div class="note">Numbers recalculate across the dashboard. The decision stays marked unconfirmed until you clear the marker.</div><label class="row small"><input type="checkbox" name="confirmed"> Client has confirmed this — remove the “Unconfirmed” marker</label></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="adDecideSave" data-id="${m.id}" data-v="${esc(m.v)}">Switch</button>` }; };
  P.A.adDecideSave = (d) => { const v = P.vals('.modal'); const c = P.CFG[d.id]; let val = d.v; if (c.type === 'bool') val = d.v === 'true'; if (P.setCfg(d.id, val, { reason: v.reason, week: v.week })) { if (v.confirmed) c.unconfirmed = false; P.S.modal = null; P.toast(esc(c.label) + ' set to ' + esc(P.cfgFmt(d.id))); } };

  /* ---- Mapping sheets ---- */
  D.mapSheets = D.mapSheets || [
    { id: 'asm', name: 'CM / cluster mapping', rows: D.ses.length, last: 'Today 06:00', status: 'Healthy' },
    { id: 'ds', name: 'DS level mapping (type, maturity)', rows: D.stores.length, last: 'Today 06:00', status: 'Healthy' },
    { id: 'plan', name: 'SE plan (book & beat)', rows: D.mechanics.filter((m) => m.se).length, last: 'Yesterday 21:30', status: 'Delayed' },
  ];
  function mapHealth() {
    const unmC = D.mechanics.filter((m) => m.unmapped).length, unmO = D.orders.filter((o) => o.unmapped).length;
    const noPoc = D.orders.filter((o) => !o.se && !o.unmapped && o.daysAgo <= 9).length; const pool = D.mechanics.filter((m) => !m.se && !m.unmapped).length;
    const noType = D.stores.filter((s) => !s.dstype || !s.maturity).length; const noStore = D.ses.filter((s) => !D.storeById[s.store]).length;
    return [['Customers without a dark store (unmapped)', unmC, 'warn'], ['Orders from unmapped stores', unmO, 'warn'], ['Orders with a dark store but no POC (MTD)', noPoc, 'warn'], ['Customers in the open pool (no SE)', pool, 'info'], ['Dark stores missing DS type or maturity', noType, noType ? 'crit' : 'pos'], ['SEs without a valid dark store', noStore, noStore ? 'crit' : 'pos']];
  }
  P.A.adSheetSync = (d) => { const x = D.mapSheets.find((y) => y.id === d.id); if (x) { x.status = 'Healthy'; x.last = 'Today ' + P.clock(); P.log('Re-synced mapping sheet · ' + x.name); P.toast(x.name + ' synced'); } };
  function campRows() { return [['Create campaign draft', 'direct', 'Manager drafts; publishing needs approval'], ['Set discount or budget', 'nh', 'National Head (central team owns offers)'], ['Choose participating SEs', 'direct', 'Manager within scope'], ['Set local targets', 'unc', 'Not confirmed'], ['Add local offer', 'nh', 'National Head'], ['Publish campaign', 'nh', 'National Head']]; }
  function campaign() {
    const rows = campRows();
    return sec('Campaign permissions', 'Managers cannot authorise discounts or budgets on their own', 'campaign.create',
      `<table class="t"><thead><tr><th>Capability</th><th>Your access</th><th>Note</th></tr></thead><tbody>${rows.map(([a, l, n]) => `<tr><td class="b">${a}</td><td><span class="perm ${l}">${{ direct: 'You can do this', nh: 'Needs National Head', unc: 'Rule not confirmed' }[l]}</span></td><td class="small muted">${n}</td></tr>`).join('')}</tbody></table><div class="row mt12"><span class="sp"></span><a class="btn sm" href="#/campaigns">Open campaigns</a></div>`);
  }

  function templates() {
    return sec('Communication templates', 'Used by nudges, broadcasts and tasks. {placeholders} fill automatically.', 'rule.edit',
      `<div class="list">${D.templates.map((t) => `<div class="li"><div class="lm"><div class="lt"><span>${esc(t.name)}</span>${P.badge(t.ch, 'out')}</div><div class="ls">${esc(t.text)}</div></div>${canEditTpl() ? `<button class="btn xs" data-act="modal" data-n="adTpl" data-id="${t.id}">${P.ic('edit')}Edit</button>` : ''}<button class="btn xs" data-act="nudge" data-text="${esc(t.text.replace(/\{[^}]+\}/g, '…'))}">Use</button></div>`).join('')}</div><div class="row mt12 wrap">${editGate()}<span class="sp"></span>${canEditTpl() ? P.btn('New template', { act: 'modal', args: { n: 'adTpl' }, icon: 'plus', cls: 'sm' }) : reqBtnAlways('Template change')}</div>`) + `<div class="sec-t mt16">WhatsApp templates · one per flag</div>${P.acViews ? P.acViews.templates() : ''}`;
  }
  P.modals.adTpl = (o) => { const t = D.templates.find((x) => x.id === o.id); return { title: t ? 'Edit template' : 'New template', body: `<div class="form"><div class="fld"><label for="ad-tn">Name</label><input class="inp" id="ad-tn" name="name" value="${esc(t ? t.name : '')}"></div><div class="fld"><label for="ad-tc">Channel</label><select class="inp" id="ad-tc" name="ch">${['App push', 'App + WhatsApp', 'SMS'].map((c) => `<option ${t && t.ch === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="fld"><label for="ad-tt">Text</label><textarea class="inp" id="ad-tt" name="text">${esc(t ? t.text : '')}</textarea><span class="hint">Placeholders: {visits} {date} {pct} {gap} {mechanic} {topic}</span></div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="adTplSave" data-id="${esc(o.id || '')}">${P.ic('save')}Save</button>` }; };
  P.A.adTplSave = (d) => { if (!canEditTpl()) { P.toast('Template editing is off for CMs — request a change', { err: 1 }); P.S.modal = null; return; } const v = P.vals('.modal'); let t = D.templates.find((x) => x.id === d.id); if (!t) { t = { id: 'TP-' + (D.templates.length + 1) }; D.templates.push(t); } t.name = v.name || t.name || 'New template'; t.ch = v.ch || t.ch || 'App push'; t.text = v.text || t.text || ''; P.log('Saved template ' + t.name); P.S.modal = null; P.toast('Template saved'); };

  function data() {
    const tone = { Healthy: 'pos', Delayed: 'warn', Failed: 'crit', Retrying: 'info' };
    return `${sec('Data-source status', 'Not all sources are real time. Dashboards show the last successful sync.', 'admin.users',
      `<table class="t"><thead><tr><th>Source</th><th>Status</th><th>Last sync</th><th>Cadence</th><th>Issue</th><th></th></tr></thead><tbody>${D.integrations.map((i, k) => `<tr><td class="b">${esc(i.name)}</td><td>${P.badge(i.status, tone[i.status], true)}</td><td>${esc(i.last)}</td><td class="muted">${esc(i.cadence)}</td><td class="small ${i.error ? 'neg' : 'muted'}">${esc(i.error || '—')}</td><td>${i.status !== 'Healthy' ? `<button class="btn xs" data-act="adRetry" data-k="${k}">${P.ic('refresh')}Retry</button>` : ''}</td></tr>`).join('')}</tbody></table>`)}
      ${P.card({ t: 'Mapping sheets', sub: 'Sync status and mapping-health checks', body: `<table class="t"><thead><tr><th>Sheet</th><th>Status</th><th class="num">Rows</th><th>Last sync</th><th></th></tr></thead><tbody>${D.mapSheets.map((x) => `<tr><td class="b">${esc(x.name)}</td><td>${P.badge(x.status, x.status === 'Healthy' ? 'pos' : 'warn', true)}</td><td class="num">${P.num(x.rows)}</td><td>${esc(x.last)}</td><td><button class="btn xs" data-act="adSheetSync" data-id="${x.id}">${P.ic('refresh')}Sync now</button></td></tr>`).join('')}</tbody></table>
        <div class="sec-t mt16">Mapping health</div><div class="list">${mapHealth().map(([l, n, t]) => `<div class="li">${P.sevDot(n ? (t === 'crit' ? 'critical' : t === 'info' ? 'info' : 'warning') : 'positive')}<div class="lm"><div class="lt"><span>${esc(l)}</span></div></div><b class="num">${P.num(n)}</b></div>`).join('')}</div>
        <div class="row mt12"><a class="btn sm" href="#/overview?cluster=UNM">View unmapped</a><span class="sp"></span><button class="btn sm" data-act="modal" data-n="wtUpload">${P.ic('download')}Target upload</button></div>` })}
      ${P.card({ t: 'Integration failures', sub: 'Last 7 days', body: `<div class="list">${[['Catalogue & offers', 'Offer feed timeout', 'Yesterday 22:00', 'Open'], ['Call recordings', '3 batches pending', 'Today 09:58', 'Open'], ['Orders (OMS)', 'Duplicate invoice rows skipped', '8 Nov 14:30', 'Resolved'], ['HRMS leave', 'Sync 2 h late', '6 Nov 08:00', 'Resolved']].map(([s, e, t, st]) => `<div class="li">${P.sevDot(st === 'Open' ? 'warning' : 'positive')}<div class="lm"><div class="lt"><span>${esc(s)}</span></div><div class="ls">${esc(e)} · ${esc(t)}</div></div>${P.badge(st, st === 'Open' ? 'warn' : 'pos')}</div>`).join('')}</div>` })}`;
  }
  P.A.adRetry = (d) => { const i = D.integrations[+d.k]; if (!i) return; i.status = 'Healthy'; i.last = P.clock(); i.error = null; const key = /recording/i.test(i.name) ? 'calls' : null; if (key && D.freshness[key]) { D.freshness[key].ok = true; D.freshness[key].at = i.last; D.freshness[key].ageMin = 0; } P.log('Retried sync · ' + i.name); P.toast(i.name + ' synced'); };

  function audit() {
    const rows = D.audit.map((a, i) => Object.assign({ id: 'au' + i }, a));
    return P.table({ id: 'ad-audit', rows, title: 'Audit history', noun: 'events', cols: [{ k: 'at', l: 'When', r: (a) => `<span class="small">${esc(a.at)}</span>` }, { k: 'by', l: 'By', r: (a) => `<b>${esc(a.by)}</b>` }, { k: 'what', l: 'What changed', cls: 'wrap', r: (a) => esc(a.what) }], search: (a) => a.what + ' ' + a.by, ph: 'Search audit log', empty: { t: 'No events', s: '' } });
  }

  /* ---------- Request change ---------- */
  P.modals.adReq = (o) => ({ title: 'Request change', sub: `Goes to ${esc(D.manager.reportsTo.name)} (National Head)`, body: `<div class="form"><div class="row">${P.permBadge(o.perm || 'admin.users')}</div><div class="fld"><label for="ad-rw">Change</label><input class="inp" id="ad-rw" name="what" value="${esc(o.what || '')}"></div><div class="fld"><label for="ad-rr">Reason</label><textarea class="inp" id="ad-rr" name="reason" placeholder="Why is this needed?"></textarea></div></div>`, foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="adReqSend">${P.ic('send')}Send request</button>` });
  P.A.adReqSend = () => { const v = P.vals('.modal'); const w = v.what || 'Configuration change'; S.reqs.push({ what: w, reason: v.reason || '' }); P.log('Requested change: ' + w); P.S.modal = null; P.toast('Request sent to ' + D.manager.reportsTo.name); };
})();
