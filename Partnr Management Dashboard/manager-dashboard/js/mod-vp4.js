/* VP Sales dashboard · architecture shell (24 Nov 2026).
   One registry of the 74 tracker screens (CC, SA, TP, CP, TI, AC, RM, CO, SG): route, type, status, source features.
   Built screens keep their existing code. Planned screens resolve to a clearly labelled "planned screen" page
   (or tab) that says what it will hold and where it is entered from, so every route and back path works
   without guessed UI. Screen map: #/vpscreens (not in the sidebar). */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc; if (!P || !P.vpH) return;
  const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 16}px;height:${s || 16}px" `);

  // [id, name, type, route, status, features, purpose, entered from]
  // type: Page · Tab · Detail · Drawer · Wizard · Modal   status: Built · Partial · Planned
  const RAW = [
    // CC · Command Centre
    ['CC-01', 'Command Centre', 'Page', '#/vpcommand', 'Built', 'VP-01 VP-02 VP-09 VP-28', 'National pulse, briefing, decisions, India map, cluster table, opportunities and risks.', 'Sidebar'],
    ['CC-02', 'AI evidence drawer', 'Drawer', 'drawer:vpEvidence', 'Planned', 'VP-11 X-14', 'Scope, period, corroborating metrics, caveats, data freshness and next actions behind any AI insight.', 'Any KPI card or briefing card'],
    ['CC-03', 'Risk / opportunity detail', 'Detail', '#/vpinsight/:id', 'Planned', 'VP-28 VP-22', 'Impact, responsible CMs, linked intervention and possible actions for one risk or opportunity.', 'Top opportunities, Key risks'],
    // SA · Sales & Business Analytics
    ['SA-01', 'Revenue & forecasting', 'Page', '#/vpanalytics', 'Built', 'VP-20 VP-28', 'Retail GMV (≤ ₹50k parent order), target, growth and month-end projection.', 'Sidebar; GMV, target and projection KPIs'],
    ['SA-02', 'Territory performance', 'Tab', '#/vpanalytics?tab=territory', 'Built', 'VP-27 VP-24 VP-23', 'National territory table with drive-by and fair-workday risk columns.', 'Projected shortfall, India map'],
    ['SA-03', 'Territory detail', 'Detail', '#/vpanalytics?tab=territory&cl=:cl', 'Partial', 'VP-03', 'Cluster → city → dark store → SE drill. Cluster and city levels exist; dark store → SE is planned.', 'Territory table, India map'],
    ['SA-04', 'Customer intelligence', 'Tab', '#/vpcustomers?tab=lifecycle', 'Built', 'VP-22', 'National customer lifecycle book. Lifecycle thresholds are unresolved.', 'Revenue at risk KPI'],
    ['SA-05', 'Customer detail (read-only)', 'Detail', '#/vpmechanic/:id', 'Planned', 'VP-25', 'Read-only mechanic record with SE next steps; reuses the CM mechanic page without CM actions.', 'Customer intelligence, SE read-only'],
    ['SA-06', 'Orders & service health', 'Tab', '#/vporders', 'Built', 'VP-29', 'Cancellations, bursts and returns by cluster.', 'Key risks (cancellations)'],
    ['SA-07', 'Order detail (read-only)', 'Detail', '#/vporder/:id', 'Planned', 'VP-29', 'Read-only order record; reuses the CM order page without CM actions.', 'Orders & service health'],
    ['SA-08', 'Products & brands', 'Tab', '#/vpproducts?tab=brands', 'Built', 'VP-21 VP-39', 'National brand and category GMV, Partnr share, KAM treatment.', 'Partnr share briefing card'],
    ['SA-09', 'Pitch effectiveness', 'Tab', '#/vpanalytics?tab=pitch', 'Planned', 'VP-26', 'Recommended → pitched → ordered funnel by cluster and CM (read-only).', 'Analytics tabs'],
    ['SA-10', 'Opportunities & risks', 'Tab', '#/vpanalytics', 'Planned', 'VP-22 VP-28', 'All opportunities and risks with estimated values and how each was estimated.', 'Top opportunities / Key risks "View all"'],
    // TP · CM & Team Performance
    ['TP-01', 'Seven-CM comparison', 'Page', '#/vpteam', 'Built', 'VP-01 VP-04 VP-05', 'CM leaderboard; the four CM dimensions become comparable columns.', 'Sidebar, cluster table'],
    ['TP-02', 'CM profile', 'Detail', '#/vpcm/:id', 'Partial', 'VP-05 VP-18', 'One CM: overview, SEs, requests and actions. Dimension tabs below are planned.', 'CM row anywhere'],
    ['TP-03', 'Business delivery', 'Tab', '#/vpcm/:id?tab=delivery', 'Planned', 'VP-05 VP-28', 'Sales, target pace and projection for one CM, with the indicators behind the score.', 'CM profile'],
    ['TP-04', 'Field execution', 'Tab', '#/vpcm/:id?tab=field', 'Planned', 'VP-02 VP-24', 'Check-ins, visits, drive-bys and coverage for one CM’s team.', 'CM profile'],
    ['TP-05', 'Management discipline', 'Tab', '#/vpcm/:id?tab=discipline', 'Planned', 'VP-04 VP-10', 'Nudge health, follow-ups, ignored reminders and overrides for one CM.', 'CM profile'],
    ['TP-06', 'Problem resolution', 'Tab', '#/vpcm/:id?tab=resolution', 'Planned', 'VP-17', 'Escalations raised and closed, time to resolve, repeat issues.', 'CM profile'],
    ['TP-07', 'National SE health', 'Tab', '#/vpteam?tab=health', 'Built', 'VP-41 VP-42 VP-43', 'SE health distribution, the 13-parameter heatmap, weakest pockets and execs needing attention.', 'SEs at risk briefing card'],
    ['TP-08', 'Field activities & coaching', 'Tab', '#/vpcm/:id?tab=fieldx', 'Partial', 'VP-07 VP-08 VP-40', 'Field numbers live in each CM profile’s Field execution tab; call summaries, visit recordings (consent pending) and call-assist adoption are planned.', 'CM profile'],
    ['TP-09', 'Workforce capacity & coverage', 'Tab', '#/vpteam?tab=capacity', 'Built', 'VP-02', 'Headcount, vacancies, leave and territory coverage.', 'CM & Team tabs'],
    ['TP-10', 'Individual SE (read-only)', 'Detail', '#/vpse/:id', 'Partial', 'VP-06', 'Today a drawer; becomes a read-only, audited SE page with no CM actions.', 'SE row anywhere'],
    // CP · Campaigns & Programs
    ['CP-01', 'Campaigns overview', 'Page', '#/vpcampaigns', 'Partial', 'X-24 VP-31', 'Landing shows the campaign list; an overview of live, pending and results is planned.', 'Sidebar'],
    ['CP-02', 'Campaign registry', 'Tab', '#/vpcampaigns', 'Built', 'X-24', 'All national and CM campaigns with owner, scope and status.', 'Campaigns overview'],
    ['CP-03', 'Create / edit campaign', 'Wizard', '#/vpcampaign/new', 'Partial', 'X-24', 'Type, products, period, target area, dark stores, review, publish. Today a modal wizard.', 'Quick actions → Create campaign'],
    ['CP-04', 'CM campaign requests', 'Tab', '#/vpcampaigns?tab=requests', 'Built', 'X-24', 'Proposals from CMs for local dark stores or areas.', 'Needs your attention, Action Centre'],
    ['CP-05', 'Campaign request detail', 'Detail', '#/vpcreq/:id', 'Planned', 'X-24', 'Original request, reason, financial case, timeline; approve, request changes or reject.', 'Campaign requests, Pending decisions'],
    ['CP-06', 'Campaign detail & performance', 'Detail', '#/vpcampaign/:id', 'Partial', 'VP-31', 'Targeted → reached → acknowledged → ordered; attributed GMV. Today a drawer.', 'Registry, after publish'],
    ['CP-07', 'Central programs registry', 'Tab', '#/vpcampaigns?tab=programs', 'Built', 'VP-36', 'Incentive programs with status, scope, payout MTD.', 'Campaigns & Programs tabs'],
    ['CP-08', 'Program builder', 'Wizard', '#/vpprogram/new', 'Partial', 'VP-36 CM-77', 'Same builder as the CM, with city or national scope. Today a modal.', 'Quick actions → Create incentive program'],
    ['CP-09', 'Program detail', 'Detail', '#/vpprogram/:id', 'Planned', 'VP-36', 'One program: rules, targets, earners, payout to date, history.', 'Programs registry'],
    // TI · Targets & Incentives
    ['TI-01', 'Targets overview', 'Page', '#/vptargets', 'Partial', 'VP-16', 'Landing shows achievement; an overview of targets, schemes and payouts is planned.', 'Sidebar, projection KPI'],
    ['TI-02', 'Target management', 'Tab', '#/vptargets?tab=setting', 'Built', 'VP-16 VP-33 VP-34', 'Methods: last month + growth, store templates, derived formula; CM change requests over ±20%.', 'Quick actions → Set or revise targets'],
    ['TI-03', 'Target allocation wizard', 'Wizard', '#/vpallocate', 'Partial', 'VP-32 VP-35', 'Company → cluster → dark store → SE preview, exceptions, validate, publish. SE allocation tab exists.', 'Target management'],
    ['TI-04', 'Published targets & history', 'Tab', '#/vptargets?tab=history', 'Planned', 'VP-16', 'Every published version with who, when, method and the diff.', 'Target management'],
    ['TI-05', 'Incentive performance', 'Tab', '#/vptargets?tab=incentives', 'Planned', 'VP-36 VP-37', 'Earning SEs, slab reach and cost against budget by program and cluster.', 'Targets tabs'],
    ['TI-06', 'Scheme approvals', 'Tab', '#/vptargets?tab=schemes', 'Built', 'VP-15', 'CM and central schemes with cap check, reason and 24 h reminder.', 'Pending decisions'],
    ['TI-07', 'Monthly cohorts & gates', 'Tab', '#/vptargets?tab=cohorts', 'Built', 'VP-37', 'Cohorts, priorities and the fair-workday gate (rule unresolved).', 'Targets tabs'],
    ['TI-08', 'Payout overview', 'Tab', '#/vptargets?tab=payouts', 'Planned', 'VP-36 VP-38', 'Payout by cluster and program, gate cuts, disputes open.', 'Targets tabs'],
    ['TI-09', 'Escalated payout dispute', 'Detail', '#/vpdispute/:id', 'Partial', 'VP-38', 'CM note, history, final accept or reject with reason. Today a list inside Schemes & payouts.', 'Escalations, Scheme approvals'],
    // AC · Action Centre
    ['AC-01', 'Action Centre overview', 'Page', '#/vpactions', 'Partial', 'VP-17', 'Landing shows pending decisions; an overview of all queues is planned.', 'Sidebar, Needs your attention “View all”'],
    ['AC-02', 'Pending decisions', 'Tab', '#/vpactions?tab=approvals', 'Built', 'VP-15 VP-16 X-24', 'Campaign, target and scheme approvals; each opens its own record.', 'Needs your attention'],
    ['AC-03', 'Escalations', 'Tab', '#/vpactions?tab=escalations', 'Built', 'VP-17 VP-38 X-06', 'Open, overdue and resolved escalations from CMs.', 'Needs your attention'],
    ['AC-04', 'Escalation detail', 'Detail', '#/vpescalation/:id', 'Planned', 'VP-17', 'Raised by, evidence, timer, history; resolve or assign action.', 'Escalations'],
    ['AC-05', 'Assigned interventions', 'Tab', '#/vpactions?tab=interventions', 'Built', 'VP-17', 'Corrective actions assigned to CMs and their progress.', 'Action Centre tabs'],
    ['AC-06', 'Request action plan', 'Modal', 'modal:vpActM', 'Built', 'VP-04', 'Ask a CM for a plan: context, due date, baseline, expected outcome.', 'CM profile, cluster drawer, briefing'],
    ['AC-07', 'Action detail', 'Detail', '#/vpaction/:id', 'Planned', 'VP-04', 'Progress, evidence, follow-up; marks task done apart from measured improvement.', 'Assigned interventions'],
    ['AC-08', 'CM stand-in', 'Tab', '#/vpactions?tab=standin', 'Partial', 'VP-18', 'Assign, active banner and revert exist as a modal; scope, dates and audit view planned.', 'CM profile'],
    ['AC-09', 'Decision & action history', 'Tab', '#/vpactions?tab=history', 'Built', 'X-13', 'Every decision and action with who, when and outcome.', 'Action Centre tabs'],
    // RM · Reports & MIS
    ['RM-01', 'Reports overview', 'Page', '#/vpreports', 'Partial', 'X-28', 'Landing shows the library; an overview of recent, requested and scheduled is planned.', 'Sidebar'],
    ['RM-02', 'Report library', 'Tab', '#/vpreports', 'Built', 'X-28', 'Standard reports shared with the CM library, at national scope.', 'Reports overview'],
    ['RM-03', 'Report viewer', 'Detail', '#/vpreport/:id', 'Planned', 'X-28 X-30', 'One generated report with filters, table, export.', 'Report library'],
    ['RM-04', 'Report builder', 'Wizard', '#/vpreport/build', 'Partial', 'X-28', 'Pick report, scope, period, columns. Today a generate modal.', 'Report library'],
    ['RM-05', 'Saved & scheduled', 'Tab', '#/vpreports?tab=saved', 'Planned', 'X-28', 'Saved configurations; scheduling is a proposed enhancement.', 'Reports tabs'],
    ['RM-06', 'Executive business review', 'Tab', '#/vpreports?tab=summaries', 'Built', 'VP-11 VP-19', 'Weekly leadership summary and systemic issues.', 'Reports tabs'],
    ['RM-07', 'Request report / explanation', 'Modal', 'modal:vpRrM', 'Built', 'X-28', 'Generate now from data, or ask a CM for an explanation with owner and due date.', 'Quick actions → Request business report'],
    ['RM-08', 'CM request detail', 'Detail', '#/vpreq/:id', 'Planned', 'X-28', 'Request, owner, deadline, CM response, VP review and closure.', 'Requests to CMs'],
    ['RM-09', 'Export history', 'Tab', '#/vpreports?tab=exports', 'Planned', 'X-30', 'Every export with who, when, scope and file.', 'Reports tabs'],
    // CO · Communications
    ['CO-01', 'Communications overview', 'Page', '#/vpcomms', 'Partial', 'VP-12 VP-13', 'Landing shows broadcasts; an overview with acknowledgement rates is planned.', 'Sidebar'],
    ['CO-02', 'Compose broadcast', 'Modal', 'modal:vpBcM', 'Built', 'VP-12', 'Mandate, Critical or Tip of the day with audience rules.', 'Communications'],
    ['CO-03', 'Broadcast log', 'Tab', '#/vpcomms', 'Built', 'VP-13 X-32', 'Every broadcast with reach and acknowledgement.', 'Communications'],
    ['CO-04', 'AI national nudge suggestions', 'Tab', '#/vpcomms?tab=suggested', 'Built', 'VP-14', 'Suggested national nudges to send or dismiss.', 'Communications tabs'],
    ['CO-05', 'Nudge effectiveness', 'Tab', '#/vpcomms?tab=health', 'Partial', 'VP-10', 'Nudge health per CM exists; outcome effectiveness is planned.', 'Communications tabs'],
    ['CO-06', 'Manager push & template adoption', 'Tab', '#/vpcomms?tab=push', 'Planned', 'VP-30', 'Manager push log and WhatsApp template adoption by CM.', 'Communications tabs'],
    // SG · Settings & Governance
    ['SG-01', 'Settings overview', 'Page', '#/admin', 'Partial', 'X-17', 'Landing shows My account; a governance overview is planned.', 'Sidebar'],
    ['SG-02', 'Business rules & thresholds', 'Tab', '#/admin?s=rules', 'Planned', 'X-18', 'Idle, late start, zero order, drive-by, pace, fair-day, lapse, ramp, returns.', 'Settings'],
    ['SG-03', 'Edit / propose rule', 'Wizard', '#/vprule/:id', 'Planned', 'X-17 X-18', 'Current vs proposed, affected users and incentives, simulation, effective date.', 'Business rules'],
    ['SG-04', 'Configuration approval queue', 'Tab', '#/admin?s=approvals', 'Planned', 'X-17', 'Rule changes proposed by admin awaiting VP decision.', 'Pending decisions'],
    ['SG-05', 'Rule audit', 'Tab', '#/admin?s=audit', 'Planned', 'X-13', 'Every rule version with who, when and why.', 'Settings'],
    ['SG-06', 'CM health model', 'Tab', '#/admin?s=cmhealth', 'Planned', 'New (agreed)', 'Four dimensions; weights stay configurable and are not final.', 'CM profile'],
    ['SG-07', 'SE health model', 'Tab', '#/admin?s=sehealth', 'Planned', 'VP-43', 'The 13 documented parameters and their thresholds.', 'National SE health'],
    ['SG-08', 'Access rights', 'Tab', '#/admin?s=access', 'Built', 'X-02 X-31', 'Permission matrix (view only for the VP by default).', 'Settings'],
    ['SG-09', 'Account & profile', 'Tab', '#/admin?s=account', 'Built', 'X-01', 'Name, role, scope, sign-in.', 'Profile menu'],
  ];
  const MOD = { CC: ['Command Centre', '#/vpcommand'], SA: ['Sales & Business Analytics', '#/vpanalytics'], TP: ['CM & Team Performance', '#/vpteam'], CP: ['Campaigns & Programs', '#/vpcampaigns'], TI: ['Targets & Incentives', '#/vptargets'], AC: ['Action Centre', '#/vpactions'], RM: ['Reports & MIS', '#/vpreports'], CO: ['Communications', '#/vpcomms'], SG: ['Settings', '#/admin'] };
  // names as in the Master Tracker (24 Nov)
  const TNAME = { 'CC-01': 'National Command Centre', 'CC-02': 'AI insight drawer', 'SA-05': 'Customer segment / mechanic detail', 'SA-10': 'Business opportunities & risks', 'TP-01': 'CM performance overview', 'TP-02': 'Individual CM profile', 'TP-03': 'Business delivery detail', 'TP-04': 'Field execution detail', 'TP-05': 'Management discipline detail', 'TP-06': 'Problem resolution detail', 'TP-09': 'Capacity & coverage', 'TP-10': 'SE detail (read-only)', 'CP-02': 'All campaigns registry', 'CP-03': 'Create / edit campaign wizard', 'CP-08': 'Central program builder', 'CP-09': 'Program detail & results', 'TI-01': 'Targets & incentives overview', 'TI-03': 'Target builder & allocation', 'TI-04': 'Target detail & revisions', 'TI-06': 'Incentive scheme approvals', 'AC-03': 'Escalations list', 'AC-07': 'Action detail & progress', 'AC-08': 'CM stand-in assignment', 'RM-04': 'Report builder / filters', 'RM-08': 'CM report request detail', 'RM-09': 'Exports / generated history', 'CO-03': 'Broadcast log & detail', 'CO-04': 'AI-suggested national nudges', 'SG-02': 'Business rules library', 'SG-03': 'Edit / propose rule change', 'SG-05': 'Rule history & audit', 'SG-08': 'Access & permissions', 'SG-09': 'Account & preferences' };
  RAW.forEach((r) => { if (TNAME[r[0]]) r[1] = TNAME[r[0]]; });
  const VPS = RAW.map(([id, name, type, route, status, feats, purpose, from]) => ({ id, name, type, route, status, feats, purpose, from, mod: id.slice(0, 2) }));
  P.VPS = VPS; P.VPS_MOD = MOD;
  const byId = (id) => VPS.find((s) => s.id === id);

  /* ---------- planned screen ---------- */
  const tone = { Built: 'ok', Partial: 'high', Planned: 'med' };
  const LBL = { Built: 'Built', Partial: 'Partly built', Planned: 'Later phase' }; /* 8 Dec UX review: same words as the screen pill */ P.VPS_LBL = LBL;
  const now = { 'CP-03': ['Open the current campaign wizard', 'data-act="vpCampNew"'], 'CP-08': ['Open the current program builder', 'data-act="vpProgEdit" data-id=""'], 'RM-04': ['Open the current report generator', 'data-act="vpGen" data-t=""'], 'TI-03': ['Open the SE allocation tab', 'data-act="go" data-href="#/vptargets?tab=allocation"'], 'TP-10': ['Open the SE list', 'data-act="go" data-href="#/vpteam?tab=attn"'], 'CP-06': ['Open the campaign list', 'data-act="go" data-href="#/vpcampaigns"'], 'TI-09': ['Open Schemes & payouts', 'data-act="go" data-href="#/vptargets?tab=schemes"'], 'AC-08': ['Assign a stand-in from a CM profile', 'data-act="go" data-href="#/vpteam"'] };
  P.vpPlanned = (id, arg) => { const s = byId(id); if (!s) return P.empty('Screen not found', '', 'info'); const m = MOD[s.mod]; const n = now[id];
    return `<section class="cc5 vp-plan"><div class="vp-planh"><span class="vp-ori2 n">${ic('layers', 16)}</span><div><span class="vp-planid">${s.id} · ${esc(s.type)}${arg ? ` · ${esc(arg)}` : ''}</span><h3>${esc(s.name)}</h3></div><span class="tmx-pri ${tone[s.status]}">${s.status === 'Planned' ? 'Later phase' : 'Partly built'}</span></div>
      <p class="vp-planp">${esc(s.purpose)}</p>
      <dl class="vp-pland"><div><dt>Opened from</dt><dd>${esc(s.from)}</dd></div><div><dt>Feature list</dt><dd>${esc(s.feats)}</dd></div><div><dt>Module</dt><dd>${esc(m[0])}</dd></div></dl>
      <div class="vp-plana"><a class="btn sm" href="${m[1]}">${ic('left', 14)}Back to ${esc(m[0])}</a>${n ? `<button type="button" class="btn sm" ${n[1]}>${esc(n[0])}</button>` : ''}</div>
      <div class="vp-note">${ic('info', 13)}<span>This screen will be finished in a later phase, so nothing here is final.</span></div></section>`; };
  // planned tab inside an existing page: route name + tab key → planned body, else null
  const TABKEY = {}; VPS.forEach((s) => { const m = /^#\/(\w+)(?:\/:id)?\?(?:tab|s)=(\w+)/.exec(s.route); if (m && s.status !== 'Built') TABKEY[m[1] + ':' + m[2]] = s.id; });
  const NEWTAB = ['AC-08']; // partial screens whose tab is new (the existing feature lives elsewhere for now)
  P.vpPT = (route, tab) => { const id = TABKEY[route + ':' + tab]; const s = id && byId(id); return s && (s.status === 'Planned' || NEWTAB.includes(id)) ? `<div class="vp-plant">${P.vpPlanned(id)}</div>` : null; };

  /* ---------- detail routes for planned screens ---------- */
  const vpRoute = (name, title, render, o = {}) => P.route(name, Object.assign({ title, hdr2: true, noPeriod: true, filters: [], render }, o));
  const DET = [
    ['vpmechanic', 'SA-05'], ['vporder', 'SA-07'], ['vpse', 'TP-10'], ['vpcreq', 'CP-05'], ['vpdispute', 'TI-09'], ['vpallocate', 'TI-03'],
    ['vpescalation', 'AC-04'], ['vpaction', 'AC-07'], ['vpreq', 'RM-08'], ['vprule', 'SG-03'],
  ];
  DET.forEach(([rn, id]) => { const s = byId(id); const m = MOD[s.mod];
    vpRoute(rn, s.name, (R) => `<div class="vp">${P.vpPlanned(id, R.arg)}</div>`, { crumbs: (R) => [[m[0], m[1]], [s.name + (R.arg ? ' · ' + R.arg : '')]] }); });
  // one route each for campaign / program / report: "new" or "build" opens the wizard screen, an id opens the detail screen
  const two = (rn, wiz, det, wkey) => { const sw = byId(wiz), sd = byId(det), m = MOD[sd.mod];
    vpRoute(rn, (R) => (R.arg === wkey || !R.arg ? sw : sd).name, (R) => `<div class="vp">${P.vpPlanned(R.arg === wkey || !R.arg ? wiz : det, R.arg === wkey ? '' : R.arg)}</div>`, { crumbs: (R) => [[m[0], m[1]], [(R.arg === wkey || !R.arg ? sw : sd).name]] }); };
  two('vpcampaign', 'CP-03', 'CP-06', 'new'); two('vpprogram', 'CP-08', 'CP-09', 'new'); two('vpreport', 'RM-04', 'RM-03', 'build');

  // CC-02 · AI evidence drawer (planned shell; opened with data-act="vpEvidence" data-k="<insight>")
  P.A.vpEvidence = (d) => { P.S.drawer = { n: 'vpEvD', k: d.k || '' }; };
  P.drawers.vpEvD = (d) => ({ title: 'AI evidence', sub: 'CC-02 · planned screen', body: `<div class="vp-dw">${P.vpPlanned('CC-02', d.k)}</div>` });

  // VP pages without breadcrumbs showed the CM's name above the title; show the VP instead
  const hero0 = P.hero; P.hero = (w) => { const h = hero0(w); return P.role && P.role() === 'vp' ? h.replace(`${esc(D.manager.name)} · Manager`, `${esc(P.vpH.VP.name)} · VP of Sales`) : h; };

  /* ---------- screen map: every screen ID, its route and status ---------- */
  const link = (s) => { if (/^#\//.test(s.route)) { const h = s.route.replace(':cl', 'EST').replace(':id', s.route.startsWith('#/vpcm/') ? 'EST' : 'sample'); return `<a href="${h}">${esc(s.route)}</a>`; }
    return `<code>${esc(s.route)}</code>`; };
  function screens() {
    const cnt = (st) => VPS.filter((s) => s.status === st).length;
    return `<div class="vp"><div class="vp-k4 vp-scr">${['Built', 'Partial', 'Planned'].map((st) => `<div class="cc5 c5-kpi"><div class="c5-kh"><span>${LBL[st]}</span></div><div class="c5-hero"><b class="num">${cnt(st)}</b></div><div class="c5-vs">of ${VPS.length} screens</div></div>`).join('')}</div>
      ${Object.entries(MOD).map(([k, m]) => `<section class="vp-sec"><div class="vp-sh"><h3>${esc(m[0])}</h3><span class="vp-mu">${k} · ${VPS.filter((s) => s.mod === k).length} screens</span></div><div class="vp-tw"><table class="c5-t vp-scrt"><thead><tr><th>ID</th><th>Screen</th><th>Type</th><th>Route</th><th>Status</th><th>Features</th></tr></thead><tbody>
        ${VPS.filter((s) => s.mod === k).map((s) => `<tr><td><b>${s.id}</b></td><td>${esc(s.name)}</td><td>${s.type}</td><td>${link(s)}</td><td><span class="tmx-pri ${tone[s.status]}">${LBL[s.status]}</span></td><td class="vp-mu">${esc(s.feats)}</td></tr>`).join('')}</tbody></table></div></section>`).join('')}</div>`;
  }
  vpRoute('vpscreens', 'VP screen map', screens, { crumbs: () => [['Settings', '#/admin'], ['VP screen map']] });

  P.css && P.css(`
  .vp-plan{display:flex;flex-direction:column;gap:16px;padding:24px!important;max-width:760px}
  .vp-planh{display:flex;align-items:center;gap:12px}.vp-planh>div{flex:1;min-width:0}.vp-planh h3{margin:2px 0 0;font-size:18px;font-weight:500;color:#14224a}
  .vp-planid{font-size:12px;font-weight:600;letter-spacing:.04em;color:#6d7794}
  .vp-planp{margin:0;font-size:14px;line-height:1.55;color:#33405e}
  .vp-pland{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0}.vp-pland dt{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#6d7794}.vp-pland dd{margin:4px 0 0;font-size:13px;color:#111a33}
  .vp-plana{display:flex;gap:8px;flex-wrap:wrap}
  .vp-plant{margin-top:4px}
  .vp .vp-scr{grid-template-columns:repeat(3,minmax(0,1fr))}
  .vp-scrt td{font-size:13px}.vp-scrt code{font-size:12px}
  @media (max-width:640px){.vp-pland{grid-template-columns:1fr}}
  `);
})();
