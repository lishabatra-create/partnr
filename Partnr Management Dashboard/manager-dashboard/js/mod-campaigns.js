/* Module 9 — Campaigns · 18 Nov 2026 rebuild: global campaigns (set by the VP) and local campaigns (requested by the CM).
   Screens and measures: the "18 Nov 2026 rebuild" section near the end (overview3 · detail3 · request3). Older renderers below are kept only for reference.
   --- previous header ---
   Module 9 — Campaigns (redesign, 16 Nov 2026 brief)
   Overview #/campaigns · detail #/campaigns/<id> (legacy #/campaign/<id>) · wizard #/campaigns/new[?id=&obj=&ses=&stores=&name=&from=]
   Every number is derived from the shared sample data (D.ses, D.mechanics, D.orders, D.interactions, D.beats). Nothing is hard-coded for display.
   Rules marked "Provisional" are working assumptions, not client-confirmed (see CLAUDE.md). */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const ic = (n, s = 14) => P.ic(n).replace('<svg ', `<svg style="width:${s}px;height:${s}px;flex:none" `);
  const B = (v) => `<b>${v}</b>`;
  const DAY = 864e5;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const TODAY = new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate());
  const YR = TODAY.getFullYear();
  const dOf = (s) => {
    if (s instanceof Date) return s;
    if (!s) return null;
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
    const m = /^(\d{1,2})\s+([A-Za-z]{3})/.exec(String(s)); if (!m) return null;
    return new Date(YR, MON.indexOf(m[2][0].toUpperCase() + m[2].slice(1, 3).toLowerCase()), +m[1]);
  };
  const fmtD = (d) => (d ? d.getDate() + ' ' + MON[d.getMonth()] : '—');
  const isoD = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const agoOf = (d) => Math.round((TODAY - d) / DAY); // days before today (0 = today)
  const dateAgo = (n) => new Date(TODAY.getTime() - n * DAY);
  const isWork = (d) => d.getDay() !== 0; // Sundays carry no expectation (same as Team › Performance insights)
  const workDays = (a, b) => { let n = 0; for (let t = new Date(a); t <= b; t = new Date(t.getTime() + DAY)) if (isWork(t)) n++; return n; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const short = (st) => P.storeName(st);
  const first = (n) => String(n || '').split(' ')[0];
  const plural = (n, w, ws) => `${P.num(n)} ${n === 1 ? w : ws || w + 's'}`;

  /* ================= Objectives (each has its own primary success metric) ================= */
  const OBJ = {
    partnr: { k: 'partnr', l: 'Partnr brand switching', s: 'Partnr switch', m: 'Partnr GMV', mL: 'Partnr GMV from focus products', money: 1, icon: 'partnr', co: 'opp=partnr', visit: 'partnr_switch', focus: 'product',
      outcome: 'Shops buying a competing oil brand switch to Partnr', seDo: 'Pitch the Partnr focus products at every visit to shops that buy another oil brand, and ask for a trial order.', rule: 'Shops buying a competing oil brand, or with a Partnr share under 20%', sec: ['orders', 'gmv', 'buyers'] },
    react: { k: 'react', l: 'Reactivation of inactive customers', s: 'Reactivation', m: 'Reactivated customers', mL: 'Lapsed customers who ordered again (₹1,200+)', money: 0, icon: 'refresh', co: 'kpi=inactive', visit: 'reactivation', focus: 'field',
      outcome: 'Lapsed customers place a ₹1,200+ order again', seDo: 'Visit or call your lapsed customers first, ask why they stopped and offer the win-back terms.', rule: 'Ordered before, no order in 60+ days (inactive)', sec: ['gmv', 'orders'] },
    first: { k: 'first', l: 'First-order conversion', s: 'First orders', m: 'First-time customers', mL: 'Onboarded customers placing a first ₹1,200+ order', money: 0, icon: 'userplus', co: 'opp=firstorder', visit: 'first_order', focus: 'field',
      outcome: 'Onboarded shops place their first ₹1,200+ order', seDo: 'Help onboarded shops place their first order: show the app, explain payment and delivery, and take the order on the visit.', rule: 'Onboarded or registered, no order yet (KYC verified)', sec: ['gmv', 'orders'] },
    cross: { k: 'cross', l: 'Category cross-sell', s: 'Cross-sell', m: 'Category GMV', mL: 'GMV from focus products', money: 1, icon: 'cart', co: 'opp=partnr', visit: 'add_line', focus: 'product',
      outcome: 'Regular buyers add the focus category to their orders', seDo: 'Add the focus category to every order from your regular buyers; check what they stock today.', rule: 'Regular buyers (active, new or reactivated)', sec: ['orders', 'buyers'] },
    repeat: { k: 'repeat', l: 'Repeat-purchase growth', s: 'Repeat purchase', m: 'Repeat orders', mL: 'Qualifying repeat orders (₹1,200+)', money: 0, icon: 'swap', co: 'opp=reorder', visit: 'repeat', focus: 'field',
      outcome: 'Regular buyers reorder on their usual cycle', seDo: 'Call regulars who are due to reorder before they buy elsewhere; confirm their usual order.', rule: 'Ordered 2+ times in the last 90 days', sec: ['gmv', 'buyers'] },
  };
  const OBJ_ALIAS = { reactivation: 'react', winback: 'react', first_order: 'first', firstorder: 'first', partnr_switch: 'partnr', partnr: 'partnr', add_line: 'cross', cross: 'cross', crosssell: 'cross', repeat: 'repeat', reorder: 'repeat', react: 'react', first: 'first' };
  const QUAL = 1200; // ₹1,200+ counts a new / reactivated customer (cohort gate rule, D.cohorts) — Provisional for campaigns
  const isMoney = (c) => !!OBJ[c.obj].money;
  const fmtM = (c, v) => (isMoney(c) ? P.inr(v) : P.num(Math.round(v)));
  const fmtMk = (c, v) => (isMoney(c) ? P.inr(v, { k: 1 }) : P.num(Math.round(v)));
  const mUnit = (c) => (isMoney(c) ? OBJ[c.obj].m : OBJ[c.obj].m.toLowerCase());

  /* ================= Lifecycle ================= */
  // Internal status values stay compatible with other modules (Command Centre, My Team, search): Active · Upcoming · Draft · Pending Approval · Completed.
  const ST = {
    Draft: { l: 'Draft', tone: '', ord: 4 }, 'Pending Approval': { l: 'Pending approval', tone: 'yellow', ord: 2 }, 'Changes requested': { l: 'Changes requested', tone: 'red', ord: 3 },
    Rejected: { l: 'Rejected', tone: 'red', ord: 8 }, Upcoming: { l: 'Scheduled', tone: 'blue', ord: 1 }, Active: { l: 'Active', tone: 'green', ord: 0 },
    Paused: { l: 'Paused', tone: 'yellow', ord: 5 }, Cancelled: { l: 'Cancelled', tone: '', ord: 9 }, Completed: { l: 'Completed', tone: '', ord: 6 },
  };
  const LIFE = [['Active', 'Active'], ['Upcoming', 'Scheduled'], ['Pending Approval', 'Pending approval'], ['Draft', 'Draft'], ['Completed', 'Completed']];
  const stPill = (st) => { const x = ST[st] || { l: st, tone: '' }; return `<span class="c5-pill cpx-st ${x.tone}">${esc(x.l)}</span>`; };
  const NH = () => D.manager.reportsTo; const VP = () => D.manager.vp;
  const SEP = 'Sandeep (SEP)';

  /* ================= Central customer offers (read-only; owned by the pricing team) ================= */
  const OFFERS = [
    { id: 'OF-PSW', name: 'Partnr Switch: 5% off on 2 packs', obj: ['partnr'], skus: ['P-OIL-SN5', 'P-OIL-SL'], from: '1 Nov', to: '30 Nov', geo: 'NC1 · North', elig: 'Shops buying a competing engine oil', cap: 'Max ₹250 per order' },
    { id: 'OF-WB7', name: 'Win-back: 7% off, up to ₹300, on ₹1,500+', obj: ['react'], skus: [], from: '1 Nov', to: '30 Nov', geo: 'NC1 · North', elig: 'No order in 30+ days', cap: 'One use per shop' },
    { id: 'OF-FO1', name: 'First order: ₹100 off on ₹1,200+', obj: ['first'], skus: [], from: '1 Nov', to: '15 Nov', geo: 'NC1 · North', elig: 'KYC-verified, never ordered', cap: 'First order only' },
    { id: 'OF-BRK', name: 'Brakes: ₹150 off on ₹1,500+', obj: ['cross'], skus: ['P-BS', 'ASK-BS', 'ASK-DP'], from: '3 Nov', to: '23 Nov', geo: 'Gurgaon, Faridabad', elig: 'All transacting shops', cap: 'Twice per shop' },
    { id: 'OF-CK', name: 'Free chain lube with 2 chain kits', obj: ['cross'], skus: ['HERO-CK', 'ROL-CK', 'TVS-CK', 'P-CK'], from: '16 Nov', to: '6 Dec', geo: 'NC1 · North', elig: 'All transacting shops', cap: 'While stocks last' },
    { id: 'OF-RPT', name: 'Reorder reward: 2% back on repeat ₹2,000+', obj: ['repeat'], skus: [], from: '1 Nov', to: '15 Nov', geo: 'NC1 · North', elig: '2+ orders in 90 days', cap: '₹200 per month' },
    { id: 'OF-FEST', name: 'Festive lubes combo', obj: ['cross', 'partnr'], skus: ['P-OIL-SN5', 'CAS-ACT', 'P-GEAR'], from: '10 Oct', to: '31 Oct', geo: 'NC1 · North', elig: 'All transacting shops', cap: 'Combo pricing' },
  ];
  const offerById = Object.fromEntries(OFFERS.map((o) => [o.id, o]));
  const progById = (id) => (D.programs || []).find((p) => p.id === id);

  /* ================= Campaign records (shape kept compatible with D.campaigns users) ================= */
  const ALL_SE = () => D.ses.map((s) => s.id);
  const SEED = [
    { id: 'CMP-PS20', name: 'Partnr 20W40 Switch Drive', obj: 'partnr', status: 'Active', start: '1 Nov', end: '30 Nov', geo: { clusters: ['NC1'] }, skus: ['P-OIL-SN5', 'P-OIL-SL'], offer: 'OF-PSW', prog: 'INC-PBM', owner: 'Category team', created: '24 Oct', rate: 920, prio: 'High', beat: true,
      desc: 'Switch engine-oil buyers to Partnr Synthetic 20W40' },
    { id: 'CMP-BRK', name: 'Brake Parts Booster', obj: 'cross', status: 'Active', start: '3 Nov', end: '23 Nov', geo: { cities: ['GGN', 'FBD', 'SNP', 'MNS'] }, skus: ['P-BS', 'ASK-BS', 'ASK-DP'], offer: 'OF-BRK', owner: 'Category team', created: '28 Oct', rate: 730, prio: 'Normal', beat: true,
      desc: 'Grow brake parts value per mechanic' },
    { id: 'CMP-WB11', name: 'Win-back November', obj: 'react', status: 'Active', start: '1 Nov', end: '30 Nov', geo: { clusters: ['NC1'] }, skus: [], offer: 'OF-WB7', owner: 'Sales ops', created: '25 Oct', rate: 0.66, prio: 'High', beat: true,
      desc: 'Reactivate high-value inactive mechanics' },
    { id: 'CMP-FOE', name: 'East NCR First Orders', obj: 'first', status: 'Active', start: '2 Nov', end: '14 Nov', geo: { stores: ['GZB-SBD', 'GZB-RJN', 'GNO', 'NOI-63', 'NOI-18'] }, skus: [], offer: 'OF-FO1', owner: 'me', created: '30 Oct', rate: 0.75, prio: 'Normal', beat: true,
      desc: 'Convert onboarded shops in Ghaziabad and Noida to a first order' },
    { id: 'CMP-RPT', name: 'Delhi Regulars Reorder', obj: 'repeat', status: 'Active', start: '4 Nov', end: '24 Nov', geo: { cities: ['DEL'] }, skus: [], offer: 'OF-RPT', owner: 'me', created: '1 Nov', rate: 1.75, prio: 'Normal', beat: true,
      desc: 'Keep Delhi regulars on their usual reorder cycle' },
    { id: 'CMP-CK', name: 'Chain Kit Season', obj: 'cross', status: 'Upcoming', start: '16 Nov', end: '6 Dec', geo: { clusters: ['NC1'] }, skus: ['HERO-CK', 'ROL-CK', 'TVS-CK', 'P-CK'], offer: 'OF-CK', owner: 'Category team', created: '6 Nov', rate: 450, prio: 'Normal', beat: true,
      desc: 'Pre-winter chain kit replacement push', approvedBy: 'nh' },
    { id: 'CMP-SPK', name: 'Spark Plug Cross-sell', obj: 'cross', status: 'Pending Approval', start: '20 Nov', end: '20 Dec', geo: { clusters: ['NC1'] }, skus: ['CH-SPB', 'CH-SPS', 'BSH-SP', 'P-SP'], offer: null, owner: 'me', created: '7 Nov', rate: 160, prio: 'Normal', beat: true,
      desc: 'Add spark plugs to every engine-oil order', inc: { metric: 'Spark plug orders', thr: 12, amt: 400, slabs: [[12, 400], [20, 750]], status: 'Pending', why: 'Spark plugs are on 9% of oil orders; a small per-SE reward should lift attach.' }, submitted: '8 Nov' },
    { id: 'CMP-WB6', name: 'Reactivation catch-up · 6 SEs', obj: 'react', status: 'Changes requested', start: '17 Nov', end: '28 Nov', geo: { ses: 'react6' }, skus: [], offer: 'OF-WB7', owner: 'me', created: '6 Nov', rate: 1.1, prio: 'High', beat: true,
      desc: 'Six SEs behind on reactivation focus on their lapsed customers', submitted: '7 Nov', ask: 'Target is higher than the lapsed customers these 6 SEs have. Bring it within reach or add SEs.' },
    { id: 'CMP-SNP1', name: 'Sonipat First Orders', obj: 'first', status: 'Draft', start: '17 Nov', end: '30 Nov', geo: { stores: ['SNP'] }, skus: [], offer: null, owner: 'me', created: '9 Nov', rate: 0.35, prio: 'Normal', beat: true,
      desc: 'Convert KYC-verified mechanics in Sonipat to a first order' },
    { id: 'CMP-CLT', name: 'Clutch Cable Push', obj: 'cross', status: 'Cancelled', start: '5 Nov', end: '25 Nov', geo: { cities: ['GGN', 'FBD', 'SNP', 'MNS'] }, skus: ['CAB-ACC', 'CAB-CLT', 'P-CAB'], offer: null, owner: 'me', created: '29 Oct', rate: 300, prio: 'Normal', beat: true,
      desc: 'Add clutch cables to brake orders', cancelled: '4 Nov', cancelWhy: 'Same SEs and shops as Brake Parts Booster in Gurgaon and Faridabad; merged to avoid competing priorities.' },
    { id: 'CMP-DIW', name: 'Diwali Lubes Push', obj: 'cross', status: 'Completed', start: '10 Oct', end: '31 Oct', geo: { clusters: ['NC1'] }, skus: ['P-OIL-SN5', 'CAS-ACT', 'P-GEAR', 'P-LUBE'], offer: 'OF-FEST', owner: 'Category team', created: '1 Oct', rate: 670, prio: 'High', beat: true,
      desc: 'Festive lubricant stocking', spend: 1 },
    { id: 'CMP-WB10', name: 'Win-back October', obj: 'react', status: 'Completed', start: '1 Oct', end: '31 Oct', geo: { clusters: ['NC1'] }, skus: [], offer: 'OF-WB7', owner: 'Sales ops', created: '24 Sep', rate: 0.42, prio: 'High', beat: true,
      desc: 'Reactivate lapsed mechanics before the festive season', spend: 1 },
  ];
  // SE groups that seeded campaigns use ("6 SEs behind on reactivation"): picked from the data, not by name
  const react6 = () => D.ses.filter((s) => s.target && s.p && s.p.mtd).map((s) => ({ s, r: s.p.mtd.react / Math.max(0.5, s.target.react / D.monthDays * D.elapsedDays) })).sort((a, b) => a.r - b.r).slice(0, 6).map((x) => x.s.id);

  function seedCampaigns() {
    const keep = Object.fromEntries((D.campaigns || []).map((c) => [c.id, c]));
    const out = SEED.map((x) => {
      const c = Object.assign({}, keep[x.id] || {}, x);
      c.owner = x.owner === 'me' ? D.manager.name : x.owner;
      c.objective = x.desc; c.scope = scopeClusters(c); c.kpi = OBJ[c.obj].m;
      c.offerTxt = c.offer && offerById[c.offer] ? offerById[c.offer].name : 'None (no customer discount)';
      c.hist = histFor(c); c.v = 1;
      if (c.status === 'Pending Approval') c.approval = { by: NH().name, level: 'VP', submitted: c.submitted };
      return c;
    });
    D.campaigns.length = 0; out.forEach((c) => D.campaigns.push(c));
  }
  function scopeClusters(c) { return P.uniq(geoSes(c).map((s) => s.cluster)); }
  function histFor(c) {
    const h = [{ at: c.created, by: c.owner, what: 'Created as draft' }];
    const ap = c.approvedBy === 'vp' ? VP().name : NH().name;
    if (['Pending Approval', 'Changes requested', 'Upcoming', 'Active', 'Completed', 'Cancelled', 'Paused'].includes(c.status)) h.push({ at: c.submitted || c.created, by: c.owner, what: 'Submitted for approval' });
    if (c.status === 'Changes requested') h.push({ at: '9 Nov', by: NH().name + ' · VP', what: 'Asked for changes', note: c.ask });
    if (['Upcoming', 'Active', 'Completed', 'Paused', 'Cancelled'].includes(c.status)) h.push({ at: c.submitted || c.created, by: ap + ' · VP', what: 'Approved' });
    if (c.status === 'Upcoming') h.push({ at: c.created, by: 'System', what: 'Scheduled · starts ' + c.start, note: 'Beat plans include it from ' + c.start });
    if (['Active', 'Completed', 'Paused'].includes(c.status)) h.push({ at: c.start, by: 'System', what: 'Went live', note: 'AI beat plans started prioritising the audience' });
    if (c.id === 'CMP-PS20') h.push({ at: '5 Nov', by: NH().name + ' · VP', what: 'Target raised', note: 'Partnr target raised 10% after the first week' });
    if (c.id === 'CMP-WB11') h.push({ at: '6 Nov', by: c.owner, what: 'Audience updated', note: 'Dynamic audience: customers who lapse during the campaign are added' });
    if (c.status === 'Cancelled') h.push({ at: c.cancelled, by: NH().name + ' · VP', what: 'Cancelled', note: c.cancelWhy });
    if (c.status === 'Completed') h.push({ at: c.end, by: 'System', what: 'Completed', note: 'Results frozen for the performance review' });
    if (c.inc && c.inc.status === 'Pending') h.push({ at: c.submitted, by: c.owner, what: 'SE incentive proposed', note: `Waiting for ${SEP} / VP · not shared with SEs` });
    return h;
  }

  /* ================= Audience ================= */
  // SEs in the campaign's geography or chosen group. Only the CM's own SEs can ever be in it (out-of-scope SEs are never listed).
  function geoSes(c) {
    const g = c.geo || {};
    if (g.ses) { const ids = g.ses === 'react6' ? react6() : P.list(Array.isArray(g.ses) ? g.ses.join(',') : g.ses); return ids.map((id) => D.seById[id]).filter(Boolean); }
    return D.ses.filter((s) => (!(g.clusters || []).length || g.clusters.includes(s.cluster)) && (!(g.cities || []).length || g.cities.includes(s.city)) && (!(g.stores || []).length || g.stores.includes(s.store)) && (!g.cohorts || !g.cohorts.length || g.cohorts.includes(s.cohort)));
  }
  // Mechanic eligibility per objective (client terms; refinements from the wizard)
  const ELIG = {
    partnr: (m) => m.opp === 'partnr_switch' || (!!m.otherOilBrand && m.partnrShare < 0.2 && ['active', 'atrisk', 'reactivated', 'new'].includes(m.life)),
    react: (m) => m.gmvLife > 0 && (['inactive', 'reactivated'].includes(m.life) || (m.lastOrderDays != null && m.lastOrderDays >= 60)), // client 13 Nov: inactive = 60 days without an order
    first: (m) => ['firstpending', 'neverordered', 'new'].includes(m.life),
    cross: (m) => ['active', 'reactivated', 'new'].includes(m.life),
    repeat: (m) => ['active', 'reactivated'].includes(m.life) && m.orders90 >= 2,
  };
  const exclWhy = (c, m) => (c.obj === 'first' && m.kyc === 'KYC pending' ? 'KYC pending' : null);
  function refineOK(c, m) {
    const r = c.ref || {};
    if (r.pot && r.pot.length && !r.pot.includes(m.potential)) return false;
    if (r.inact && c.obj === 'react' && !(m.lastOrderDays == null || m.lastOrderDays >= +r.inact)) return false;
    if (r.brand && !m.otherOilBrand) return false;
    if (r.life && r.life.length && !r.life.includes(m.life)) return false;
    return true;
  }

  /* ================= Engine: contacts, attribution, pace ================= */
  const CACHE = {};
  const span = (c) => { const a = dOf(c.start), b = dOf(c.end); return { a, b }; };
  function timeOf(c) {
    const { a, b } = span(c); const total = Math.max(1, workDays(a, b));
    let el;
    if (c.status === 'Completed' || TODAY > b) el = total;
    else if (TODAY < a || !['Active', 'Paused'].includes(c.status)) el = 0;
    else el = workDays(a, dateAgo(1)) + (isWork(TODAY) ? D.dayProgress : 0);
    const left = Math.max(0, total - el); const calLeft = Math.max(0, Math.round((b - TODAY) / DAY));
    return { a, b, total, el, left, share: el / total, calLeft, dur: Math.round((b - a) / DAY) + 1, started: TODAY >= a, ended: TODAY > b };
  }
  const reachRate = (s) => clamp((s.p.mtd.visitsC / Math.max(1, s.p.mtd.visitsP)) * (0.62 + 0.3 * s.skill), 0.18, 0.96);
  // how strongly an SE works this campaign's audience (seeded per campaign × SE; skilled SEs lean higher)
  const ENG = {}; const engage = (c, s) => { const k = c.id + s.id; if (ENG[k] == null) ENG[k] = clamp(0.42 + 0.72 * D.seeded('eng' + k)() + (s.skill - 1) * 0.5, 0.22, 1.25); return ENG[k]; };
  const OUT_NC = ['Interested', 'Follow-up set', 'Not interested', 'Price objection', 'Owner not available', 'Ordered elsewhere'];
  // engine result for one campaign (full scope); cached per campaign version
  function calc(c) {
    const key = c.id + ':' + c.v; if (CACHE[key]) return CACHE[key];
    const T = timeOf(c); const ses = geoSes(c); const seSet = new Set(ses.map((s) => s.id));
    const oSkus = new Set(c.skus || []);
    const lo = T.ended || c.status === 'Completed' ? agoOf(T.b) : 0; const hi = agoOf(T.a); // order window in days-ago
    const live = T.el > 0 && ['Active', 'Paused', 'Completed'].includes(c.status);
    const pool = D.mechanics.filter((m) => m.se && seSet.has(m.se) && ELIG[c.obj](m));
    const excluded = pool.filter((m) => exclWhy(c, m) || !refineOK(c, m));
    const mechs = pool.filter((m) => !exclWhy(c, m) && refineOK(c, m));
    const byM = {}; mechs.forEach((m) => { byM[m.id] = { m, se: m.se, contact: null, conv: false, orders: [], val: 0, indep: false }; });
    // 1 · contacts inside the window: real visits / calls (last 3 days) + the campaign activity log for earlier days (seeded from each SE's visit completion)
    if (live) {
      // a real visit / call counts as campaign outreach when it was the AI plan's campaign visit, or (seeded) when the SE pitched the campaign on it
      const bt = {}; Object.values(D.beats).forEach((b) => b.visits.forEach((v) => { bt[v.id] = v.type; }));
      const rr = D.seeded('cpi-' + c.id);
      D.interactions.forEach((i) => { const x = byM[i.mech]; const roll = rr(); if (!x || i.day < lo || i.day > hi) return; const s = D.seById[i.se]; if (!s) return;
        const pitched = (i.beat && bt[i.beat] === OBJ[c.obj].visit) || roll < 0.55 * engage(c, s) * engage(c, s);
        if (pitched && (!x.contact || i.day > x.contact.d)) x.contact = { d: i.day, t: i.type, o: i.outcome, real: 1 }; });
      const r = D.seeded('cpx-' + c.id);
      mechs.forEach((m) => { const x = byM[m.id]; const s = D.seById[m.se]; const p = reachRate(s) * engage(c, s) * clamp(T.share * 1.12, 0, 1) * (m.potential === 'High' ? 1.12 : m.potential === 'Low' ? 0.85 : 1); const roll = r(); const dRoll = r(); const tRoll = r();
        if (x.contact) return; if (roll < p) { const from = Math.max(lo, 3), to = hi; if (to >= from) x.contact = { d: Math.round(to - (to - from) * dRoll), t: tRoll < 0.62 ? 'visit' : 'call', o: OUT_NC[Math.floor(tRoll * OUT_NC.length)] }; } });
    }
    // 2 · attribution: audience · inside the dates · objective condition · not cancelled / returned
    const seenFirst = new Set(); const ords = []; const excl = [];
    const win = !live ? [] : D.orders.filter((o) => !o.kam && byM[o.mech] && o.daysAgo >= lo && o.daysAgo <= hi).sort((a, b) => b.daysAgo - a.daysAgo || a.time.localeCompare(b.time));
    win.forEach((o) => {
      const x = byM[o.mech]; let val = 0; let ok = false;
      if (c.obj === 'partnr' || c.obj === 'cross') { val = o.lines.filter((l) => oSkus.has(l.sku)).reduce((a, l) => a + l.qty * l.price, 0); ok = val > 0; }
      else if (c.obj === 'react' || c.obj === 'first') { ok = o.amount >= QUAL && !seenFirst.has(o.mech); val = ok ? 1 : 0; }
      else { ok = o.amount >= QUAL; val = ok ? 1 : 0; }
      if (!ok) return;
      if (['Cancelled', 'Returned', 'Returning', 'Not delivered'].includes(o.status)) { excl.push({ o, why: o.status, val }); return; }
      if (c.obj === 'react' || c.obj === 'first') seenFirst.add(o.mech);
      // SE-influenced: placed by the SE, or the customer was contacted for the campaign on or before the order day
      const infl = o.source === 'Assisted' || (x.contact && x.contact.d >= o.daysAgo);
      if (o.source === 'Assisted' && (!x.contact || x.contact.d < o.daysAgo)) x.contact = { d: o.daysAgo, t: 'visit', o: 'Order placed' };
      ords.push({ o, val, infl, gmv: o.amount }); x.orders.push(o); x.val += val; x.conv = true; x.indep = x.indep || !infl;
    });
    Object.values(byM).forEach((x) => { if (x.conv && x.orders.length && x.contact && x.contact.d >= x.orders[0].daysAgo) x.indep = false; });
    const X = Object.values(byM);
    const actual = P.sum(ords, 'val');
    const targeted = X.length, contacted = X.filter((x) => x.contact).length, converted = X.filter((x) => x.conv).length;
    const indep = X.filter((x) => x.conv && x.indep).length;
    // 3 · target (derived from the audience: conversion or value per targeted customer, set when the campaign was approved)
    const target = c.target != null && c.tgtFixed ? c.target : Math.max(1, isMoney(c) ? Math.round(targeted * c.rate / 1000) * 1000 : Math.round(targeted * c.rate));
    // 4 · per-SE targets: recommended split by potential (eligible customers × skill, less leave days) unless set by hand
    const seRows = splitTargets(c, ses, X, target, T);
    const R = { c, T, ses, X, byM, ords, excl, actual, target, targeted, contacted, converted, indep, excluded, live, seRows };
    CACHE[key] = R; finish(R); return R; // cached before finish: benchmarks read other campaigns' funnels
  }
  function splitTargets(c, ses, X, target, T) {
    const by = P.groupBy(X, (x) => x.se);
    const w = ses.map((s) => { const n = (by[s.id] || []).length; const off = onLeave(s) ? 1 : 0; const avail = T.total ? clamp((T.total - off) / T.total, 0.3, 1) : 1; return { s, n, w: n * (0.75 + 0.25 * s.skill) * avail }; });
    const tw = P.sum(w, 'w') || 1;
    let rows = w.map((x) => ({ s: x.s, elig: x.n, rec: target * x.w / tw }));
    if (!isMoney(c)) { const fl = rows.map((r) => Math.floor(r.rec)); let rest = Math.round(target) - fl.reduce((a, b) => a + b, 0); const ord = rows.map((r, i) => [r.rec - fl[i], i]).sort((a, b) => b[0] - a[0]); ord.forEach(([, i]) => { if (rest > 0) { fl[i]++; rest--; } }); rows.forEach((r, i) => { r.rec = fl[i]; }); }
    else rows.forEach((r) => { r.rec = Math.round(r.rec / 100) * 100; });
    rows.forEach((r) => { r.tgt = c.seT && c.seT[r.s.id] != null ? +c.seT[r.s.id] : r.rec; });
    return rows;
  }
  const onLeave = (s) => ['leave', 'off'].includes(s.att.status);
  // derived metrics shared by full and territory views
  function finish(R) {
    const { c, T } = R;
    R.expected = R.target * T.share; R.ach = R.actual / Math.max(1, R.target);
    R.pace = R.expected >= (isMoney(c) ? 1000 : 1) ? R.actual / R.expected : null;
    R.remaining = Math.max(0, R.target - R.actual);
    R.runRate = T.el > 0 ? R.actual / T.el : 0; R.reqRate = T.left > 0 ? R.remaining / T.left : null;
    R.proj = R.actual + R.runRate * T.left;
    R.reach = R.targeted ? R.contacted / R.targeted : 0;
    R.conv = R.contacted ? (R.converted - R.indep) / R.contacted : null;
    R.t2c = R.targeted ? R.converted / R.targeted : 0;
    R.notContacted = R.targeted - R.contacted; R.contNoConv = R.X.filter((x) => x.contact && !x.conv).length;
    R.gmv = P.sum(R.ords, 'gmv'); R.ordersN = R.ords.length; R.partnrGmv = P.sum(R.ords, (x) => x.o.partnr || 0);
    R.exclVal = P.sum(R.excl, 'val'); R.exclN = R.excl.length;
    // opportunity left: customers not yet converted × the value a conversion is worth on this objective
    const perConv = R.converted ? R.actual / R.converted : isMoney(c) ? c.rate * 2.5 : 1;
    R.oppLeft = R.X.filter((x) => !x.conv).length * (isMoney(c) ? perConv : 1);
    R.oppShort = R.remaining > 0 && R.oppLeft * 0.6 < R.remaining; // even 60% conversion of what's left would not reach the target
    R.health = health(R); R.diag = diagnose(R);
  }
  // Normalised health (Provisional thresholds): achievement on the campaign's OWN primary metric ÷ what was expected by today
  function health(R) {
    const { c, T } = R;
    if (['Draft', 'Pending Approval', 'Changes requested', 'Rejected', 'Upcoming', 'Cancelled'].includes(c.status)) return 'na';
    if (R.actual >= R.target) return 'achieved';
    if (c.status === 'Completed') return R.ach >= 0.9 ? 'close' : 'missed';
    if (T.el < 1.5 || R.pace == null) return 'early';
    return R.pace >= 1 ? 'onpace' : R.pace >= 0.85 ? 'slight' : 'behind';
  }
  const HEALTH = { achieved: ['Target met', 'green'], onpace: ['On pace', 'green'], slight: ['Slightly behind', 'yellow'], behind: ['Behind pace', 'red'], early: ['Too early', ''], close: ['Closed near target', 'yellow'], missed: ['Missed target', 'red'], na: ['Not live', ''] };
  const hPill = (h) => `<span class="c5-pill ${HEALTH[h][1]}">${HEALTH[h][0]}</span>`;
  // Why (§6.29): the funnel stage that is stuck — reach (execution) vs conversion (effectiveness) vs audience size
  function diagnose(R) {
    if (!['behind', 'slight', 'missed', 'close'].includes(R.health)) return null;
    const bm = bench(R.c);
    if (R.reach < R.T.share * 0.8) return { k: 'reach', l: 'Execution gap', t: `only ${P.pct(R.reach)} of targeted customers contacted with ${P.pct(R.T.share)} of the time used` };
    if (R.conv != null && bm != null && R.conv < bm * 0.75) return { k: 'conv', l: 'Conversion gap', t: `${P.pct(R.conv)} of contacted customers converted vs ${P.pct(bm)} on comparable campaigns` };
    if (R.oppShort) return { k: 'aud', l: 'Audience too small', t: `${P.num(R.X.length - R.converted)} customers left can't cover the ${fmtM(R.c, R.remaining)} still needed` };
    return { k: 'pace', l: 'Slow conversion', t: `${P.pct(R.conv)} of contacted converted; ${P.pct(R.reach)} reached` };
  }
  // benchmark contact→conversion: completed campaigns with the same objective, else every live campaign with that objective
  function bench(c) {
    const same = D.campaigns.filter((x) => x.obj === c.obj && x.id !== c.id && x.status === 'Completed').map(calc).filter((r) => r.contacted >= 20);
    const pool = same.length ? same : D.campaigns.filter((x) => x.obj === c.obj && x.id !== c.id && ['Active', 'Completed'].includes(x.status)).map(calc).filter((r) => r.contacted >= 20);
    const ct = P.sum(pool, 'contacted'); return ct ? P.sum(pool, (r) => r.converted - r.indep) / ct : null;
  }
  // a territory / SE view of a campaign: same rules, restricted to some SEs; the target becomes the sum of their SE targets
  function view(R, seOK) {
    if (!seOK) return R;
    const ids = new Set(R.ses.filter(seOK).map((s) => s.id)); if (ids.size === R.ses.length) return R;
    const X = R.X.filter((x) => ids.has(x.se));
    const V = Object.assign({}, R, { ses: R.ses.filter((s) => ids.has(s.id)), X, ords: R.ords.filter((o) => ids.has(o.o.se) || (R.byM[o.o.mech] && ids.has(R.byM[o.o.mech].se))), excl: R.excl.filter((o) => ids.has(o.o.se)), seRows: R.seRows.filter((r) => ids.has(r.s.id)), part: 1 });
    V.actual = P.sum(V.ords, 'val'); V.target = P.sum(V.seRows, 'tgt'); V.targeted = X.length; V.contacted = X.filter((x) => x.contact).length; V.converted = X.filter((x) => x.conv).length; V.indep = X.filter((x) => x.conv && x.indep).length;
    finish(V); return V;
  }
  // per-SE result rows for a campaign view: individual target, achievement vs expected, funnel, activity, diagnosis (execution vs conversion)
  function seResults(R) {
    const by = P.groupBy(R.X, (x) => x.se); const bm = bench(R.c); const teamConv = R.conv;
    return R.seRows.map((row) => {
      const s = row.s; const xs = by[s.id] || []; const vals = R.ords.filter((o) => R.byM[o.o.mech] && R.byM[o.o.mech].se === s.id);
      const actual = P.sum(vals, 'val'); const exp = row.tgt * R.T.share;
      const tg = xs.length, ct = xs.filter((x) => x.contact).length, cv = xs.filter((x) => x.conv).length, ind = xs.filter((x) => x.conv && x.indep).length;
      const visits = xs.filter((x) => x.contact && x.contact.t === 'visit').length, calls = ct - visits;
      const planned = Math.round(Math.max(ct, tg * clamp(R.T.share * 1.12, 0, 1))); // activities the AI plan scheduled for these customers so far
      const pace = exp >= (isMoney(R.c) ? 500 : 0.8) ? actual / exp : null;
      const conv = ct ? (cv - ind) / ct : null; const reach = tg ? ct / tg : 0;
      let d;
      if (onLeave(s)) d = { k: 'leave', l: 'On leave today', tone: '' };
      else if (!R.live) d = { k: 'na', l: '—', tone: '' };
      else if (R.T.el < 1.5 || tg < 3) d = { k: 'early', l: 'Too early', tone: '' };
      else if (row.tgt && actual >= row.tgt) d = { k: 'done', l: 'Target met', tone: 'green' };
      else if (pace != null && pace >= 1) d = { k: 'ok', l: 'On pace', tone: 'green' };
      else if (reach < Math.min(R.T.share * 0.8, R.reach * 0.7)) d = { k: 'exec', l: 'Execution gap', tone: 'red', t: `${P.num(ct)} of ${P.num(tg)} customers contacted` };
      else if (conv != null && ct >= 4 && conv < Math.max(0.05, (bm || teamConv || 0.2) * 0.6)) d = { k: 'conv', l: 'Conversion gap', tone: 'red', t: `${P.num(ct)} contacted, ${P.num(cv - ind)} converted` };
      else d = { k: 'slow', l: 'Slightly behind', tone: 'yellow', t: `${P.pct(pace)} of expected` };
      return { id: s.id, s, tgt: row.tgt, rec: row.rec, elig: row.elig, actual, exp, pace, ach: row.tgt ? actual / row.tgt : 0, tg, ct, cv, ind, conv, reach, visits, calls, planned, orders: vals.length, gmv: P.sum(vals, 'gmv'), left: xs.filter((x) => !x.conv).length, d, share: R.actual ? actual / R.actual : 0 };
    });
  }

  /* ================= Filters (global geo/cohort + campaign-specific SE · objective · status) ================= */
  P.PAGE_F.campaigns = ['city', 'store', 'cohort']; // 24 Nov user: no Cluster filter (one cluster per CM); SE and Goal follow
  P.PAGE_F.campaign = ['city', 'store', 'cohort'];
  const qf = (R) => ({ se: R.q.se || '', obj: OBJ_ALIAS[R.q.obj] || R.q.obj || '', st: R.q.st || '' });
  const seOKf = (q) => { const f = P.S.f; const any = f.cluster.length || f.city.length || f.store.length || f.cohort.length || q.se; return any ? (s) => P.seOK(s) && (!q.se || s.id === q.se) : null; };
  const inView = (c, q) => (!q.obj || c.obj === q.obj) && (!q.st || (q.st === 'live' ? ['Active', 'Paused'].includes(c.status) : c.status === q.st)) && (!seOKf(q) || geoSes(c).some(seOKf(q)));
  P.C.cpxF = (v, el) => { const k = el.dataset.k || (el.dataset && el.dataset.ch2); P.go(P.href({ [k]: v || null })); return false; };
  P.C.cpxFse = (v) => { if (v === '_needs' || v === '_top') P.go(P.href({ se: null, seb: v.slice(1) })); else P.go(P.href({ se: v || null, seb: null })); return false; };
  P.C.cpxFobj = (v) => { P.go(P.href({ obj: v || null })); return false; };
  P.C.cpxFst = (v) => { P.go(P.href({ st: v || null })); return false; };
  function cpFilters(R) {
    if (R.arg === 'new') return '';
    const q = qf(R); const ses = P.ses().slice().sort(P.by('name'));
    return `<div class="cpx-ff">${P.ddF('cpx-se', 'SE', [['', 'All SEs']].concat(ses.map((s) => [s.id, s.name])), q.se, 'cpxFse', { on: !!q.se })}
      ${R.arg ? '' : P.ddF('cpx-obj', 'Objective', [['', 'All objectives']].concat(Object.values(OBJ).map((o) => [o.k, o.s])), q.obj, 'cpxFobj', { on: !!q.obj })}
      ${R.arg ? '' : P.ddF('cpx-st', 'Status', [['', 'All statuses'], ['live', 'Live (active or paused)']].concat(Object.entries(ST).map(([k, x]) => [k, x.l])), q.st, 'cpxFst', { on: !!q.st })}</div>`;
  }

  // expose for other modules (kept from the previous version)
  P.cpSes = (c) => geoSes(c);
  P.cpAck = () => true;
  P.cpCalc = (c) => calc(c);
  P.cpObj = OBJ;

  seedCampaigns();
  // keep the shared record in step with the engine (Command Centre and My Team read target / achieved / funnel)
  function syncCompat(c) { const R = calc(c); Object.assign(c, { target: R.target, achieved: R.actual, funnel: [R.targeted, R.contacted, R.X.filter((x) => x.contact && x.contact.t === 'visit').length, R.converted], ses: R.ses.length, audience: R.targeted, seIds: R.ses.map((s) => s.id) }); }
  D.campaigns.forEach(syncCompat);
  const bump = (c) => { c.v = (c.v || 1) + 1; c.scope = scopeClusters(c); c.kpi = OBJ[c.obj].m; syncCompat(c); };
  const find = (id) => D.campaigns.find((c) => c.id === id);
  const LIVE = (c) => ['Active', 'Paused'].includes(c.status);

  /* ================= Shared UI bits (Command Centre classes; layout CSS in css/campaigns.css) ================= */
  const card = (span, cls, inner) => `<section class="cc5 cpx-c s${span} ${cls || ''}">${inner}</section>`;
  const head = (t, right) => `<div class="c5-h cpx-h"><div class="c5-ht"><h3>${t}</h3></div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>`;
  const va = (href, t) => `<a class="cc-va" href="${href}">${t || 'View all'}</a>`;
  const sbar = (v, exp, title) => { const W = (x) => (clamp(x, 0, 1) * 100).toFixed(1) + '%';
    return `<div class="sbar cpx-sb" role="img" aria-label="${esc(title || '')}" title="${esc(title || '')}"><span class="sbar-t"><i class="f" style="width:${W(v)}"></i>${exp != null && exp > v ? `<i class="s" style="left:${W(v)};width:${W(exp - v)}"></i>` : ''}</span>${exp != null ? `<span class="tk-exp" style="left:${W(exp)}"></span>` : ''}</div>`; };
  const segBar = (segs, title) => { const t = P.sum(segs, 'v') || 1; return `<div class="sbar seg cpx-seg" role="img" aria-label="${esc(title || '')}">${segs.filter((x) => x.v > 0).map((x) => `<i class="${x.h ? 'h' : ''}" style="flex:${Math.max(0.06, x.v / t)};${x.h ? '' : 'background:' + x.c}" title="${esc(x.l + ': ' + P.num(x.v))}"></i>`).join('')}</div>`; };
  const key = (items) => `<div class="c5-key cpx-key">${items.map(([c, l, v, href]) => `<${href ? `a href="${href}"` : 'span'}><i class="${c === 'h' ? 'cc-hatch' : ''}" style="${c === 'h' ? '' : 'background:' + c}"></i>${l} <b class="num">${v}</b></${href ? 'a' : 'span'}>`).join('')}</div>`;
  const ai = (html, act) => `<div class="ds-ai cpx-ai">${ic('sparkle')}<span>${html}</span>${act || ''}</div>`;
  const xsBtn = (label, attrs, icn) => `<button type="button" class="btn xs" ${attrs}>${icn ? ic(icn, 13) : ''}${esc(label)}</button>`;
  const smBtn = (label, attrs, icn, cls) => `<button type="button" class="btn sm ${cls || ''}" ${attrs}>${icn ? ic(icn, 14) : ''}${esc(label)}</button>`;
  const pctTone = (p) => (p == null ? '' : p >= 1 ? 'pos' : p >= 0.85 ? 'warn' : 'neg');
  const pctT = (p) => (p == null ? '<span class="muted">—</span>' : `<b class="num ${pctTone(p)}">${P.pct(p)}</b>`);
  const SOFT = { g: '#5cb88e', y: '#e8bd52', r: '#e07a72', b: '#9db7ec', n: '#9db7ec', grey: '#d4dbe7' };
  const objChip = (c) => `<span class="cpx-obj">${ic(OBJ[c.obj].icon, 13)}${esc(OBJ[c.obj].s)}</span>`;
  const hrefC = (c, tab) => '#/campaigns/' + c.id + (tab ? '?tab=' + tab : '');
  const coHref = (c, extra) => `#/mechanics?tab=all&${OBJ[c.obj].co}&reset=1${extra || ''}`;
  const nudgeAttr = (ids, text, tag) => `data-act="modal" data-n="nudge" data-ses="${esc(ids.join(','))}" data-text="${esc(text.slice(0, 160))}" data-cpx="${esc(tag || '')}"`;
  const callAttr = (s) => `data-act="call" data-se="${s.id}"`;
  const iconBtns = (s, text, tag) => `<span class="cpx-ib">${onLeave(s) ? `<span class="muted small" title="On leave today: no action needed">On leave</span>` : `<button type="button" class="tmc-ib cpx-ibb" ${callAttr(s)} title="Call ${esc(first(s.name))}" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button type="button" class="tmc-ib cpx-ibb" ${nudgeAttr([s.id], text, tag)} title="Send nudge" aria-label="Send nudge to ${esc(s.name)}">${P.ic('send')}</button>`}</span>`;
  // nudges are de-duplicated: an SE nudged today about the same problem (for any campaign) is skipped in bulk sends
  D.cpxNudged = D.cpxNudged || {};
  const wasNudged = (sid, kind) => (D.cpxNudged[sid] || []).some((x) => x.kind === kind);
  const dedupe = (ids, kind) => { const keep = ids.filter((id) => !wasNudged(id, kind)); return { keep, skip: ids.length - keep.length }; };
  if (!P._cpxNs) { P._cpxNs = 1; const _ns = P.A.nudgeSend; P.A.nudgeSend = (d, el, ev) => { const m = P.S.modal; const r = _ns(d, el, ev);
    if (m && m.cpx && !P.S.modal) { const [cid, kind] = String(m.cpx).split('|'); P.list(m.ses || m.ids || m.se).forEach((id) => { (D.cpxNudged[id] = D.cpxNudged[id] || []).push({ c: cid, kind: kind || 'general', at: P.clock() }); }); const c = find(cid); if (c) c.hist.push({ at: 'Today ' + P.clock(), by: D.manager.name, what: 'Nudge sent', note: `${P.list(m.ses || m.ids || m.se).length} SE(s) · ${kind || 'campaign reminder'}` }); }
    return r; }; }
  const DIAG_MSG = {
    exec: (c, x) => `${c.name}: you've contacted ${x.ct} of your ${x.tg} campaign customers. Please cover the rest this week, starting with today's plan.`,
    conv: (c, x) => `${c.name}: ${x.ct} customers contacted, ${x.cv - x.ind} ordered. Lead with ${c.offerTxt && !/None/.test(c.offerTxt) ? 'the offer' : 'the focus products'} and ask for the order on every visit.`,
    slow: (c) => `${c.name}: you're a little behind your campaign target. Prioritise campaign customers in today's plan.`,
    general: (c) => `${c.name}: reminder — ${OBJ[c.obj].seDo}`,
  };

  /* ================= Period window for the overview's business KPIs (reporting period ≠ campaign dates) ================= */
  function perWin() { const k = P.per().cur; const dow = (TODAY.getDay() + 6) % 7; return ({ today: [0, 0], yday: [1, 1], l7: [0, 6], week: [0, dow], mtd: [0, TODAY.getDate() - 1], lm: [TODAY.getDate(), TODAY.getDate() + 29] })[k] || [0, TODAY.getDate() - 1]; }

  /* ================= Chart (Performance insights v2 line style on the shared chart frame) ================= */
  let CPG = 0;
  const PIC = { main: '#163a7f', exp: '#8a96b3', proj: '#163a7f' }; // 23 Nov: forecast = navy dotted (shared line style)
  function cpLine(labels, series, o = {}) {
    const w = 640, h = o.h || 230, pl = 50, pr = 14, pt = 16, pb = 26, n = labels.length; const id = 'cpxg' + (++CPG);
    const vals = series.flatMap((s) => s.v.filter((x) => x != null && isFinite(x)));
    const nice = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return [1, 1.2, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((x) => m <= x + 1e-9) * e; };
    const top = nice(Math.max(1, ...vals)); const fy = o.fy || ((v) => P.num(v));
    const X = (i) => pl + (n === 1 ? (w - pl - pr) / 2 : (w - pl - pr) * i / (n - 1)); const Y = (v) => pt + (h - pt - pb) * (1 - v / top);
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const v = top * i / 4; g += `<line x1="${pl}" x2="${w - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl${i ? '' : ' base'}"/>`; L.push({ x: pl - 10, y: Y(v), t: esc(fy(v)), k: 'ay' }); }
    const every = Math.max(1, Math.ceil(n / (o.maxL || 7)));
    const KX = Math.max(1, Math.ceil((n - 1) / every)); const SX = new Set(Array.from({ length: KX + 1 }, (_, j) => Math.round(j * (n - 1) / KX)));
    labels.forEach((l, i) => { if (SX.has(i)) L.push({ x: X(i), y: h - 2, t: esc(l), k: 'ax' + (n > 1 && i === n - 1 ? ' cpx-axn' : n > 1 && i === 0 ? ' cpx-ax0' : '') }); });
    const lines = series.map((s, si) => { const pts = s.v.map((v, i) => (v == null || !isFinite(v) ? null : [X(i), Y(v), i])).filter(Boolean); if (!pts.length) return '';
      const d = pts.length === 1 ? `M${(pts[0][0] - 3).toFixed(1)} ${pts[0][1].toFixed(1)} L${(pts[0][0] + 3).toFixed(1)} ${pts[0][1].toFixed(1)}` : P.ch.smooth(pts.map((p) => [p[0], p[1]]));
      if (s.mk) pts.forEach((p) => L.push({ x: p[0], y: p[1], t: `<i style="--c:${s.c}"></i>`, k: 'cpx-mk ring' }));
      return `${s.area && pts.length > 1 ? `<defs><linearGradient id="${id}${si}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.c}" stop-opacity=".1"/><stop offset=".85" stop-color="${s.c}" stop-opacity=".1"/><stop offset="1" stop-color="${s.c}" stop-opacity=".1"/></linearGradient></defs><path d="${d} L${pts[pts.length - 1][0].toFixed(1)} ${Y(0).toFixed(1)} L${pts[0][0].toFixed(1)} ${Y(0).toFixed(1)} Z" fill="url(#${id}${si})"/>` : ''}<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || (s.dash || s.dot ? 1.5 : 2)}" ${s.dash ? 'stroke-dasharray="5 5"' : s.dot ? 'stroke-dasharray="1.5 4"' : ''} stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }).join('');
    let nx = ''; if (o.now != null && o.now < n - 1) { nx = `<line x1="${X(o.now).toFixed(1)}" x2="${X(o.now).toFixed(1)}" y1="${pt}" y2="${h - pb}" stroke="#163a7f" stroke-width="1" stroke-dasharray="2 3" opacity=".45" vector-effect="non-scaling-stroke"/>`; L.push({ x: X(o.now), y: pt - 4, t: 'TODAY', k: 'cpx-now' }); }
    const step = n > 1 ? (w - pl - pr) / (n - 1) : w - pl - pr;
    const cols = labels.map((l, i) => ({ x0: Math.max(pl, X(i) - step / 2), w: Math.min(step, w - pr - Math.max(pl, X(i) - step / 2)), cx: X(i), tip: o.tip(i) }));
    return `<div class="cpx-plot" role="img" aria-label="${esc(o.aria || '')}">${P.ch.frame(w, h, g + lines + nx, L, cols, 'vz-line cpx-vz')}</div>`;
  }
  const tipR = (c, l, v, kind) => `<span class="vt-r"><i class="${kind || ''}" style="--c:${c}"></i>${esc(l)}<b style="color:${c === PIC.exp ? '#4a5a80' : c}">${v}</b></span>`;
  const lg = (items) => `<div class="cpx-lg">${items.filter(Boolean).map(([c, l, kd]) => `<span><i class="${kd || 'line'}" style="--c:${c}"></i>${esc(l)}</span>`).join('')}</div>`;

  /* ================= Needs intervention (one ranked list; the overview hero + inline insights + drawer read it) ================= */
  function interventions(cs, seOK) {
    const out = [];
    cs.filter(LIVE).forEach((c) => {
      const V = view(calc(c), seOK); if (!V.live) return;
      const late = V.T.calLeft <= 5 && V.remaining / Math.max(1, V.target) > 0.3;
      if (!['behind', 'slight'].includes(V.health) && !late) return;
      const rows = seResults(V); const exec = rows.filter((r) => r.d.k === 'exec'), conv = rows.filter((r) => r.d.k === 'conv');
      const gap = Math.max(0, V.expected - V.actual) / Math.max(1, V.target);
      out.push({ c, V, rows, exec, conv, late, score: gap + (late ? 0.4 : 0) + (V.health === 'behind' ? 0.15 : 0) });
    });
    cs.filter((c) => c.status === 'Changes requested').forEach((c) => out.push({ c, V: calc(c), ask: 1, score: 0.05 }));
    cs.filter((c) => c.status === 'Pending Approval' && c.inc && c.inc.status === 'Pending' && TODAY >= new Date(dOf(c.start).getTime() - 10 * DAY)).forEach((c) => out.push({ c, V: calc(c), incBlock: 1, score: 0.04 }));
    return out.sort((a, b) => b.score - a.score);
  }
  const whereOf = (xs) => { if (!xs.length) return ''; if (xs.length <= 3) return xs.map((r) => first(r.s.name)).join(', '); const g = P.groupBy(xs, (r) => r.s.store); const top = Object.entries(g).sort((a, b) => b[1].length - a[1].length)[0]; return top[1].length >= 2 ? `${top[1].length} in ${short(top[0])}` : `${xs.length} SEs`; };
  // one line per intervention: what (bold numbers) · why (funnel stage, where) · one action
  function ivLine(x) {
    const { c, V } = x;
    if (x.ask) return { h: `${B(esc(c.name))}: ${esc(NH().name)} asked for changes · ${esc(c.ask || '')}`, a: `<a class="btn xs" href="#/campaigns/new?id=${c.id}">Edit and resubmit</a>` };
    if (x.incBlock) return { h: `${B(esc(c.name))} can't go live until ${SEP} / VP approve its SE incentive · starts ${esc(c.start)}`, a: `<a class="btn xs" href="${hrefC(c, 'approval')}">Review approval</a>` };
    const d = V.diag || {}; const lead = x.noLead ? '' : `${B(esc(c.name))} at ${B(P.pct(V.pace))} of expected`;
    if (x.late && d.k === 'aud') return { h: `${lead} · ends in ${B(V.T.calLeft + ' d')} with ${B(fmtM(c, V.remaining))} to go · the ${P.num(V.targeted - V.converted)} customers left can't cover it`, a: `<a class="btn xs" href="${hrefC(c)}">Review</a>` };
    if (d.k === 'reach' || x.exec.length >= Math.max(2, x.conv.length)) { const ids = dedupe(x.exec.map((r) => r.id), 'exec'); return { h: `${lead} · ${B(x.exec.length)} SEs have an execution gap (${esc(whereOf(x.exec))}): few campaign customers contacted`, a: x.exec.length ? xsBtn('Review SEs', `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="exec"`) : '' , ids }; }
    if (d.k === 'conv' || x.conv.length) return { h: `${lead} · ${B(x.conv.length)} SEs contact customers but few convert (${esc(whereOf(x.conv))})`, a: xsBtn('Review SEs', `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="conv"`) };
    return { h: `${lead} · ${esc(d.t || 'behind expected pace')}`, a: `<a class="btn xs" href="${hrefC(c)}">Review</a>` };
  }
  function hero(iv) {
    const x = iv[0]; if (!x) return '';
    const { c, V } = x; const d = V.diag || {}; const n = iv.length; const step = n > 1 ? `1 of ${n}` : '';
    if (x.ask || x.incBlock) { const l = ivLine(x); return P.aiHero({ pill: 'Needs your decision', step, num: esc(c.name), title: l.h, why: '', cta: { label: x.ask ? 'Edit and resubmit' : 'Review approval', attr: `data-act="go" data-href="${x.ask ? '#/campaigns/new?id=' + c.id : hrefC(c, 'approval')}"` } }); }
    const bm = bench(c);
    if (d.k === 'aud' || (x.late && V.oppShort)) {
      const left = V.targeted - V.converted; const est = isMoney(c) ? left * (V.actual / Math.max(1, V.converted)) * (V.conv || 0.2) : left * (V.conv || 0.2);
      return P.aiHero({ pill: 'Needs intervention', step, num: fmtM(c, V.remaining), unit: `${esc(mUnit(c))} still needed · ${plural(V.T.calLeft, 'day')} left`,
        title: `${esc(c.name)} can't reach its target with the customers left`,
        why: `<b>${P.num(left)}</b> targeted customers haven't converted. At the <b>${P.pct(V.conv)}</b> contact-to-order rate seen so far that is about <b>${fmtM(c, est)}</b> more, short of the <b>${fmtM(c, V.remaining)}</b> needed.`,
        cta: { label: 'Review campaign', attr: `data-act="go" data-href="${hrefC(c)}"` } });
    }
    if (d.k === 'reach' || x.exec.length > x.conv.length) {
      return P.aiHero({ pill: 'Needs intervention', step, num: P.pct(V.reach), unit: `of targeted customers contacted · ${P.pct(V.T.share)} of the time used`,
        title: `${esc(c.name)} is behind because SEs haven't reached the audience`,
        why: `<b>${P.num(V.notContacted)}</b> customers not contacted yet. <b>${x.exec.length}</b> SEs have an execution gap (${esc(whereOf(x.exec))}); those contacted convert at <b>${P.pct(V.conv)}</b>, so more contacts will move it.`,
        cta: { label: `Review ${plural(x.exec.length, 'SE')}`, attr: `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="exec"` } });
    }
    return P.aiHero({ pill: 'Needs intervention', step, num: P.pct(V.pace), unit: `of expected ${esc(mUnit(c))} so far`,
      title: `${esc(c.name)} reaches customers, but too few order`,
      why: `<b>${P.pct(V.conv)}</b> of contacted customers converted${bm != null ? ` vs <b>${P.pct(bm)}</b> on comparable campaigns` : ''}. <b>${x.conv.length}</b> SEs contact without converting (${esc(whereOf(x.conv))}); check the pitch, offer eligibility and follow-ups.`,
      cta: { label: `Review ${plural(x.conv.length, 'SE')}`, attr: `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="conv"` } });
  }

  /* ================= Overview ================= */
  function overview(R) {
    if (R.q.tab && LEG[R.q.tab] && !R.q.st) R.q.st = LEG[R.q.tab];
    const q = qf(R); const seOK = seOKf(q); const pr = P.per();
    const scoped = D.campaigns.filter((c) => inView(c, Object.assign({}, q, { st: '' })));
    const cs = scoped.filter((c) => inView(c, q));
    const liveC = cs.filter(LIVE); const liveV = liveC.map((c) => view(calc(c), seOK));
    const iv = interventions(cs, seOK);
    // 1 · lifecycle counts
    const cnt = (st) => scoped.filter((c) => (Array.isArray(st) ? st.includes(c.status) : c.status === st)).length;
    const behind = liveV.filter((V) => ['behind', 'slight'].includes(V.health)).length;
    const nextUp = scoped.filter((c) => c.status === 'Upcoming').sort((a, b) => dOf(a.start) - dOf(b.start))[0];
    const tiles = [
      ['Active', 'Active', cnt(['Active', 'Paused']), behind ? `<span class="neg">Behind pace · ${behind}</span>` : 'All on pace', 'live'],
      ['Upcoming', 'Scheduled', cnt('Upcoming'), nextUp ? `next starts ${esc(nextUp.start)}` : 'none scheduled', 'Upcoming'],
      ['Pending Approval', 'Pending approval', cnt('Pending Approval'), cnt('Pending Approval') ? `with ${esc(NH().name.split(' ')[0])} (VP)` : 'nothing waiting', 'Pending Approval'],
      ['Draft', 'Drafts', cnt(['Draft', 'Changes requested']), cnt('Changes requested') ? `<span class="neg">${cnt('Changes requested')} need${cnt('Changes requested') === 1 ? 's' : ''} changes</span>` : 'private to you', 'Draft'],
      ['Completed', 'Completed', cnt('Completed'), `${scoped.filter((c) => c.status === 'Completed' && calc(c).health === 'achieved').length} met target`, 'Completed'],
    ];
    // 16 Nov user: lifecycle as ONE section with one simple segmented bar (§6.17 segmented) + a clickable key below it
    const LC = { live: '#6fbf8e', Upcoming: '#9db7ec', 'Pending Approval': '#e8bd52', Draft: '#b8bfcc', Completed: '#163a7f' }; const totN = tiles.reduce((a, t) => a + t[2], 0);
    const life = `<section class="cc5 cpx-life1"><div class="cpx-l1h"><h3>Campaigns by status</h3><span class="muted small">${P.num(totN)} in scope</span></div><div class="sbar seg cpx-l1b" role="img" aria-label="Campaigns by status">${tiles.filter((t) => t[2] > 0).map(([, l, n, , key]) => `<i style="flex:${Math.max(0.06, n / Math.max(1, totN))};background:${P.fill(LC[key])}" title="${esc(l)}: ${n}"></i>`).join('')}</div><div class="cpx-l1k" role="list">${tiles.map(([, l, n, sub, key]) => `<a role="listitem" class="cpx-l1i ${q.st === key ? 'on' : ''}" href="${P.href({ st: q.st === key ? null : key })}"><span class="cpx-l1l"><i style="background:${P.dot(LC[key])}"></i>${l} <b class="num">${n}</b></span><span class="cpx-l1s">${sub}</span></a>`).join('')}</div></section>`;
    // 2 · business KPIs in the reporting period (orders inside the period, de-duplicated across campaigns)
    const [wl, wh] = perWin(); const omap = new Map(); const tg = new Map(); const ct = new Set(); const cv = new Set();
    cs.filter((c) => LIVE(c) || c.status === 'Completed').forEach((c) => { const V = view(calc(c), seOK);
      V.ords.forEach((x) => { if (x.o.daysAgo < wl || x.o.daysAgo > wh) return; const e = omap.get(x.o.id) || { o: x.o, infl: false, n: 0 }; e.n++; e.infl = e.infl || x.infl; omap.set(x.o.id, e); cv.add(x.o.mech); });
      if (LIVE(c)) V.X.forEach((x) => { tg.set(x.m.id, 1); if (x.contact) ct.add(x.m.id); }); });
    const ords = [...omap.values()]; const gmv = P.sum(ords, (e) => e.o.amount); const dup = ords.filter((e) => e.n > 1);
    const teamG = P.tot(P.ses((s) => !seOK || seOK(s)), 'gmv', pr.cur); const infl = ords.filter((e) => e.infl).length;
    const onP = liveV.filter((V) => ['onpace', 'achieved'].includes(V.health)).length, sl = liveV.filter((V) => V.health === 'slight').length, bh = liveV.filter((V) => V.health === 'behind').length, ea = liveV.filter((V) => V.health === 'early').length;
    const part = new Map(); liveV.forEach((V) => seResults(V).forEach((r) => { const e = part.get(r.id) || { s: r.s, cv: 0, ex: 0, co: 0 }; e.cv += r.cv; if (r.d.k === 'exec') e.ex++; if (r.d.k === 'conv') e.co++; part.set(r.id, e); }));
    const P_ = [...part.values()]; const contrib = P_.filter((e) => e.cv > 0).length; const exU = P_.filter((e) => e.ex).length, coU = P_.filter((e) => e.co && !e.ex).length;
    const kpis = `<div class="c5-row cpx-kpis">
      ${P.kpiCard({ ai: `Campaigns brought in <b>${P.inr(gmv)}</b> (${P.pct(teamG ? gmv / teamG : 0)} of team GMV) from ${P.num(ords.length)} orders; ${P.pct(infl / Math.max(1, ords.length))} came after an SE visit or call${dup.length ? `. ${P.num(dup.length)} orders matched two campaigns and are counted once` : ''}.`, aiMore: '#/orders', l: 'Campaign GMV · ' + esc(pr.label), icon: 'rupee', v: P.inr(gmv), vs: `${P.num(ords.length)} orders · ${P.pct(infl / Math.max(1, ords.length))} SE-influenced`, barOff: P.tickStrip({ v: teamG ? gmv / teamG : 0, n: 36, title: 'Share of team GMV' }), foot: [dup.length ? `${P.num(dup.length)} overlaps counted once` : `${P.pct(teamG ? gmv / teamG : 0)} of team GMV`], href: '#/orders', t: `Orders attributed to a campaign (audience · inside its dates · objective condition · not cancelled) placed in ${pr.label}. An order that counts for two campaigns is counted once here.` })}
      ${P.kpiCard({ ai: `<b>${P.num(cv.size)}</b> of ${P.num(tg.size)} targeted customers have ordered (${P.pct(tg.size ? cv.size / tg.size : 0)}). Only ${P.num(ct.size)} have been contacted so far, so reach is the bigger gap, not conversion.`, aiMore: '#/mechanics?tab=all', l: 'Customers converted', icon: 'users', v: P.num(cv.size), vs: `${P.num(ct.size)} contacted of ${P.num(tg.size)} targeted`, barOff: P.tickStrip({ v: tg.size ? ct.size / tg.size : 0, exp: liveV.length ? P.sum(liveV, (V) => V.T.share * V.targeted) / Math.max(1, P.sum(liveV, 'targeted')) : null, n: 36, title: 'Share of targeted customers contacted vs time used' }), foot: [`${P.pct(tg.size ? cv.size / tg.size : 0)} of targeted converted`], href: '#/mechanics?tab=all', t: `Unique customers with an attributed order in ${pr.label}. Targeted and contacted are unique customers across live campaigns (a customer in two audiences counts once).` })}
      ${P.kpiCard({ ai: `<b>${P.num(onP)}</b> live campaigns are on pace for the time used${bh ? `; <b>${P.num(bh)}</b> are behind and need a push before they end` : ''}${sl ? `, ${P.num(sl)} slightly behind` : ''}${ea ? `. ${P.num(ea)} started too recently to judge` : ''}.`, l: 'Live campaigns on pace', icon: 'target', v: `${P.num(onP)}<small>/${P.num(liveV.length - ea)}</small>`, chip: bh ? P.ktag(`Behind · ${bh}`, 'dn') : '', barOff: P.tickStrip({ n: 36, segs: [{ v: onP, c: '#5cb88e', l: 'On pace' }, { v: sl, c: '#e8bd52', l: 'Slightly behind' }, { v: bh, c: '#e07a72', l: 'Behind' }, { v: ea, h: 1, l: 'Too early' }] }), foot: [`${sl} slightly behind${ea ? ` · ${ea} too early` : ''}`], href: P.href({ st: 'live' }), t: 'Health = achievement on the campaign’s own primary metric ÷ what was expected by today (target × working days used). On pace ≥ 100% · slightly behind 85–99% · behind < 85%. Provisional thresholds.' })}
      ${P.kpiCard({ ai: `<b>${P.num(contrib)}</b> of ${P.num(P_.length)} SEs in live campaigns have converted at least one customer. <b>${P.num(exU)}</b> barely contacted their campaign customers (execution gap) and <b>${P.num(coU)}</b> contact them but don’t convert (conversion gap).`, aiMore: '#/team?view=all', l: 'SEs contributing', icon: 'activity', v: `${P.num(contrib)}<small>/${P.num(P_.length)}</small>`, chip: exU + coU ? P.ktag(`${exU + coU} need help`, 'dn') : '', barOff: P.tickStrip({ v: P_.length ? contrib / P_.length : 0, n: 36 }), foot: [`${exU} execution gap · ${coU} conversion gap`], href: '#/team?view=all', t: 'Participating = SE has customers in a live campaign audience. Contributing = at least one converted customer. Execution gap = few campaign customers contacted vs peers; conversion gap = contacts made, few orders.' })}
    </div>`;
    // 3 · performance table
    const tRows = cs.filter((c) => ['Active', 'Paused', 'Completed'].includes(c.status)).map((c) => { const V = view(calc(c), seOK); const rs = seResults(V); return { id: c.id, c, V, contrib: rs.filter((r) => r.cv > 0).length, part: rs.length, bm: bench(c) }; });
    const table = P.table({ id: 'cpx-perf', rows: tRows, noun: 'campaigns', pageSize: 10, noCols: 1, export: false, rowGo: (r) => hrefC(r.c), search: (r) => r.c.name + ' ' + OBJ[r.c.obj].l, ph: 'Search campaigns', sort: { k: 'hp', d: 1 },
      cols: [
        { k: 'name', l: 'Campaign', v: (r) => r.c.name, w: '24%', r: (r) => `<div class="cpx-cn"><b>${esc(r.c.name)}</b><span>${objChip(r.c)} · ${esc(r.c.start)}–${esc(r.c.end)}${r.c.status !== 'Active' ? ' · ' + stPill(r.c.status) : ''}</span></div>` },
        { k: 'act', l: 'Primary metric', num: 1, v: (r) => r.V.ach, tip: 'Actual vs target on the campaign’s own primary success metric (campaign to date)', r: (r) => `<div class="cpx-pm"><b class="num">${fmtMk(r.c, r.V.actual)}</b><span>of ${fmtMk(r.c, r.V.target)} ${esc(isMoney(r.c) ? OBJ[r.c.obj].m : OBJ[r.c.obj].m.toLowerCase())}</span></div>` },
        { k: 'hp', l: 'Vs expected', v: (r) => (r.V.pace == null ? 9 : r.V.pace), w: '17%', tip: 'Bar = achieved share of target; marker = expected by today', r: (r) => `<div class="cpx-vx">${sbar(r.V.ach, r.c.status === 'Completed' ? null : r.V.T.share, `${P.pct(r.V.ach)} of target · expected ${P.pct(r.V.T.share)} by today`)}<span>${r.c.status === 'Completed' ? `${pctT(r.V.ach)} of target` : r.V.pace == null ? 'Too early' : `${pctT(r.V.pace)} of expected`}</span></div>` },
        { k: 'h', l: 'Health', v: (r) => ['behind', 'missed', 'slight', 'close', 'early', 'onpace', 'achieved'].indexOf(r.V.health), r: (r) => hPill(r.V.health) + (r.V.diag ? `<div class="cpx-sub">${esc(r.V.diag.l)}</div>` : '') },
        { k: 'reach', l: 'Execution', num: 1, v: (r) => r.V.reach, tip: 'Reach = customers contacted ÷ targeted; compare with the time used', r: (r) => `<div class="cpx-pm"><b class="num">${P.pct(r.V.reach)}</b><span>reached · ${r.c.status === 'Completed' ? 'final' : P.pct(r.V.T.share) + ' time'}</span></div>` },
        { k: 'conv', l: 'Effectiveness', num: 1, v: (r) => r.V.conv || 0, tip: 'Contact → conversion (SE-influenced orders ÷ customers contacted) vs comparable campaigns with the same objective', r: (r) => `<div class="cpx-pm"><b class="num ${r.bm != null && r.V.conv != null && r.V.conv < r.bm * 0.75 ? 'neg' : ''}">${P.pct(r.V.conv)}</b><span>${r.bm != null ? `vs ${P.pct(r.bm)} usual` : 'no history'}</span></div>` },
        { k: 'left', l: 'Time left', num: 1, v: (r) => (r.c.status === 'Completed' ? 999 : r.V.T.calLeft), r: (r) => (r.c.status === 'Completed' ? `<div class="cpx-pm"><b>Ended</b><span>${esc(r.c.end)}</span></div>` : `<div class="cpx-pm"><b class="num ${r.V.T.calLeft <= 5 && r.V.remaining / Math.max(1, r.V.target) > 0.3 ? 'neg' : ''}">${plural(r.V.T.calLeft, 'day')}</b><span>${r.V.reqRate != null && r.V.remaining > 0 ? `${fmtMk(r.c, r.V.reqRate)}/day needed` : 'target met'}</span></div>`) },
      ] });
    // 16 Nov user: each live campaign's insight sits INSIDE its own row (an AI sub-row under it), not as separate lines under the table
    const ivBy = Object.fromEntries(iv.filter((x) => !x.ask && !x.incBlock).slice(0, 2).map((x) => { /* 16 Nov user: not repetitive — only the 2 most urgent campaigns get an AI line; the rest rely on their Health pill */ const l = ivLine(Object.assign({}, x, { noLead: 1 })); return [x.c.id, { h: l.h.replace(/^\s*·\s*/, ''), a: l.a }]; }));
    const pend = iv.filter((x) => x.ask || x.incBlock); // drafts / pending items are not in the table → ONE combined line
    const others = pend.length ? [{ h: `${B(pend.length)} ${pend.length === 1 ? 'campaign needs' : 'campaigns need'} your decision: ${pend.map((x) => `${esc(x.c.name)} (${x.ask ? 'changes requested' : 'incentive approval pending'})`).join(' · ')}`, a: `<a class="btn xs" href="${P.href({ st: 'Draft' })}">Review</a>` }] : [];
    const withAI = (html) => html.replace(/(<tr class="click[^"]*" data-act="go" data-href="#\/campaigns\/([A-Z0-9-]+)">[\s\S]*?<\/tr>)/g, (m, row, id) => (ivBy[id] ? `${row.replace('<tr class="click', '<tr class="click cpx-hasai')}<tr class="cpx-airow"><td colspan="7"><div class="cpx-rai">${ic('sparkle')}<span>${ivBy[id].h}</span>${ivBy[id].a || ''}</div></td></tr>` : row));
    const perf = card(12, 'cpx-perf', `${head(`Campaign performance${seOK ? ' · ' + esc(P.scopeLabel()) : ''}`, `<button type="button" class="btn xs icon cpx-info" data-act="drawer" data-n="cpxDefs" title="How we measure" aria-label="How we measure">${ic('info', 15)}</button>`)}
      ${seOK ? `<div class="cpx-note">${ic('info', 13)}<span>Showing the selected territory's share of each campaign: targets are the sum of its SEs' targets. Open a campaign for its full scope.</span></div>` : ''}
      ${withAI(table)}${others.map((l) => ai(l.h, l.a)).join('')}`);
    // 4 · funnel + remaining opportunity
    const uniq = new Map(); liveV.forEach((V) => V.X.forEach((x) => { const e = uniq.get(x.m.id) || { m: x.m, ct: false, cv: false, ind: false, n: 0, pot: x.m.potential }; e.n++; e.ct = e.ct || !!x.contact; e.cv = e.cv || x.conv; e.ind = e.ind || (x.conv && x.indep); uniq.set(x.m.id, e); }));
    const U = [...uniq.values()]; const uT = U.length, uC = U.filter((e) => e.ct).length, uV = U.filter((e) => e.cv).length, uI = U.filter((e) => e.cv && e.ind && !e.ct).length, uNC = U.filter((e) => e.ct && !e.cv).length, multi = U.filter((e) => e.n > 1).length;
    const stage = (l, v, of, sub) => `<div class="cpx-fs"><span class="cpx-fl">${l}</span>${sbar(of ? v / of : 1, null, `${l}: ${P.num(v)}`)}<span class="cpx-fv"><b class="num">${P.num(v)}</b>${sub ? `<em>${sub}</em>` : ''}</span></div>`;
    // 16 Nov user reference ("Marketing Channels" card): big headline % + one segmented bar + key + a compact stage table
    const fsg = [['#163a7f', 'Converted', uV], ['#9db7ec', 'Contacted, not converted', uNC], ['#e3e8f1', 'Not contacted', Math.max(0, uT - uV - uNC)]];
    const funnel = card(6, 'cpx-fun cpx-fun2', `${head('Customers in live campaigns', `<a class="btn sm" href="#/mechanics?tab=all">Customers</a>`)}
      <div class="cpx-f2h"><b class="num">${P.pct(uT ? uC / uT : 0)}</b><span>of <b>${P.num(uT)}</b> targeted customers contacted</span></div>
      <div class="cpx-f2b" role="img" aria-label="Targeted customers by outcome">${fsg.filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.04, v / Math.max(1, uT))};background:${P.fill(c)}" title="${esc(l)}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cpx-f2k">${fsg.map(([c, l]) => `<span><i style="background:${P.dot(c)}"></i>${l}</span>`).join('')}</div>
      <table class="cpx-f2t"><thead><tr><th>Stage</th><th>Customers</th><th>Share</th></tr></thead><tbody>
        <tr><td>${ic('users', 15)}Targeted</td><td class="num">${P.num(uT)}</td><td class="num">100%</td></tr>
        <tr><td>${ic('phone', 15)}Contacted</td><td class="num">${P.num(uC)}</td><td class="num">${P.pct(uT ? uC / uT : 0)}</td></tr>
        <tr><td>${ic('check', 15)}Converted</td><td class="num">${P.num(uV)}</td><td class="num">${P.pct(uT ? uV / uT : 0)}</td></tr>
        <tr><td>${ic('cart', 15)}Ordered without SE contact</td><td class="num">${P.num(uI)}</td><td class="num">${P.pct(uV ? uI / uV : 0)} <small>of converted</small></td></tr>
      </tbody></table>
      <div class="cpx-foot muted small">${multi ? `${P.num(multi)} customers are in 2+ live campaign audiences and are counted once here.` : 'No customer is in two live audiences.'}</div>`);
    const oppRows = liveV.map((V) => ({ V, nc: V.notContacted, hp: V.X.filter((x) => !x.contact && x.m.potential === 'High').length, late: V.T.calLeft <= 7 && V.remaining / Math.max(1, V.target) > 0.3 })).sort((a, b) => (b.late - a.late) || b.nc - a.nc);
    // 16 Nov user: same spacious layout as "Customers in live campaigns" — headline, one bar, key, then a plain table with line icons
    const ncT = P.sum(oppRows, (x) => x.nc), hpT = P.sum(oppRows, (x) => x.hp);
    const opp = card(6, 'cpx-opp cpx-fun2', `${head('Remaining opportunity', `<a class="btn sm" href="#/mechanics?tab=all">Customers</a>`)}
      <div class="cpx-f2h"><b class="num">${P.num(uT - uC)}</b><span>targeted customers not contacted yet</span></div>
      <div class="cpx-f2b" role="img" aria-label="Not contacted, by potential">${[['#c0322a', 'High potential', hpT], ['#e9a29b', 'Other', Math.max(0, ncT - hpT)]].filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.04, v / Math.max(1, ncT))};background:${P.fill(c)}" title="${l}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cpx-f2k"><span><i style="background:#c0322a"></i>High potential</span><span><i style="background:#e9a29b"></i>Other not contacted</span></div>
      <table class="cpx-f2t"><thead><tr><th>Campaign</th><th>Not contacted</th><th>To go</th></tr></thead><tbody>
        ${oppRows.map((x) => `<tr class="cpx-orow2" data-act="go" data-href="${coHref(x.V.c)}"><td>${ic(OBJ[x.V.c.obj].icon, 15)}${esc(x.V.c.name)}</td><td class="num">${P.num(x.nc)} <small>· ${P.num(x.hp)} high</small></td><td class="num"><span class="${x.late ? 'neg' : ''}">${fmtMk(x.V.c, x.V.remaining)}</span> <small class="${x.late ? 'neg' : ''}">· ${x.V.T.calLeft} d</small></td></tr>`).join('') || `<tr><td colspan="3" class="muted">No live campaigns</td></tr>`}
      </tbody></table>`);
    return `<div class="c5 cpx">${kpis}${life}<div class="c5-row">${perf}</div><div class="c5-row cpx-duo">${funnel}${opp}</div><div class="c5-row cpx-duo">${seContrib(R, liveV)}${storeContrib(R, liveV)}</div></div>`;
  }

  /* ================= Comparison: like with like, plus one normalised health measure ================= */
  P.A.cpxQ = (d) => { P.go(P.href({ [d.k]: d.v || null })); return false; };
  const seg2 = (k, items, cur) => `<div class="cpx-seg2" role="tablist">${items.map(([v, l, n]) => `<button type="button" role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="cpxQ" data-k="${k}" data-v="${v}">${esc(l)}${n != null ? ` <span class="num">${n}</span>` : ''}</button>`).join('')}</div>`;
  const prior = (V) => (V.X.length ? P.sum(V.X, (x) => x.m.orders90) / V.X.length : 0);
  function compareWhy(Vs) {
    const m = Vs.filter((V) => V.contacted >= 20 && (V.pace != null || V.c.status === 'Completed')); if (m.length < 2) return '';
    const sc = (V) => (V.c.status === 'Completed' ? V.ach : V.pace); const s = m.slice().sort((a, b) => sc(b) - sc(a)); const A = s[0], Z = s[s.length - 1];
    if (sc(A) - sc(Z) < 0.1) return ai(`${B(esc(A.c.name))} and ${B(esc(Z.c.name))} perform alike (${P.pct(sc(A))} vs ${P.pct(sc(Z))}); no driver stands out.`);
    const tl = (V) => (V.c.status === 'Completed' ? 'final' : 'to date');
    const why = [];
    if (Math.abs(A.reach - Z.reach) >= 0.08) why.push(`${A.reach > Z.reach ? 'more' : 'less'} of its audience contacted (${B(P.pct(A.reach))} ${tl(A)} vs ${P.pct(Z.reach)} ${tl(Z)})`);
    if (A.conv != null && Z.conv != null && Math.abs(A.conv - Z.conv) >= 0.05) why.push(`${A.conv > Z.conv ? 'higher' : 'lower'} contact-to-order (${B(P.pct(A.conv))} vs ${P.pct(Z.conv)})`);
    const pa = prior(A), pz = prior(Z); if (pz && Math.abs(pa / pz - 1) >= 0.2) why.push(`an audience that ordered ${pa > pz ? 'more' : 'less'} before (${B(pa.toFixed(1))} vs ${pz.toFixed(1)} orders in 90 days)`);
    return ai(`${B(esc(A.c.name))} leads ${esc(Z.c.name)} (${P.pct(sc(A))} vs ${P.pct(sc(Z))} of ${A.c.status === 'Completed' ? 'target' : 'expected'})${why.length ? ' · the data shows ' + why.join(', ') : ' · no single driver in the data'}.`);
  }
  function compare(R, cs, seOK) {
    const mode = R.q.cmp === 'health' ? 'health' : 'same';
    const pool = cs.filter((c) => ['Active', 'Paused', 'Completed'].includes(c.status));
    const ctl = seg2('cmp', [['', 'Same objective'], ['health', 'Health across objectives']], mode === 'health' ? 'health' : '');
    if (mode === 'same') {
      const g = P.groupBy(pool, (c) => c.obj); const objs = Object.keys(g).filter((k) => g[k].length >= 1).sort((a, b) => g[b].length - g[a].length);
      if (!objs.length) return card(12, 'cpx-cmp', `${head('Compare campaigns', ctl)}${P.empty('Nothing to compare', 'No live or completed campaigns in this view.', 'chart')}`);
      const ok = g[R.q.cobj] ? R.q.cobj : objs[0]; const Vs = g[ok].map((c) => view(calc(c), seOK));
      const tr = Vs.map((V) => { const rs = seResults(V); const per = isMoney(V.c) ? `${P.inr(V.targeted ? V.actual / V.targeted : 0)}<em>per targeted</em>` : `${P.num(V.targeted ? V.actual / V.targeted * 100 : 0, 1)}<em>per 100 targeted</em>`;
        return `<tr class="click" data-act="go" data-href="${hrefC(V.c)}"><td><div class="cpx-cn"><b>${esc(V.c.name)}</b><span>${esc(V.c.start)}–${esc(V.c.end)} · ${plural(V.T.dur, 'day')}</span></div></td><td>${stPill(V.c.status)}</td><td class="num">${P.num(V.targeted)}</td><td class="num">${P.pct(V.reach)}</td><td class="num">${P.pct(V.conv)}</td><td class="num cpx-per">${per}</td><td class="num">${V.c.status === 'Completed' ? `${pctT(V.ach)}<em>of target</em>` : V.pace == null ? '<span class="muted">Too early</span>' : `${pctT(V.pace)}<em>of expected</em>`}</td><td class="num">${P.num(rs.filter((r) => r.cv > 0).length)}/${P.num(rs.length)}</td></tr>`; }).join('');
      return card(12, 'cpx-cmp', `${head('Compare campaigns', ctl)}
        ${seg2('cobj', objs.map((k) => [k, OBJ[k].s, g[k].length]), ok)}
        <div class="tscroll cpx-ts"><table class="t cpx-t"><thead><tr><th>Campaign</th><th>Status</th><th class="num" title="Customers in the audience">Targeted</th><th class="num" title="Contacted ÷ targeted">Reach</th><th class="num" title="SE-influenced orders ÷ contacted">Contact → order</th><th class="num" title="Primary metric normalised by audience size">${esc(OBJ[ok].m)}</th><th class="num">Achievement</th><th class="num" title="SEs with a conversion ÷ SEs with customers in the audience">SEs contributing</th></tr></thead><tbody>${tr}</tbody></table></div>
        ${Vs.length > 1 ? compareWhy(Vs) : `<div class="cpx-foot muted small">Only one ${esc(OBJ[ok].s.toLowerCase())} campaign in this view; a second one is needed for a like-for-like comparison.</div>`}`);
    }
    const Vs = pool.map((c) => view(calc(c), seOK)).filter((V) => V.health !== 'early');
    const sc = (V) => (V.c.status === 'Completed' ? V.ach : V.pace || 0);
    const rows = Vs.slice().sort((a, b) => sc(b) - sc(a)).map((V) => `<a class="cpx-hr" href="${hrefC(V.c)}"><span class="cpx-hn"><b>${esc(V.c.name)}</b>${objChip(V.c)}</span>${sbar(Math.min(1.5, sc(V)) / 1.5, 1 / 1.5, `${P.pct(sc(V))} of ${V.c.status === 'Completed' ? 'target' : 'expected'} on ${OBJ[V.c.obj].m}`)}<span class="cpx-hv">${pctT(sc(V))}<em>${V.c.status === 'Completed' ? 'of target · final' : 'of expected'}</em></span></a>`).join('');
    const best = (l, V, val, sub) => (V ? `<a class="c5-mini cpx-best" href="${hrefC(V.c)}"><span>${l}</span><span class="c5-mv"><b class="num">${val}</b></span><em>${esc(V.c.name)}${sub ? ' · ' + sub : ''}</em></a>` : '');
    const live = Vs.filter((V) => LIVE(V.c)); const mx = (arr, f) => arr.slice().sort((a, b) => f(b) - f(a))[0];
    const part = (V) => { const rs = seResults(V); return rs.length ? rs.filter((r) => r.cv > 0).length / rs.length : 0; };
    const vb = (V) => { const b = bench(V.c); return b && V.conv != null ? V.conv / b : 0; };
    const a1 = mx(live, (V) => V.pace || 0), a2 = mx(live, (V) => -(V.pace || 9)), a3 = mx(Vs, part), a4 = mx(live, (V) => V.notContacted), a5 = mx(Vs.filter((V) => V.contacted >= 20), vb), a6 = mx(Vs, (V) => V.gmv);
    return card(12, 'cpx-cmp', `${head('Compare campaigns', ctl)}
      <div class="cpx-hgrid"><div class="cpx-hl"><div class="cpx-lbl">Each on its own primary metric · ${P.pct(1)} = on pace</div>${rows || P.empty('Nothing to compare', '', 'chart')}</div>
      <div class="cpx-bests">${best('Most ahead of pace', a1, a1 ? P.pct(a1.pace) : '')}${best('Furthest behind pace', a2, a2 ? P.pct(a2.pace) : '')}${best('Highest SE participation', a3, a3 ? P.pct(part(a3)) : '', 'SEs converting')}${best('Best conversion vs its usual', a5, a5 ? `${P.pct(a5.conv)}` : '', a5 && bench(a5.c) != null ? 'usual ' + P.pct(bench(a5.c)) : '')}${best('Largest opportunity left', a4, a4 ? P.num(a4.notContacted) : '', 'not contacted')}${best('Most GMV attributed', a6, a6 ? P.inr(a6.gmv) : '', 'secondary metric')}</div></div>
      <div class="cpx-foot muted small">Raw results are never compared across objectives: a reactivation campaign is judged on reactivated customers, a Partnr campaign on Partnr GMV. Health puts them on one scale: achievement ÷ what was expected by today.</div>`);
  }

  /* ================= Contribution: SEs and dark stores (achievement vs own target, never GMV alone) ================= */
  function seAgg(liveV) {
    const m = new Map();
    liveV.forEach((V) => seResults(V).forEach((r) => { if (r.d.k === 'leave' || r.d.k === 'early' || !r.exp) return; const e = m.get(r.id) || { s: r.s, a: 0, e: 0, n: 0, ex: 0, co: 0, sh: 0, cv: 0, ct: 0, tg: 0, camps: [] };
      e.a += r.actual / Math.max(1, V.target); e.e += r.exp / Math.max(1, V.target); e.n++; e.sh += r.share; e.cv += r.cv; e.ct += r.ct; e.tg += r.tg; if (r.d.k === 'exec') e.ex++; if (r.d.k === 'conv') e.co++; e.camps.push({ c: V.c, r }); m.set(r.id, e); }));
    return [...m.values()].map((e) => Object.assign(e, { pace: e.e ? e.a / e.e : null, sh: e.sh / e.n, d: e.ex ? 'exec' : e.co ? 'conv' : null }));
  }
  // 17 Nov comments ("too cluttered — follow Customers in live campaigns style and spacing"): headline, one bar, key, then a plain table
  const f2 = (title, right, num, txt, segs, rows, cols, foot) => card(6, 'cpx-fun2 cpx-c2', `${head(title, right)}
      <div class="cpx-f2h"><b class="num">${num}</b><span>${txt}</span></div>
      <div class="cpx-f2b" role="img" aria-label="${esc(title)}">${segs.filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.04, v / Math.max(1, P.sum(segs, (x) => x[2])))};background:${P.fill(c)}" data-tip="${esc(l)}: ${P.num(v)}" title="${esc(l)}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cpx-f2k">${segs.map(([c, l, v]) => `<span><i style="background:${P.dot(c)}"></i>${l} <b class="num">${P.num(v)}</b></span>`).join('')}</div>
      ${rows.length ? `<table class="cpx-f2t"><thead><tr>${cols.map((c, i) => `<th${i ? ' class="num"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>` : P.empty('Nothing to show yet', 'Campaigns are too early to rank.', 'users')}
      ${foot ? `<div class="cpx-foot muted small">${foot}</div>` : ''}`);
  function seContrib(R, liveV, cid) {
    const mode = R.q.seb === 'top' ? 'top' : 'bottom'; const A = seAgg(liveV).filter((e) => e.pace != null);
    const list = A.slice().filter((e) => R.q.seb !== 'needs' || e.pace < 1).sort((a, b) => (mode === 'top' ? b.pace - a.pace : a.pace - b.pace)); /* 30 Nov user: every SE, internal scroll */
    const on = A.filter((e) => e.pace >= 1).length, ex = A.filter((e) => e.d === 'exec').length, co = A.filter((e) => e.d === 'conv').length, bh = A.filter((e) => e.pace < 1 && !e.d).length;
    const gap = (e) => (e.d === 'exec' ? '<span class="neg">Execution gap</span>' : e.d === 'conv' ? '<span class="neg">Conversion gap</span>' : e.pace >= 1 ? 'On pace' : 'Behind');
    const rows = list.map((e) => `<tr class="click" data-act="go" data-href="${P.L.se(e.s.id, 'campaigns')}"><td><span class="cpx-f2n">${P.av(e.s.name, e.s.photo, 'xs')}<span><b>${esc(e.s.name)}</b><small>${esc(short(e.s.store))}</small></span></span></td><td class="num">${mode === 'top' ? P.pct(e.sh) : gap(e)}</td><td class="num"><b class="${pctTone(e.pace)}">${P.pct(e.pace)}</b></td></tr>`);
    const right = ''; void seg2; /* 30 Nov user: the Needs help / Top performers switch moved into the SE filter */ void cid;
    return f2('SE contribution', right, `${P.num(on)}<small>/${P.num(A.length)}</small>`, 'SEs at or above their campaign pace',
      [['#163a7f', 'On pace', on], ['#9db7ec', 'Behind', bh], ['#e07a72', 'Execution gap', ex], ['#e8bd52', 'Conversion gap', co]],
      rows, ['SE', mode === 'top' ? 'Share of results' : 'Gap', 'Vs expected']);
  }
  function storeContrib(R, liveV) {
    const m = new Map();
    liveV.forEach((V) => { const by = P.groupBy(V.X, (x) => x.m.store); seResults(V).forEach((r) => { if (!r.exp) return; const st = r.s.store; const e = m.get(st) || { st, a: 0, e: 0, nc: 0, cv: 0, sh: 0 }; e.a += r.actual / Math.max(1, V.target); e.e += r.exp / Math.max(1, V.target); e.cv += r.cv; e.sh += r.share; m.set(st, e); });
      Object.entries(by).forEach(([st, xs]) => { const e = m.get(st); if (e) e.nc += xs.filter((x) => !x.contact).length; }); });
    const A = [...m.values()].map((e) => Object.assign(e, { pace: e.e ? e.a / e.e : 0 })).sort((a, b) => a.pace - b.pace);
    const behind = A.filter((e) => e.pace < 0.85).length;
    /* 23 Nov user: list only the stores behind pace */ const rows = A.filter((e) => e.pace < 0.85).map((e) => `<tr class="click" data-act="go" data-href="${P.href({ store: e.st })}"><td><span class="cpx-f2n"><span><b>${esc(short(e.st))}</b><small>${esc((D.cityById[(D.storeById[e.st] || {}).city] || {}).name || '')}</small></span></span></td><td class="num">${P.num(e.cv)}</td><td class="num">${P.num(e.nc)}</td><td class="num"><b class="${pctTone(e.pace)}">${P.pct(e.pace)}</b></td></tr>`);
    if (!rows.length && A.length) rows.push('<tr><td colspan="4" class="muted">Every dark store is on pace.</td></tr>');
    return f2('Dark Stores Behind Pace', '', `${P.num(behind)}<small>/${P.num(A.length)}</small>`, 'dark stores behind campaign pace',
      [['#163a7f', 'On pace', A.length - behind], ['#e07a72', 'Behind pace', behind]],
      rows, ['Dark store', 'Converted', 'Not contacted', 'Vs expected'], '' /* 23 Nov user: footnote removed */);
  }

  /* ================= Campaign detail ================= */
  const geoTxt = (c) => { const g = c.geo || {}; if (g.ses) return plural(geoSes(c).length, 'selected SE'); if ((g.stores || []).length) return g.stores.map(short).join(', '); if ((g.cities || []).length) return g.cities.map((x) => D.cityById[x].name).join(', '); return (g.clusters || []).join(' + ') || 'Whole team'; };
  function notes(c, R) {
    const out = [];
    const fr = Object.values(D.freshness).filter((x) => !x.ok); if (LIVE(c) && fr.length) out.push(['warn', `${esc(fr[0].label)} delayed (last sync ${esc(fr[0].at)}): calls since then may be missing from contacts.`]);
    const lv = R.ses.filter(onLeave); if (lv.length && !['Completed', 'Cancelled'].includes(c.status)) out.push(['', `${plural(lv.length, 'SE')} on leave or week-off today (${esc(lv.slice(0, 3).map((s) => first(s.name)).join(', '))}): leave is approved in Darwinbox; their targets already exclude leave days.`]);
    const of = c.offer && offerById[c.offer]; if (of && dOf(of.to) < dOf(c.end) && !['Completed', 'Cancelled'].includes(c.status)) out.push(['warn', `The customer offer ends ${esc(of.to)}, before the campaign (${esc(c.end)}). Ask the pricing team to extend it, or SEs pitch without it after that.`]);
    const ov = D.campaigns.filter((x) => x.id !== c.id && (LIVE(x) || x.status === 'Upcoming') && x.obj !== undefined && dOf(x.start) <= dOf(c.end) && dOf(x.end) >= dOf(c.start)).map((x) => { const sh = R.X.filter((y) => calc(x).byM[y.m.id]).length; return { x, sh }; }).filter((o) => o.sh > 0);
    if (ov.length && !['Completed', 'Cancelled'].includes(c.status)) out.push(['', `${P.num(P.sum(ov, 'sh'))} customers are also in ${ov.map((o) => `<a href="${hrefC(o.x)}">${esc(o.x.name)}</a>`).join(', ')}: an order counts for each campaign, and overview totals count it once.`]);
    if (c.inc && c.inc.status === 'Pending') out.push(['warn', `SE incentive waiting for ${SEP} / VP. It is not confirmed: don't announce it to SEs.${c.status === 'Pending Approval' || c.status === 'Upcoming' ? ' The campaign can’t go live with it until it is approved.' : ''}`]);
    if (R.exclN && R.live) out.push(['', `${plural(R.exclN, 'order')} (${fmtM(c, R.exclVal)}) cancelled, returned or not delivered: not counted.`]);
    if (!R.live && ['Draft', 'Changes requested', 'Pending Approval'].includes(c.status) && R.target > R.targeted * (isMoney(c) ? c.rate * 3 : 0.9)) out.push(['warn', `Target ${fmtM(c, R.target)} is above what ${P.num(R.targeted)} eligible customers can realistically deliver.`]);
    return out.length ? `<div class="cpx-notes">${out.map(([t, h]) => `<div class="cpx-nt ${t}">${ic(t === 'warn' ? 'alert' : 'info', 14)}<span>${h}</span></div>`).join('')}</div>` : '';
  }
  function dHead(c, R) {
    const T = R.T; const acts = []; let more = [];
    const behindIds = seResults(R).filter((r) => ['exec', 'conv', 'slow'].includes(r.d.k)).map((r) => r.id); const dd = dedupe(behindIds, 'reminder');
    if (LIVE(c)) { acts.push(dd.keep.length ? `<button type="button" class="btn primary sm" title="${dd.keep.length} SEs behind their campaign pace${dd.skip ? ` · ${dd.skip} already nudged today` : ''}" ${nudgeAttr(dd.keep, `${c.name}: ${OBJ[c.obj].seDo}`, c.id + '|reminder')}>${ic('send', 14)}Nudge SEs behind</button>` : ''); acts.push(`<a class="btn sm" href="${coHref(c)}">${ic('users', 14)}Open customers</a>`); more = [['Request pause', 'cpxReq', 'pause'], ['Request cancellation', 'cpxReq', 'cancel']]; }
    if (c.status === 'Draft') { acts.push(`<a class="btn sm" href="#/campaigns/new?id=${c.id}">${ic('edit', 14)}Edit draft</a>`, `<button type="button" class="btn primary sm" data-act="cpxSubmit" data-id="${c.id}">${ic('send', 14)}${route(c).direct ? 'Schedule campaign' : 'Submit for approval'}</button>`); more = [['Delete draft', 'cpxDel', '']]; }
    if (c.status === 'Changes requested') acts.push(`<a class="btn primary sm" href="#/campaigns/new?id=${c.id}">${ic('edit', 14)}Edit and resubmit</a>`);
    if (c.status === 'Pending Approval') acts.push(`<button type="button" class="btn sm" data-act="cpxWithdraw" data-id="${c.id}">${ic('undo', 14)}Withdraw</button>`);
    if (c.status === 'Upcoming') { acts.push(`<a class="btn sm" href="${hrefC(c, 'beat')}">${ic('route', 14)}Beat Plan impact</a>`); more = [['Request cancellation', 'cpxReq', 'cancel']]; }
    if (c.status === 'Completed') acts.push(`<a class="btn primary sm" href="${followHref(c, R)}">${ic('plus', 14)}Start follow-up campaign</a>`);
    if (c.status === 'Cancelled' || c.status === 'Rejected') acts.push(`<button type="button" class="btn sm" data-act="cpxDup" data-id="${c.id}">${ic('copy', 14)}Duplicate as draft</button>`);
    const mo = more.length ? `<span class="cpx-more" data-stop="1"><button type="button" class="btn sm icon" data-act="pop" data-id="cpx-more" aria-label="More actions" title="More">${P.ic('more')}</button>${P.S.pop === 'cpx-more' ? `<div class="pop r cpx-pop">${more.map(([l, a, k]) => `<div class="opt" data-act="${a}" data-id="${c.id}" data-k="${k}">${esc(l)}</div>`).join('')}</div>` : ''}</span>` : '';
    const sec = OBJ[c.obj].sec.map((k) => ({ orders: 'orders', gmv: 'attributed GMV', buyers: 'buying customers' })[k]).join(', ');
    return `<section class="cc5 cpx-dh"><div class="cpx-dh-t"><span class="c5-ic cpx-dic">${ic(OBJ[c.obj].icon, 18)}</span><div class="cpx-dh-m"><div class="cpx-dh-n">${stPill(c.status)}${R.health !== 'na' ? hPill(R.health) : ''}</div>
      <div class="cpx-dh-d">${esc(c.objective || '')}</div>
      <div class="cpx-meta cpx-meta1"><span>${esc(OBJ[c.obj].l)}</span><span>${esc(c.start)} to ${esc(c.end)}${LIVE(c) ? ` · <b>${plural(T.calLeft, 'day')} left</b>` : c.status === 'Upcoming' ? ` · starts in ${plural(Math.round((T.a - TODAY) / DAY), 'day')}` : ''}</span><span title="${esc(geoTxt(c))}">${plural(R.ses.length, 'SE')} · ${plural(new Set(R.ses.map((x) => x.store)).size, 'dark store')}</span></div></div>
      <div class="cpx-dh-a">${acts.filter(Boolean).join('')}${mo}</div></div>${(() => { const h = notes(c, R); const n = (h.match(/class="cpx-nt/g) || []).length; return n ? `<details class="cpx-notes"><summary>${ic('info', 13)}${plural(n, 'note')} about this data</summary>${h}</details>` : ''; })()}</section>`; /* 16 Nov user: data notes collapsed into one line */
  }
  const followHref = (c, R) => { const ids = seResults(R).filter((r) => r.left > 0 && r.pace != null && r.pace < 1).map((r) => r.id).slice(0, 12); return `#/campaigns/new?obj=${c.obj}&from=campaign&src=${c.id}${ids.length ? '&ses=' + ids.join(',') : ''}`; };

  // daily cumulative actual vs expected, plus the run-rate projection to the end date
  function trendCard(c, R, span) {
    const T = R.T; const days = []; for (let t = new Date(T.a); t <= T.b; t = new Date(t.getTime() + DAY)) days.push(t);
    const n = days.length; const ti = c.status === 'Completed' ? n - 1 : Math.min(n - 1, Math.round((TODAY - T.a) / DAY));
    const byAgo = {}; R.ords.forEach((x) => { byAgo[x.o.daysAgo] = (byAgo[x.o.daysAgo] || 0) + x.val; });
    let cum = 0; const act = days.map((d, i) => { if (i > ti) return null; cum += byAgo[agoOf(d)] || 0; return cum; });
    const exp = days.map((d) => R.target * workDays(T.a, d) / T.total);
    const proj = days.map((d, i) => (i < ti || c.status === 'Completed' ? null : i === ti ? act[ti] : act[ti] + R.runRate * workDays(new Date(TODAY.getTime() + DAY), d)));
    const fy = (v) => fmtMk(c, v);
    const chart = cpLine(days.map(fmtD), [{ v: exp, c: PIC.exp, dash: 1, l: 'Expected' }, c.status !== 'Completed' ? { v: proj, c: PIC.proj, dot: 1, l: 'At current run rate' } : null, { v: act, c: PIC.main, area: 1, mk: n <= 16, l: 'Actual' }].filter(Boolean),
      { fy, h: 240, now: c.status === 'Completed' ? null : ti, maxL: 7, aria: 'Cumulative actual vs expected', tip: (i) => `<b class="vt-h">${esc(fmtD(days[i]))}${isWork(days[i]) ? '' : ' · Sunday'}</b>${act[i] != null ? tipR(PIC.main, 'Actual', fy(act[i])) : ''}${tipR(PIC.exp, 'Expected', fy(exp[i]), 'dash')}${proj[i] != null && i > ti ? tipR(PIC.proj, 'At current run rate', fy(proj[i]), 'dot') : ''}${act[i] != null ? tipR(act[i] >= exp[i] ? '#17895c' : '#c8423b', act[i] >= exp[i] ? 'Ahead by' : 'Behind by', fy(Math.abs(act[i] - exp[i]))) : ''}` });
    const gap = R.actual - R.expected;
    const hv = c.status === 'Completed' ? `${P.pct(R.ach)}<small> of target</small>` : R.pace == null ? 'Too early' : `${P.pct(R.pace)}<small> of expected</small>`;
    const dl = c.status === 'Completed' ? `<span class="cpx-dl ${R.ach >= 1 ? 'pos' : 'neg'}">${R.ach >= 1 ? 'Exceeded by' : 'Short by'} ${fmtM(c, Math.abs(R.actual - R.target))}</span>` : `<span class="cpx-dl ${gap >= 0 ? 'pos' : 'neg'}">${gap >= 0 ? 'Ahead' : 'Behind'} ${fmtM(c, Math.abs(gap))}</span><span class="cpx-dlt">Run rate ${fmtMk(c, R.runRate)}/day${R.reqRate != null && R.remaining > 0 ? ` · ${fmtMk(c, R.reqRate)}/day needed` : ''} · projected ${fmtM(c, R.proj)}</span>`;
    return card(span || 8, 'cpx-trend', `<div class="cpx-ch"><h3>${esc(OBJ[c.obj].m)} vs expected</h3>${lg([[PIC.main, 'Actual', 'line'], [PIC.exp, 'Expected', 'dash'], c.status !== 'Completed' ? [PIC.proj, 'Run rate', 'dot'] : null])}</div><div class="cpx-hero2"><b class="num">${hv}</b>${dl}</div>${chart}`);
  }
  function funnelCard(c, R, span) {
    const fu = R.X.filter((x) => x.contact && !x.conv && x.m.followUp).length;
    const stage = (l, v, sub) => `<div class="cpx-fs"><span class="cpx-fl">${l}</span>${sbar(R.targeted ? v / R.targeted : 0, null, `${l}: ${P.num(v)}`)}<span class="cpx-fv"><b class="num">${P.num(v)}</b>${sub ? `<em>${sub}</em>` : ''}</span></div>`;
    return card(span || 4, 'cpx-fun', `${head('Outreach and conversion', `<a class="cc-va" href="${hrefC(c, 'mechs')}">Customers</a>`)}
      <div class="cpx-funnel">${stage('Targeted', R.targeted)}${stage('Contacted', R.contacted, P.pct(R.reach))}${stage('Converted', R.converted, P.pct(R.t2c) + ' of targeted')}</div>
      <div class="cpx-kv">${[['Not contacted yet', R.notContacted, 'nc'], ['Contacted, not converted', R.contNoConv, 'cnc'], ['Ordered without SE contact', R.indep, 'ind'], ['Follow-ups pending', fu, 'fu']].map(([l, v, b]) => `<a href="${hrefC(c, 'mechs')}&b=${b}"><span>${l}</span><b class="num">${P.num(v)}</b></a>`).join('')}${R.exclN ? `<span title="Cancelled, returned or not delivered orders are excluded"><span>Cancelled / returned (not counted)</span><b class="num neg">${P.num(R.exclN)}</b></span>` : ''}</div>`);
  }
  function insights(c, R, rows) {
    const L = []; if (!R.live) return L;
    const bm = bench(c); const ex = rows.filter((r) => r.d.k === 'exec'), co = rows.filter((r) => r.d.k === 'conv');
    if (['behind', 'slight'].includes(R.health) && R.diag) L.push(ai(`${B(P.pct(R.pace))} of expected · ${esc(R.diag.l.toLowerCase())}: ${esc(R.diag.t)}.`, R.diag.k === 'reach' && ex.length ? xsBtn('Review SEs', `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="exec"`) : R.diag.k === 'conv' && co.length ? xsBtn('Review SEs', `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="conv"`) : ''));
    if (co.length >= 2 && (!R.diag || R.diag.k !== 'conv')) L.push(ai(`${B(co.length)} SEs contact customers but few order (${esc(whereOf(co))})${bm != null ? `; usual contact-to-order is ${P.pct(bm)}` : ''}.`, xsBtn('Review SEs', `data-act="drawer" data-n="cpxSes" data-id="${c.id}" data-k="conv"`)));
    if (R.T.calLeft <= 5 && R.remaining / Math.max(1, R.target) > 0.3 && c.status === 'Active') L.push(ai(`Ends in ${B(plural(R.T.calLeft, 'day'))} with ${B(fmtM(c, R.remaining))} still to go (${P.pct(R.remaining / R.target)} of target).${R.oppShort ? ' The customers left cannot cover it at the current conversion.' : ''}`));
    if (R.indep >= 5 && R.converted && R.indep / R.converted >= 0.15) L.push(ai(`${B(R.indep)} of ${P.num(R.converted)} converted customers ordered on their own before any SE contact: they count to the target, not to SE execution.`));
    // one dark store vs another (same campaign, so the metric is comparable)
    const bySt = P.groupBy(rows.filter((r) => r.exp), (r) => r.s.store); const st = Object.entries(bySt).map(([k, rs]) => ({ k, p: P.sum(rs, 'actual') / Math.max(0.01, P.sum(rs, 'exp')), nc: P.sum(rs, (r) => r.tg - r.ct) })).sort((a, b) => a.p - b.p);
    if (st.length >= 3 && st[st.length - 1].p - st[0].p >= 0.4) L.push(ai(`${B(esc(short(st[0].k)))} is at ${B(P.pct(st[0].p))} of expected vs ${esc(short(st[st.length - 1].k))} at ${P.pct(st[st.length - 1].p)}; ${P.num(st[0].nc)} of its customers are not contacted yet.`, `<a class="btn xs" href="${hrefC(c, 'geo')}">Geography</a>`));
    return L.slice(0, 3);
  }
  function outcomesStrip(c, R) {
    const newc = R.X.filter((x) => x.conv && ['new', 'firstpending', 'neverordered'].includes(x.m.life)).length, react = R.X.filter((x) => x.conv && x.m.life === 'reactivated').length;
    const rep = R.X.filter((x) => x.orders.length >= 2).length; const raw = D.orders.filter((o) => !o.kam && R.byM[o.mech] && o.daysAgo >= (R.T.ended ? agoOf(R.T.b) : 0) && o.daysAgo <= agoOf(R.T.a) && !['Cancelled', 'Returned'].includes(o.status));
    const mini = (l, v, t) => `<div class="c5-mini cpx-mini" title="${esc(t || '')}"><span>${l}</span><span class="c5-mv"><b class="num">${v}</b></span></div>`;
    return card(12, 'cpx-outs', `${head('Business outcomes', `<span class="muted small" title="Attributed = orders that meet this campaign's rule. Raw = every order from audience customers inside the dates.">Raw orders from the audience: ${P.inr(P.sum(raw, 'amount'))} · ${P.num(raw.length)}</span>`)}
      <div class="cpx-minis">${mini('Attributed GMV', P.inr(R.gmv), 'Full value of orders attributed to this campaign')}${mini('Attributed orders', P.num(R.ordersN))}${mini('New customers', P.num(newc), 'Converted customers who placed their first order')}${mini('Reactivated', P.num(react), 'Converted customers back after 30+ days')}${mini('Partnr GMV', P.inr(R.partnrGmv), 'Partnr lines inside attributed orders')}${mini('Repeat buyers', P.num(rep), 'Customers with 2+ attributed orders')}</div>`);
  }

  /* ---------- detail tabs ---------- */
  function geoTab(c, R, q) {
    const lvl = q.g ? (D.clusterById[q.g] ? 'cluster' : D.cityById[q.g] ? 'city' : D.storeById[q.g] ? 'store' : '') : '';
    const rows = seResults(R); const key = { '': (s) => s.cluster, cluster: (s) => s.city, city: (s) => s.store, store: (s) => s.id }[lvl];
    const sub = rows.filter((r) => !lvl || (lvl === 'cluster' ? r.s.cluster === q.g : lvl === 'city' ? r.s.city === q.g : r.s.store === q.g));
    const g = P.groupBy(sub, (r) => key(r.s));
    const nm = (k) => (lvl === '' ? (D.clusterById[k] || {}).full || k : lvl === 'cluster' ? D.cityById[k].name : lvl === 'city' ? short(k) : (D.seById[k] || {}).name);
    const T = Object.entries(g).map(([k, rs]) => { const a = P.sum(rs, 'actual'), e = P.sum(rs, 'exp'), t = P.sum(rs, 'tgt'); return { k, rs, a, e, t, p: e ? a / e : null, tg: P.sum(rs, 'tg'), ct: P.sum(rs, 'ct'), cv: P.sum(rs, 'cv'), nc: P.sum(rs, (r) => r.tg - r.ct) }; }).sort((x, y) => (x.p == null ? 9 : x.p) - (y.p == null ? 9 : y.p));
    const crumbs = [['All clusters', '']]; if (lvl) { const cl = lvl === 'cluster' ? q.g : lvl === 'city' ? D.cityById[q.g].cluster : D.storeById[q.g].cluster; crumbs.push([cl, cl]); if (lvl !== 'cluster') { const ci = lvl === 'city' ? q.g : D.storeById[q.g].city; crumbs.push([D.cityById[ci].name, ci]); } if (lvl === 'store') crumbs.push([short(q.g), q.g]); }
    const nextHref = (k) => (lvl === 'store' ? P.L.se(k, 'campaigns') : P.href({ g: k }));
    const best = T.filter((x) => x.p != null).slice(-1)[0], worst = T.filter((x) => x.p != null)[0], untap = T.slice().sort((a, b) => b.nc - a.nc)[0];
    const body = `<div class="cpx-crumb">${crumbs.map(([l, v], i) => (i < crumbs.length - 1 ? `<a href="${P.href({ g: v || null })}">${esc(l)}</a><span>›</span>` : `<b>${esc(l)}</b>`)).join('')}</div>
      <div class="tscroll cpx-ts"><table class="t cpx-t"><thead><tr><th>${{ '': 'Cluster', cluster: 'City', city: 'Dark store', store: 'SE' }[lvl]}</th><th class="num">SEs</th><th class="num">Target</th><th class="num">Achieved</th><th style="width:22%">Vs expected</th><th class="num">Targeted</th><th class="num">Contacted</th><th class="num">Converted</th><th class="num" title="Targeted customers not contacted yet">Untapped</th></tr></thead>
      <tbody>${T.map((x) => `<tr class="click" data-act="go" data-href="${nextHref(x.k)}"><td><b>${esc(nm(x.k) || x.k)}</b></td><td class="num">${P.num(x.rs.length)}</td><td class="num">${fmtMk(c, x.t)}</td><td class="num">${fmtMk(c, x.a)}</td><td><div class="cpx-vx">${sbar(x.t ? x.a / x.t : 0, R.T.share)}<span>${x.p == null ? '<span class="muted">—</span>' : pctT(x.p) + ' of expected'}</span></div></td><td class="num">${P.num(x.tg)}</td><td class="num">${P.num(x.ct)}</td><td class="num">${P.num(x.cv)}</td><td class="num">${P.num(x.nc)}</td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="c5-row">${card(12, 'cpx-geo', `${head('Geography', `<span class="muted small">Full campaign target ${fmtM(c, R.target)} across ${esc(geoTxt(c))}</span>`)}${body}
      ${best && worst && T.length > 1 ? ai(`Top: ${B(esc(nm(best.k)))} at ${B(P.pct(best.p))} of expected · lowest: ${B(esc(nm(worst.k)))} at ${B(P.pct(worst.p))} · most untapped: ${esc(nm(untap.k))} (${P.num(untap.nc)} not contacted).`, lvl !== 'store' ? `<a class="btn xs" href="${nextHref(worst.k)}">Drill into ${esc(nm(worst.k))}</a>` : '') : ''}`)}</div>`;
  }
  function seTab(c, R, q) {
    const all = seResults(R); const f = q.d || '';
    const rows = all.filter((r) => !f || (f === 'ok' ? ['ok', 'done'].includes(r.d.k) : r.d.k === f));
    const ex = all.filter((r) => r.d.k === 'exec'), co = all.filter((r) => r.d.k === 'conv');
    const dx = dedupe(ex.map((r) => r.id), 'exec'), dc = dedupe(co.map((r) => r.id), 'conv');
    const L = [];
    if (ex.length) L.push(ai(`${B(ex.length)} SEs have an ${B('execution gap')}: they contacted ${P.pct(P.sum(ex, 'ct') / Math.max(1, P.sum(ex, 'tg')))} of their campaign customers vs ${P.pct(R.reach)} for the team. Ask them to cover the audience.${dx.skip ? ` ${dx.skip} already nudged about this today.` : ''}`, dx.keep.length ? xsBtn('Nudge these SEs', nudgeAttr(dx.keep, DIAG_MSG.exec(c, { ct: P.sum(ex, 'ct'), tg: P.sum(ex, 'tg') }).replace(/you've contacted \d+ of your \d+/, 'you’ve contacted few of your'), c.id + '|exec'), 'send') : ''));
    if (co.length) L.push(ai(`${B(co.length)} SEs have a ${B('conversion gap')}: ${P.num(P.sum(co, 'ct'))} contacts, ${P.num(P.sum(co, (r) => r.cv - r.ind))} orders. Check pitch, offer eligibility, objections and follow-ups.${dc.skip ? ` ${dc.skip} already nudged about this today.` : ''}`, dc.keep.length ? xsBtn('Nudge these SEs', nudgeAttr(dc.keep, `${c.name}: lots of contacts, few orders. Lead with the offer, handle the price question and ask for the order on every visit.`, c.id + '|conv'), 'send') : ''));
    const tbl = P.table({ id: 'cpx-se-' + c.id, rows, noun: 'SEs', pageSize: 25, noCols: 1, rowGo: (r) => P.L.se(r.id, 'campaigns'), search: (r) => r.s.name + ' ' + short(r.s.store), ph: 'Search SE or store', sort: { k: 'pace', d: 1 },
      cols: [
        { k: 'name', l: 'SE', v: (r) => r.s.name, w: '19%', r: (r) => P.who(r.s, `${short(r.s.store)} · ${(D.cityById[r.s.city] || {}).name || ''}`) },
        { k: 'tgt', l: 'Target', num: 1, w: '9%', v: (r) => r.tgt, tip: 'Individual target: recommended split by eligible customers, skill and working days (adjustable when the campaign is set up)', r: (r) => `<div class="cpx-pm"><b class="num">${fmtMk(c, r.tgt)}</b><span>${P.num(r.elig)} eligible</span></div>` },
        { k: 'pace', l: 'Achieved vs expected', v: (r) => (r.pace == null ? 9 : r.pace), w: '17%', r: (r) => `<div class="cpx-vx">${sbar(r.ach, c.status === 'Completed' ? null : R.T.share, `${fmtM(c, r.actual)} of ${fmtM(c, r.tgt)}`)}<span><b class="num">${fmtMk(c, r.actual)}</b> · ${r.pace == null ? '<span class="muted">—</span>' : pctT(r.pace) + ' of expected'}</span></div>` },
        { k: 'fun', l: 'Targeted · contacted · converted', num: 1, w: '14%', v: (r) => r.reach, tip: 'Customers targeted · contacted · converted; the sub-line shows how many are left', r: (r) => `<div class="cpx-pm"><b class="num">${P.num(r.tg)} · ${P.num(r.ct)} · ${P.num(r.cv)}</b><span>${P.pct(r.reach)} reached · ${P.num(r.left)} left</span></div>` },
        { k: 'gmv', l: 'Orders · GMV', num: 1, w: '9%', v: (r) => r.gmv, r: (r) => `<div class="cpx-pm"><b class="num">${P.num(r.orders)}</b><span>${P.inr(r.gmv)}</span></div>` },
        { k: 'act', l: 'Visits · calls', num: 1, w: '10%', v: (r) => r.visits + r.calls, tip: 'Campaign visits and calls done vs planned by the AI beat plan so far', r: (r) => `<div class="cpx-pm"><b class="num">${P.num(r.visits)} · ${P.num(r.calls)}</b><span>${P.num(r.ct)} of ${P.num(r.planned)} planned</span></div>` },
        { k: 'd', l: 'Needs attention', v: (r) => ['exec', 'conv', 'slow', 'early', 'leave', 'ok', 'done', 'na'].indexOf(r.d.k), w: '15%', r: (r) => `<span class="c5-pill ${r.d.tone}">${esc(r.d.l)}</span>${r.d.t ? `<div class="cpx-sub">${esc(r.d.t)}</div>` : ''}` },
        { k: 'x', l: '', nosort: 1, w: '88px', r: (r) => (['exec', 'conv', 'slow'].includes(r.d.k) ? iconBtns(r.s, DIAG_MSG[r.d.k](c, r), c.id + '|' + r.d.k) : '') },
      ] });
    const cnt = (k) => all.filter((r) => (k === 'ok' ? ['ok', 'done'].includes(r.d.k) : r.d.k === k)).length;
    return `<div class="c5-row">${card(12, 'cpx-setab', `${head('SE performance', seg2('d', [['', 'All', all.length], ['exec', 'Execution gap', cnt('exec')], ['conv', 'Conversion gap', cnt('conv')], ['slow', 'Slightly behind', cnt('slow')], ['ok', 'On pace', cnt('ok')]], f))}
      ${L.join('')}${tbl}<div class="cpx-foot muted small">Ranked by achievement against each SE's own campaign target, never by GMV alone. Execution gap = few campaign customers contacted compared with peers; conversion gap = contacts made, few orders.</div>`)}</div>`;
  }
  const BUCKETS = [
    ['cv', 'Converted', (x) => x.conv, 'green'], ['cnc', 'Contacted, not converted', (x) => x.contact && !x.conv, 'yellow'], ['nc', 'Not contacted yet', (x) => !x.contact && !x.conv, 'red'],
    ['hp', 'High potential, not converted', (x) => !x.conv && x.m.potential === 'High', ''], ['ind', 'Ordered without SE contact', (x) => x.conv && x.indep, 'blue'], ['fu', 'Follow-ups pending', (x) => x.contact && !x.conv && !!x.m.followUp, 'yellow'],
  ];
  function mechTab(c, R, q) {
    const b = BUCKETS.find((x) => x[0] === q.b) || BUCKETS[2]; const xs = R.X.filter(b[2]).sort((a, z) => z.m.potVal - a.m.potVal);
    const tiles = `<div class="cpx-bk">${BUCKETS.map(([k, l, fn, tone]) => `<a class="cpx-bt ${k === b[0] ? 'on' : ''}" href="${P.href({ b: k })}"><span><i class="cpx-dot ${tone}"></i>${l}</span><b class="num">${P.num(R.X.filter(fn).length)}</b></a>`).join('')}</div>`;
    const list = xs.slice(0, 12).map((x) => { const s = D.seById[x.se]; return `<div class="c5-li cpx-li"><span class="c5-ic">${ic('wrench', 15)}</span><a class="c5-li-m" href="${P.L.mech(x.m.id)}"><b>${esc(x.m.name)}</b><span>${esc(D.lifeLabels[x.m.life])} · ${esc(x.m.potential)} potential · ${esc(s ? s.name : 'Unassigned')}</span></a><span class="c5-li-r"><b class="num">${x.conv ? fmtMk(c, x.val || 0) : P.inr(x.m.potVal, { k: 1 })}</b><em>${x.conv ? (isMoney(c) ? 'attributed' : 'converted') : x.contact ? `${x.contact.t === 'visit' ? 'visited' : 'called'} ${x.contact.d === 0 ? 'today' : x.contact.d + ' d ago'} · ${esc(x.contact.o || '')}` : 'monthly potential'}</em></span></div>`; }).join('');
    return `<div class="c5-row">${card(12, 'cpx-mtab', `${head('Customer outcomes', `<a class="cc-va" href="${coHref(c)}">Open in Customers & Opportunities</a>`)}${tiles}
      <div class="cpx-lbl">${esc(b[1])} · ${P.num(xs.length)}${xs.length > 12 ? ' · top 12 by potential' : ''}</div><div class="cpx-list">${list || P.empty('No customers here', 'Nothing in this group for this campaign.', 'users')}</div>
      <div class="cpx-foot muted small">A summary only: work the full lists, follow-ups and reassignment rules in Customers & Opportunities. ${R.excluded.length ? `${P.num(R.excluded.length)} customers excluded (KYC pending or outside the refinements). ` : ''}Unassigned customers stay with Sales ops.</div>`)}</div>`;
  }
  // 16 Nov user: Offers & incentives = the campaign's product list — the customer offer on each product and the SE incentive earned on each
  function offersTab(c, R) {
    const of = c.offer && offerById[c.offer]; const inc = c.inc; const pg = c.prog && progById(c.prog);
    let ids = (c.skus || []).filter((k) => D.skuById[k]); const anyP = !ids.length;
    if (anyP) ids = (of && of.skus.length ? of.skus : D.skus.slice().sort((x, y) => y.orders - x.orders).slice(0, 8).map((x) => x.id)).filter((k) => D.skuById[k]);
    const offOn = (k) => (of && (!of.skus.length || of.skus.includes(k)) ? of : null);
    const earn = (sk) => Math.max(5, Math.round(sk.price * (sk.partnr ? 0.03 : 0.015) / 5) * 5); // provisional: ₹ per unit sold
    const incOK = !inc || inc.status === 'Approved';
    const rowsH = ids.map((k) => { const sk = D.skuById[k]; const o = offOn(k);
      return `<tr><td><div class="cpx-prd">${sk.img ? `<img src="assets/${esc(sk.img)}" alt="" loading="lazy">` : `<span class="cpx-prd-i">${ic('box', 16)}</span>`}<span><b>${esc(sk.name)}</b><i>${esc(sk.brand)} · ${esc(sk.sub)}</i></span></div></td>
        <td class="num">${P.inr(sk.price)}</td>
        <td>${o ? `<span class="cpx-off">${esc(o.name)}</span><i class="cpx-sub">${esc(o.from)} to ${esc(o.to)}</i>` : '<span class="muted">No offer</span>'}</td>
        <td class="num"><b>${P.inr(earn(sk))}</b><i class="cpx-sub">per unit sold${incOK ? '' : ' · awaiting approval'}</i></td></tr>`; }).join('');
    const tbl = card(12, 'cpx-offp', `${head('Products in this campaign', `<span class="muted small">${anyP ? 'Any product counts for this objective · most-ordered shown' : plural(ids.length, 'product')}</span>`)}
      <div class="tbl-wrap"><table class="tbl cpx-offt"><thead><tr><th>Product</th><th class="num">Price</th><th>Customer offer</th><th class="num">SE earns</th></tr></thead><tbody>${rowsH}</tbody></table></div>
      <div class="cpx-foot muted small">Customer offers are view only and come from the central pricing system. SE earnings per unit are provisional${pg ? ` and paid through ${esc(pg.name)}` : ''}${inc && !incOK ? `; the local incentive is not confirmed until ${SEP} / VP approve it, so SEs must not be told about it yet` : ''}.</div>
      <div class="cpx-acts">${!inc && !['Completed', 'Cancelled', 'Rejected'].includes(c.status) ? smBtn('Propose SE incentive', `data-act="modal" data-n="cpxInc" data-id="${c.id}"`, 'wallet') : ''}<a class="btn sm" href="#/incentives">Incentives & Payouts</a></div>`);
    return `<div class="c5-row">${tbl}</div>`;
  }
  const incBudget = (c, R) => { const inc = c.inc; if (!inc) return 0; const hit = R.live ? seResults(R).filter((r) => r.pace != null && r.pace >= 0.9).length : Math.round(R.ses.length * 0.45); return (inc.slabs ? inc.slabs[0][1] : inc.amt) * Math.max(hit, Math.round(R.ses.length * 0.45)); };
  function beatTab(c, R) {
    const aud = R.byM; const vt = OBJ[c.obj].visit; const sk = new Set(c.skus || []);
    const rows = R.ses.map((s) => { const b = D.beats[s.id] || { visits: [] }; const vs = b.visits.filter((v) => aud[v.mech] && (v.type === vt || (v.products || []).some((p) => sk.has(p)))); return { s, vs, done: vs.filter((v) => v.status === 'done').length, all: b.visits.length }; });
    const planned = P.sum(rows, (r) => r.vs.length), done = P.sum(rows, 'done'), withV = rows.filter((r) => r.vs.length).length;
    const ov = D.campaigns.filter((x) => x.id !== c.id && LIVE(x)).map((x) => { const sx = new Set(geoSes(x).map((s) => s.id)); const sh = R.ses.filter((s) => sx.has(s.id)).length; const cu = R.X.filter((y) => calc(x).byM[y.m.id]).length; return { x, sh, cu }; }).filter((o) => o.sh);
    const st = LIVE(c) ? `<div class="cpx-bstat"><b>In today's plans</b><span>${P.num(planned)} campaign visits for ${plural(withV, 'SE')} · ${P.num(done)} done so far</span></div>`
      : c.status === 'Upcoming' ? `<div class="cpx-bstat"><b>Takes effect ${esc(c.start)}</b><span>Plans are generated each morning for the next 7 days, so campaign customers are already being slotted into plans from ${esc(c.start)}.</span></div>`
        : ['Draft', 'Pending Approval', 'Changes requested'].includes(c.status) ? `<div class="cpx-bstat"><b>Not in plans yet</b><span>Once approved, the next morning's plan update (06:30) adds it; priority changes need to be set before the execution period starts.</span></div>`
          : `<div class="cpx-bstat"><b>No longer in plans</b><span>${c.status === 'Completed' ? 'Ended ' + esc(c.end) : 'Cancelled'}; the engine dropped its priority from the next update.</span></div>`;
    const how = `<div class="cpx-rules"><div class="cpx-lbl">What the AI beat plan does with this campaign</div><ul>
      <li>Prioritises the campaign audience (${esc(OBJ[c.obj].rule.toLowerCase())}) for the ${plural(R.ses.length, 'SE')} in scope${c.prio === 'High' ? ', at high priority' : ''}${sk.size ? `, with ${plural(sk.size, 'focus product')} in the pitch list` : ''}.</li>
      <li>Weighs that against customer potential, purchase history, visit frequency, route, SE availability and lifecycle, within each SE's daily capacity.</li>
      <li>Updates plans on its own; you see what changed in Beat Plans. You can't add or move visits: use a nudge, or a focus day set the day before.</li></ul></div>`;
    const comp = ov.length ? `<div class="cpx-rules"><div class="cpx-lbl">Competing priorities · ${ov.length}</div>${ov.map((o) => `<div class="cpx-cmpp"><a href="${hrefC(o.x)}"><b>${esc(o.x.name)}</b></a><span class="muted">${plural(o.sh, 'shared SE')} · ${plural(o.cu, 'shared customer')} · ${esc(o.x.prio || 'Normal')} priority</span></div>`).join('')}<div class="cpx-foot muted small">Provisional rule: a customer in two audiences gets one visit that covers both; higher priority leads the pitch.</div></div>` : '';
    const tbl = LIVE(c) ? `<div class="tscroll cpx-ts"><table class="t cpx-t"><thead><tr><th>SE</th><th class="num">Campaign visits today</th><th class="num">Done</th><th class="num">Share of plan</th><th></th></tr></thead><tbody>${rows.sort((a, b) => b.vs.length - a.vs.length).slice(0, 50).map((r) => `<tr><td>${P.who(r.s, short(r.s.store))}</td><td class="num">${P.num(r.vs.length)}</td><td class="num">${P.num(r.done)}</td><td class="num">${r.all ? P.pct(r.vs.length / r.all) : '—'}</td><td class="num"><a class="cc-va" href="${P.L.beat(r.s.id)}">Beat plan</a></td></tr>`).join('')}</tbody></table></div>` : '';
    return `<div class="c5-row">${card(12, 'cpx-beat', `${head('Beat Plan impact', `<a class="cc-va" href="#/beat">Beat Plans</a>`)}${st}${how}${comp}${tbl}`)}</div>`;
  }
  // approval route by operation (Provisional): what needs whom
  function route(c) {
    const r = []; const ses = geoSes(c); const cl = P.uniq(ses.map((s) => s.cluster)).length;
    const newInc = c.inc && c.inc.status !== 'Approved';
    r.push(['nh', `${NH().name} · VP`, 'approves the campaign, target and audience']);
    if (cl > 1 && c.prio === 'High') r.push(['vp', `${VP().name} · VP of Sales`, 'high priority across more than one cluster']);
    if (newInc) r.push(['sep', `${SEP} / VP`, 'approves the new SE incentive (you design it)']);
    const direct = !newInc && c.prio !== 'High' && ses.length <= 12 && cl === 1 && (c.offer == null || offerById[c.offer]);
    return { steps: r, direct };
  }
  function approvalTab(c, R) {
    const rt = route(c); const done = ['Upcoming', 'Active', 'Completed', 'Paused'].includes(c.status);
    const incP = c.inc && c.inc.status === 'Pending';
    const stOf = (k) => { if (k === 'sep') return c.inc && c.inc.status === 'Approved' ? 'done' : incP && (done || c.status === 'Pending Approval') ? 'cur' : ''; return done ? 'done' : c.status === 'Pending Approval' ? 'cur' : c.status === 'Changes requested' && k === 'nh' ? 'back' : ''; };
    const steps = [['You (CM)', 'Draft and submit', 'done'], ...rt.steps.map(([k, l, w]) => [l, w, stOf(k)]), ['Scheduled → live', incP ? 'Waits for the incentive approval' : 'AI beat plans pick it up', done && !incP ? 'done' : '']];
    const chain = `<div class="cpx-chain">${steps.map(([l, w, s], i) => `<div class="cpx-step ${s}"><span class="cpx-sn">${s === 'done' ? ic('check', 12) : i + 1}</span><div><b>${esc(l)}</b><span>${esc(w)}</span></div></div>`).join('')}</div>`;
    const hist = c.hist.slice().reverse().map((h) => `<div class="c5-li cpx-li cpx-hi"><span class="c5-ic">${ic(/Approved|live|Scheduled|Completed/.test(h.what) ? 'check' : /changes|Cancel|Reject/i.test(h.what) ? 'alert' : /Nudge/.test(h.what) ? 'send' : 'edit', 14)}</span><span class="c5-li-m"><b>${esc(h.what)}</b><span>${esc(h.by)}${h.note ? ' · ' + esc(h.note) : ''}</span></span><span class="c5-li-r"><em>${esc(h.at)}</em></span></div>`).join('');
    const sim = ['Pending Approval'].includes(c.status) || (c.inc && c.inc.status === 'Pending') ? `<div class="cpx-sim"><span class="muted small">Prototype only · simulate the approver's decision:</span>${c.status === 'Pending Approval' ? `${xsBtn('Approve', `data-act="cpxDecide" data-id="${c.id}" data-v="approve"`)}${xsBtn('Request changes', `data-act="cpxDecide" data-id="${c.id}" data-v="changes"`)}${xsBtn('Reject', `data-act="cpxDecide" data-id="${c.id}" data-v="reject"`)}` : ''}${c.inc && c.inc.status === 'Pending' ? xsBtn('Approve incentive', `data-act="cpxDecide" data-id="${c.id}" data-v="inc"`) : ''}</div>` : '';
    return `<div class="c5-row cpx-duo">${card(6, 'cpx-ap', `${head('Approval', stPill(c.status))}${chain}
      ${c.status === 'Changes requested' ? `<div class="cpx-nt warn">${ic('msg', 14)}<span><b>${esc(NH().name)}:</b> ${esc(c.ask || '')}</span></div>` : ''}
      ${c.status === 'Pending Approval' ? `<div class="cpx-nt">${ic('clock', 14)}<span>With ${esc(NH().name)} since ${esc(c.submitted || 'today')}. Submitting is not publishing: SEs see nothing until it is approved and scheduled.</span></div>` : ''}
      ${rt.direct && ['Draft', 'Changes requested'].includes(c.status) ? `<div class="cpx-nt">${ic('check', 14)}<span>Within your controls (one cluster, up to 12 SEs, normal priority, no new incentive): you can schedule it yourself. Provisional rule.</span></div>` : ''}
      ${sim}`)}${card(6, 'cpx-hist', `${head('History', `<span class="muted small">${plural(c.hist.length, 'entry', 'entries')}</span>`)}<div class="cpx-list">${hist}</div>`)}</div>`;
  }
  function outcomeTab(c, R, q) {
    const rows = seResults(R).filter((r) => r.tgt); const top5 = rows.slice().sort((a, b) => b.ach - a.ach).slice(0, 5), bot5 = rows.slice().sort((a, b) => a.ach - b.ach).slice(0, 5);
    const bySt = Object.entries(P.groupBy(rows, (r) => r.s.store)).map(([k, rs]) => ({ k, n: rs.length, act: P.sum(rs, 'actual'), tgt: P.sum(rs, 'tgt'), a: P.sum(rs, 'actual') / Math.max(1, P.sum(rs, 'tgt')) })).sort((a, b) => b.a - a.a);
    const ex = rows.filter((r) => r.reach < R.reach * 0.7).length; const unconv = R.targeted - R.converted;
    const spend = P.sum(R.ords, (x) => x.o.bonus || 0);
    const same = D.campaigns.filter((x) => x.obj === c.obj && x.id !== c.id && ['Active', 'Completed'].includes(x.status));
    // 16 Nov user: outcome KPIs = design-system KPI cards (§6.6); SE / dark-store results = ONE table with a filter
    const kpis = `<div class="c5-row cpx-kpis">
      ${P.kpiCard({ l: 'Final vs target', icon: OBJ[c.obj].icon, v: fmtM(c, R.actual), foot: [`<b>${P.pct(R.ach)}</b> of ${fmtM(c, R.target)} · ${plural(R.T.dur, 'day')}`], href: hrefC(c, 'ses'), t: `${esc(c.start)} to ${esc(c.end)}` })}
      ${P.kpiCard({ l: 'Reached', icon: 'phone', v: P.num(R.contacted), foot: [`<b>${P.pct(R.reach)}</b> of ${P.num(R.targeted)} targeted`], href: hrefC(c, 'outcomes') })}
      ${P.kpiCard({ l: 'Converted', icon: 'users', v: P.num(R.converted), foot: [`<b>${P.pct(R.conv)}</b> of contacted`], href: hrefC(c, 'outcomes') })}
      ${P.kpiCard({ l: 'Not converted', icon: 'target', v: P.num(unconv), foot: [`${P.inr(spend)} order incentive paid`], href: hrefC(c, 'outcomes'), t: 'Remaining opportunity · order incentive = central order slabs on campaign orders' })}
    </div>`;
    const ov = ['top', 'low', 'stores'].includes(q && q.ov) ? q.ov : 'top';
    const seRow = (r, i) => `<tr><td class="num muted">${i + 1}</td><td><a href="${P.L.se(r.id, 'campaigns')}"><b>${esc(r.s.name)}</b></a></td><td>${esc(short(r.s.store))}</td><td class="num">${fmtM(c, r.actual)}</td><td class="num">${fmtM(c, r.tgt)}</td><td class="num"><b class="${r.ach >= 1 ? 'pos' : 'neg'}">${P.pct(r.ach)}</b></td></tr>`;
    const tblH = ov === 'stores'
      ? `<thead><tr><th>#</th><th>Dark store</th><th class="num">SEs</th><th class="num">Achieved</th><th class="num">Target</th><th class="num">% of target</th></tr></thead><tbody>${bySt.map((x, i) => `<tr><td class="num muted">${i + 1}</td><td><b>${esc(short(x.k))}</b></td><td class="num">${x.n}</td><td class="num">${fmtM(c, x.act)}</td><td class="num">${fmtM(c, x.tgt)}</td><td class="num"><b class="${x.a >= 1 ? 'pos' : 'neg'}">${P.pct(x.a)}</b></td></tr>`).join('')}</tbody>`
      : `<thead><tr><th>#</th><th>SE</th><th>Dark store</th><th class="num">Achieved</th><th class="num">Own target</th><th class="num">% of own target</th></tr></thead><tbody>${(ov === 'low' ? bot5 : top5).map(seRow).join('')}</tbody>`;
    const sum = card(12, 'cpx-out', `${head(`Outcome summary · ${esc(c.start)} to ${esc(c.end)}`, '')}
      <div class="cpx-otb">${P.pills([['top', 'Top SEs'], ['low', 'Lowest SEs'], ['stores', 'Dark stores']], ov, (id) => P.href({ ov: id }))}<span class="muted small">${ov === 'stores' ? 'Best to lowest, by achieved ÷ target' : 'Ranked by % of their own target, not absolute GMV'}</span></div>
      <div class="tbl-wrap"><table class="tbl cpx-ot">${tblH}</table></div>
      ${ai(`${R.ach >= 1 ? `Met target at ${B(P.pct(R.ach))}` : `Closed at ${B(P.pct(R.ach))} of target`}; ${B(P.pct(R.reach))} of the audience was reached. ${ex ? `${B(ex)} SEs reached under 70% of the team's reach (execution gap). ` : ''}${B(P.num(unconv))} customers didn't convert${R.contNoConv ? `, ${P.num(R.contNoConv)} of them after a contact` : ''}.`, `<a class="btn xs" href="${followHref(c, R)}">Follow-up campaign</a>`)}
      ${same.length ? `<div class="cpx-foot muted small">Similar campaigns: ${same.map((x) => `<a href="${hrefC(x)}">${esc(x.name)}</a>`).join(', ')} · <a href="#/campaigns?cobj=${c.obj}">compare like with like</a></div>` : ''}`);
    return `${kpis}<div class="c5-row">${sum}</div>`; // 16 Nov comment: the trend chart lives only in the Progress tab (was repeated here)
  }
  function planTab(c, R) {
    const rows = seResults(R); const tot = P.sum(rows, 'tgt');
    return `<div class="c5-row cpx-duo">${card(6, 'cpx-plan', `${head('Plan', stPill(c.status))}<div class="cpx-kv">${[['Objective', esc(OBJ[c.obj].l)], ['Intended outcome', esc(OBJ[c.obj].outcome)], ['Primary metric', `${esc(OBJ[c.obj].m)} · target ${fmtM(c, R.target)}`], ['Dates', `${esc(c.start)} to ${esc(c.end)} · ${plural(R.T.total, 'working day')}`], ['SEs', `${plural(R.ses.length, 'SE')} · ${esc(geoTxt(c))}`], ['Eligible customers', `${P.num(R.targeted)}${R.excluded.length ? ` · ${P.num(R.excluded.length)} excluded` : ''}`], ['Products', (c.skus || []).length ? c.skus.map((k) => esc((D.skuById[k] || {}).name || k)).join(', ') : 'Not product-specific'], ['What SEs do', esc(c.seDo || OBJ[c.obj].seDo)], ['Beat plans', c.beat === false ? 'Not influenced' : `Influenced · ${esc(c.prio || 'Normal')} priority`]].map(([l, v]) => `<span><span>${l}</span><b>${v}</b></span>`).join('')}</div>`)}
      ${card(6, 'cpx-split', `${head('Target split by SE', `<span class="muted small">${fmtM(c, tot)} across ${plural(rows.length, 'SE')}</span>`)}<div class="cpx-list">${rows.slice().sort((a, b) => b.tgt - a.tgt).map((r) => `<div class="cpx-spr"><span>${esc(r.s.name)}<em>${esc(short(r.s.store))} · ${P.num(r.elig)} eligible${onLeave(r.s) ? ' · on leave today' : ''}</em></span>${sbar(r.tgt / Math.max(1, Math.max(...rows.map((x) => x.tgt))))}<b class="num">${fmtMk(c, r.tgt)}</b></div>`).join('')}</div>`)}</div>`;
  }

  function detail(R0) {
    const c = find(R0.arg);
    if (!c) return `<div class="cc5">${P.empty('Campaign not found', 'It may have been deleted or withdrawn.', 'megaphone')}</div>`;
    const q = Object.assign({}, R0.q, qf(R0)); const full = calc(c); const seOK = seOKf(q); const R = view(full, seOK);
    const live = R.live; const done = c.status === 'Completed';
    // 16 Nov user: tabs = Progress (incl. geography) · Outcomes (customer outcomes) · SEs · Offers & incentives (product list). No Beat Plan impact, no Approval & history.
    const tabs = live || done ? [['overview', 'Progress'], ['outcomes', 'Outcomes'], ['ses', 'SEs'], ['offers', 'Offers & incentives']] : [['overview', 'Plan'], ['outcomes', 'Audience'], ['offers', 'Offers & incentives']];
    const ALIAS = { outcome: 'outcomes', mechs: 'outcomes', people: 'ses', geo: 'overview', beat: 'overview', approval: 'overview', setup: 'offers' };
    const want = ALIAS[q.tab] || q.tab; const tab = tabs.some((t) => t[0] === want) ? want : tabs[0][0];
    const rows = live || done ? seResults(R) : [];
    let body = ''; let perf = '';
    if (tab === 'overview' && (live || done)) {
      const bm = bench(c); const T = R.T;
      const kp = `<div class="c5-row cpx-kpis">
        ${P.kpiCard({ l: esc(OBJ[c.obj].m), icon: OBJ[c.obj].icon, v: fmtM(c, R.actual), vs: `of ${fmtM(c, R.target)} target`, bar: P.tickStrip({ v: R.ach, exp: done ? null : T.share, n: 36, title: 'Achieved vs expected by today' }), foot: [`${P.pct(R.ach)} achieved${done ? '' : ` · expected ${P.pct(T.share)}`}`], href: hrefC(c, 'ses'), t: `${OBJ[c.obj].mL}. Expected by today = target × working days used (${T.el.toFixed(1)} of ${T.total}).` })}
        ${P.kpiCard({ l: 'Remaining', icon: 'clock', v: fmtM(c, R.remaining), vs: done ? 'campaign ended' : `${plural(T.calLeft, 'day')} left · ${R.reqRate != null && R.remaining ? fmtMk(c, R.reqRate) + '/day needed' : 'target met'}`, chip: !done && R.reqRate && R.runRate < R.reqRate ? P.ktag('Run rate short', 'dn') : '', bar: P.tickStrip({ v: T.share, n: 36, title: 'Time used' }), foot: [`Run rate ${fmtMk(c, R.runRate)}/working day`], href: hrefC(c, 'geo'), t: 'Remaining target ÷ remaining working days = required daily run rate. Current run rate = achieved ÷ working days used.' })}
        ${P.kpiCard({ l: 'Reach', icon: 'phone', v: P.pct(R.reach), vs: `${P.num(R.contacted)} of ${P.num(R.targeted)} customers contacted`, bar: P.tickStrip({ v: R.reach, exp: done ? null : T.share, n: 36 }), foot: [`${P.num(R.notContacted)} not contacted yet`], href: hrefC(c, 'mechs') + '&b=nc', t: 'Execution: customers with a campaign visit or call ÷ customers targeted. Compare with the time used.' })}
        ${P.kpiCard({ l: 'Contact → order', icon: 'trendup', v: P.pct(R.conv), vs: bm != null ? `vs ${P.pct(bm)} on comparable campaigns` : 'no comparable history yet', chip: bm != null && R.conv != null && R.conv < bm * 0.75 ? P.ktag('Low', 'dn') : '', bar: P.tickStrip({ v: R.t2c, n: 36, title: 'Converted ÷ targeted' }), foot: [`${P.num(R.converted)} converted · ${P.num(R.indep)} without SE contact`], href: hrefC(c, 'mechs') + '&b=cnc', t: 'Effectiveness: SE-influenced conversions ÷ customers contacted. Customers who ordered with no contact count to the target but not to this rate.' })}
      </div>`;
      const L = insights(c, R, rows);
      perf = `${L.length ? `<div class="cpx-ins">${L[0]}</div>` : ''}${kp}<div class="c5-row">${trendCard(c, R)}${funnelCard(c, R)}</div><div class="c5-row">${outcomesStrip(c, R)}</div>`; // 16 Nov comment: AI insights sit right under the tabs
      body = `${perf}${geoTab(c, R, q)}`;
    } else if (tab === 'overview') body = planTab(c, R);
    else if (tab === 'outcomes') body = `${done ? outcomeTab(c, R, q) : ''}${mechTab(c, R, q)}`;
    else if (tab === 'ses') body = seTab(c, R, q);
    else if (tab === 'offers') body = offersTab(c, R);
    const scopeNote = seOK ? `<div class="cpx-note">${ic('info', 13)}<span>Showing ${esc(q.se ? D.seById[q.se].name : P.scopeLabel())}'s share: target ${fmtM(c, R.target)} of the full ${fmtM(c, full.target)}. <a href="${P.href({ se: null })}" data-act="pclear">Show full campaign</a></span></div>` : '';
    return `<div class="c5 cpx cpx-d">${dHead(c, R)}${P.tabs(tabs.map(([id, l]) => ({ id, l, c: id === 'ses' && rows.length ? rows.filter((r) => ['exec', 'conv'].includes(r.d.k)).length || '' : '', tone: 'crit' })), tab, (id) => P.href({ tab: id, g: null, b: null, d: null }))}${scopeNote}${body}</div>`;
  }

  /* ================= Drawers ================= */
  P.drawers.cpxSes = (m) => {
    const cs = m.id === 'all' ? D.campaigns.filter(LIVE) : [find(m.id)].filter(Boolean); const k = m.k || 'exec';
    const items = []; cs.forEach((c) => seResults(view(calc(c), seOKf(qf(P.R)))).filter((r) => r.d.k === k).forEach((r) => items.push({ c, r })));
    const by = P.groupBy(items, (x) => x.r.id); const list = Object.values(by).map((xs) => xs.sort((a, b) => (a.r.pace || 0) - (b.r.pace || 0))[0]).sort((a, b) => (a.r.pace || 0) - (b.r.pace || 0));
    const dd = dedupe(list.map((x) => x.r.id), k);
    const row = (x) => { const { c, r } = x; const msg = DIAG_MSG[k](c, r); return `<div class="li cpx-dli"><div class="lm"><div class="lt">${P.av(r.s.name, r.s.photo, 'sm')}<a href="${P.L.se(r.id, 'campaigns')}"><b>${esc(r.s.name)}</b></a>${wasNudged(r.id, k) ? '<span class="c5-pill green">Nudged today</span>' : ''}</div><div class="ls">${esc(short(r.s.store))} · ${esc(c.name)} · ${esc(r.d.t || '')} · ${r.pace == null ? '' : P.pct(r.pace) + ' of expected'}</div></div>${iconBtns(r.s, msg, c.id + '|' + k)}</div>`; };
    const c0 = cs.length === 1 ? cs[0] : null;
    return { title: k === 'exec' ? 'Execution gap: few customers contacted' : 'Conversion gap: contacts without orders', sub: `${plural(list.length, 'SE')}${c0 ? ' · ' + esc(c0.name) : ' across live campaigns'} · call the lowest, nudge the rest`,
      body: `<div class="cpx-dnote muted small">${k === 'exec' ? 'They reached far fewer of their campaign customers than their peers. Ask them to cover the audience; the AI plan already lists these customers.' : 'They contacted enough customers but few ordered. Check the pitch, offer eligibility, objections and follow-ups on their calls and visits.'}</div><div class="list">${list.map(row).join('') || P.empty('Nobody in this group', '', 'users')}</div>${dd.skip ? `<div class="cpx-dnote muted small">${dd.skip} already nudged about this today; they're skipped in the bulk nudge.</div>` : ''}`,
      foot: dd.keep.length ? `<a class="btn" href="#/interactions">Calls & visits</a><button class="btn primary" ${nudgeAttr(dd.keep, k === 'exec' ? `${c0 ? c0.name + ': ' : ''}please cover your campaign customers this week; they're first in today's plan.` : `${c0 ? c0.name + ': ' : ''}lots of contacts, few orders. Lead with the offer and ask for the order on every visit.`, (c0 ? c0.id : 'all') + '|' + k)}>${ic('send', 14)}Send nudge to all</button>` : '' };
  };
  P.drawers.cpxDefs = () => ({ title: 'How campaigns are measured', sub: 'Definitions used on every campaign screen',
    body: `<div class="cpx-defs">
      <div class="sec-t">Attribution · Provisional</div><p>An order counts for a campaign when all of these hold: the customer is in the campaign's audience and assigned to one of its SEs; the order is dated inside the campaign's start and end; it meets the objective's rule; and it is not cancelled, returned or undelivered (those are listed, not counted).</p>
      <ul>${Object.values(OBJ).map((o) => `<li><b>${esc(o.s)}</b>: ${esc(o.mL)}. Audience: ${esc(o.rule.toLowerCase())}.</li>`).join('')}</ul>
      <p>SE-influenced = placed by the SE, or the customer had a campaign visit or call on or before the order day. Customers who ordered with no contact count to the target, and are shown as “ordered without SE contact”.</p>
      <p>Overlaps: an order can count for two campaigns (each campaign shows it). Overview totals count every order and customer once, and say how many overlapped.</p>
      <div class="sec-t">Pace and health · Provisional thresholds</div><p>Expected by today = target × working days used ÷ working days in the campaign (Sundays excluded). Health = achieved ÷ expected, on the campaign's own primary metric: on pace ≥ 100%, slightly behind 85–99%, behind under 85%, too early in the first 1.5 working days.</p>
      <div class="sec-t">Execution vs effectiveness</div><p>Execution (reach) = customers contacted ÷ targeted. Effectiveness = SE-influenced conversions ÷ customers contacted, compared with completed campaigns of the same objective. An SE with an execution gap reached under 70% of the campaign's reach; a conversion gap means 4+ contacts converting under 60% of the usual rate.</p>
      <div class="sec-t">Data</div><p>Contacts come from logged visits and calls; earlier days come from the campaign activity log. Sales sync every 30 minutes; delayed sources are flagged on the campaign.</p></div>` });

  /* ================= Actions: lifecycle and approvals ================= */
  const now = () => 'Today ' + P.clock();
  P.A.cpxSubmit = (d) => { const c = find(d.id); if (!c) return; const v = validate(c); if (v.err.length) { P.toast(v.err[0], { err: 1 }); P.go('#/campaigns/new?id=' + c.id + '&step=6'); return; }
    const rt = route(c); if (rt.direct) { c.status = dOf(c.start) <= TODAY ? 'Active' : 'Upcoming'; c.hist.push({ at: now(), by: D.manager.name, what: c.status === 'Active' ? 'Activated' : 'Scheduled', note: 'Within your controls; beat plans pick it up at the next update' }); bump(c); P.log('Scheduled campaign ' + c.name); P.toast(`${esc(c.name)} ${c.status === 'Active' ? 'is live' : 'is scheduled'} · plans update at 06:30`); return; }
    c.status = 'Pending Approval'; c.submitted = fmtD(TODAY); c.approval = { by: NH().name, level: 'VP', submitted: c.submitted }; c.hist.push({ at: now(), by: D.manager.name, what: 'Submitted for approval', note: rt.steps.map((x) => x[1].split(' · ')[0]).join(' → ') });
    if (c.inc && c.inc.status !== 'Approved') { c.inc.status = 'Pending'; c.hist.push({ at: now(), by: D.manager.name, what: 'SE incentive proposed', note: `Waiting for ${SEP} / VP · not shared with SEs` }); }
    bump(c); P.log('Submitted campaign ' + c.name + ' for approval'); P.toast('Sent to ' + esc(NH().name) + ' for approval', { link: ['View', hrefC(c, 'approval')] }); };
  P.A.cpxWithdraw = (d) => { const c = find(d.id); if (!c) return; c.status = 'Draft'; c.approval = null; c.hist.push({ at: now(), by: D.manager.name, what: 'Withdrawn to draft' }); bump(c); P.toast('Withdrawn · back in drafts'); };
  P.A.cpxDecide = (d) => { const c = find(d.id); if (!c) return; P.S.pop = null;
    if (d.v === 'inc') { c.inc.status = 'Approved'; c.hist.push({ at: now(), by: `${SEP} / VP`, what: 'SE incentive approved', note: 'Now active; SEs can be told' }); bump(c); P.toast('Incentive approved'); return; }
    if (d.v === 'approve') { if (c.inc && c.inc.status === 'Pending') { c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Approved', note: `Activation waits for the SE incentive (${SEP} / VP)` }); c.status = 'Upcoming'; bump(c); P.toast('Campaign approved · waiting for the incentive approval'); return; }
      c.status = dOf(c.start) <= TODAY ? 'Active' : 'Upcoming'; c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Approved' }, { at: now(), by: 'System', what: c.status === 'Active' ? 'Went live' : 'Scheduled · starts ' + c.start }); }
    if (d.v === 'changes') { c.status = 'Changes requested'; c.ask = 'Please split the target by dark store and confirm the offer dates.'; c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Asked for changes', note: c.ask }); }
    if (d.v === 'reject') { c.status = 'Rejected'; c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Rejected', note: 'Overlaps an existing campaign for the same SEs' }); }
    bump(c); P.toast('Approver decision recorded: ' + esc(ST[c.status].l)); };
  P.A.cpxReq = (d) => { const c = find(d.id); if (!c) return; P.S.pop = null; c.hist.push({ at: now(), by: D.manager.name, what: d.k === 'pause' ? 'Pause requested' : 'Cancellation requested', note: `Sent to ${NH().name}; the campaign keeps running until approved` }); P.toast(`${d.k === 'pause' ? 'Pause' : 'Cancellation'} request sent to ${esc(NH().name)}`); };
  P.A.cpxDup = (d) => { const c = find(d.id); if (!c) return; const n = Object.assign({}, c, { id: 'CMP-N' + (D.campaigns.length + 1), name: c.name + ' (copy)', status: 'Draft', start: fmtD(new Date(TODAY.getTime() + 2 * DAY)), end: fmtD(new Date(TODAY.getTime() + 16 * DAY)), owner: D.manager.name, created: fmtD(TODAY), hist: [{ at: now(), by: D.manager.name, what: 'Created as draft', note: 'Copied from ' + c.name }], inc: null, v: 1, seT: null }); D.campaigns.push(n); bump(n); P.go(hrefC(n)); };
  P.A.cpxDel = (d) => { const i = D.campaigns.findIndex((c) => c.id === d.id); if (i < 0) return; const c = D.campaigns[i]; if (c.status !== 'Draft') return; D.campaigns.splice(i, 1); P.S.pop = null; P.toast('Draft deleted'); P.go('#/campaigns'); };

  /* ---------- propose an SE incentive from a campaign (design here; SEP / VP approve) ---------- */
  P.modals.cpxInc = (m) => { const c = find(m.id); if (!c) return { title: 'Not available', body: '' }; const R = calc(c); const f = P.S.cpxIncF && P.S.cpxIncF.id === c.id ? P.S.cpxIncF : (P.S.cpxIncF = { id: c.id, metric: OBJ[c.obj].m, thr: isMoney(c) ? Math.round(R.target / Math.max(1, R.ses.length) / 1000) * 1000 : Math.max(2, Math.round(R.target / Math.max(1, R.ses.length))), amt: 500, why: '' });
    return { title: 'Propose SE incentive · ' + esc(c.name), sub: `You design it; ${SEP} / VP approve it. It stays inactive and unannounced until then.`, wide: true,
      body: `<div class="form">${incFields(f, c, R, 'cpxIncF')}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="cpxIncSave" data-id="${c.id}">${ic('send', 14)}Send for approval</button>` }; };
  function incFields(f, c, R, k) {
    const n = R.ses.length; const budget = (+f.amt || 0) * Math.round(n * 0.45);
    return `<div class="two"><div class="fld"><label for="${k}-m">Metric</label><input class="inp" id="${k}-m" data-ch="${k}" data-k="metric" value="${esc(f.metric)}"></div><div class="fld"><label for="${k}-t">Threshold per SE</label><input class="inp" id="${k}-t" inputmode="numeric" data-ch="${k}" data-k="thr" value="${esc(f.thr)}"><span class="hint">${isMoney(c) ? '₹ of ' : ''}${esc(OBJ[c.obj].m.toLowerCase())} in the campaign dates</span></div></div>
      <div class="two"><div class="fld"><label for="${k}-a">Reward per SE (₹)</label><input class="inp" id="${k}-a" inputmode="numeric" data-ch="${k}" data-k="amt" value="${esc(f.amt)}"></div><div class="fld"><span class="lb">Eligible SEs</span><span class="cpx-ro">${plural(n, 'SE')} in the campaign · ${esc(c.start)} to ${esc(c.end)}</span></div></div>
      <div class="fld"><label for="${k}-w">Rationale</label><textarea class="inp" id="${k}-w" data-ch="${k}" data-k="why" placeholder="Why this incentive, and why this amount">${esc(f.why || '')}</textarea></div>
      <div class="cpx-nt">${ic('wallet', 14)}<span>Estimated budget <b class="num">${P.inr(budget)}</b> if about 45% of SEs reach the threshold (Provisional). Uses the existing incentive rules in Incentives & Payouts; not paid unless approved.</span></div>`;
  }
  P.C.cpxIncF = (v, el) => { if (P.S.cpxIncF) P.S.cpxIncF[el.dataset.k] = v; };
  P.A.cpxIncSave = (d) => { const c = find(d.id); const f = P.S.cpxIncF; if (!c || !f) return; c.inc = { metric: f.metric, thr: +f.thr || 0, amt: +f.amt || 0, slabs: [[+f.thr || 0, +f.amt || 0]], status: 'Pending', why: f.why };
    c.hist.push({ at: now(), by: D.manager.name, what: 'SE incentive proposed', note: `${f.metric} ≥ ${f.thr} → ₹${f.amt} · waiting for ${SEP} / VP` });
    (D.localInc = D.localInc || []).unshift({ id: 'LI-' + (D.localInc.length + 1), name: c.name + ' incentive', dim: 'Campaign', met: f.metric, goal: 'campaign', goalN: +f.thr, goalTxt: f.thr + ' per SE', rewardTxt: '₹' + P.num(+f.amt) + ' each', dur: c.start + ' – ' + c.end, scope: geoTxt(c), ses: geoSes(c).map((s) => s.id), reward: +f.amt, budget: incBudget(c, calc(c)), status: `Awaiting ${SEP} / VP`, at: now(), campaign: c.id });
    P.S.cpxIncF = null; P.S.modal = null; bump(c); P.log('Proposed SE incentive for ' + c.name); P.toast(`Incentive sent to ${SEP} / VP · not shared with SEs until approved`); };

  /* ================= Create / edit wizard (#/campaigns/new) ================= */
  const STEPS = ['Objective & basics', 'Audience & team', 'Products', 'Targets & dates', 'Offers & incentives', 'Review & submit'];
  const SEC = [['gmv', 'Attributed GMV'], ['orders', 'Orders'], ['buyers', 'Buying customers'], ['partnr', 'Partnr GMV'], ['newc', 'New customers']];
  const SE_DO = {
    partnr: [OBJ.partnr.seDo, 'Offer Partnr in place of the oil brand the shop buys today, and take a small trial order.', 'Open every visit with the Partnr offer; if the shop says no, note which brand they buy.'],
    react: [OBJ.react.seDo, 'Call lapsed customers before you visit; ask what made them stop and note it in the app.', 'Lead with the win-back offer and take a small first order on the visit.'],
    first: [OBJ.first.seDo, 'Walk the owner through their first order in the app on the visit; explain delivery times and cash on delivery.', 'Offer the first-order discount and confirm the delivery slot before you leave.'],
    cross: [OBJ.cross.seDo, 'Check the shelf for the focus category on every visit and add it to the order.', 'Bundle the focus category with their usual order; mention the offer if one is live.'],
    repeat: [OBJ.repeat.seDo, 'Call regulars on the day their reorder is due and confirm the usual order.', 'Remind regulars of their usual order and suggest one add-on.'],
  };
  const CRIT = [['behindPace', 'Behind expected sales pace', (s) => s.p.mtd.tgt && s.p.mtd.gmv / s.p.mtd.tgt < 0.85],
    ['gmvLowPartnr', 'Strong GMV, low Partnr share', (s) => s.p.mtd.tgt && s.p.mtd.gmv / s.p.mtd.tgt >= 1 && s.p.mtd.partnr / Math.max(1, s.p.mtd.gmv) < 0.16],
    ['behindReact', 'Behind on reactivation', (s) => s.p.mtd.react < s.target.react / D.monthDays * D.elapsedDays * 0.7],
    ['emerging', 'In emerging dark stores', (s) => (D.storeById[s.store] || {}).maturity === 'Emerging']];
  const wBlank = () => ({ step: 1, name: '', desc: '', obj: 'react', outcome: OBJ.react.outcome, sec: OBJ.react.sec.slice(), seDo: SE_DO.react[0], seDoI: 0, focus: 'field', beat: true, prio: 'Normal',
    team: { mode: 'all', clusters: [], cities: [], stores: [], ses: [], cohorts: [], crit: 'behindPace' }, members: 'fixed', ref: { pot: [], inact: '', brand: false, life: [] }, skus: [], cats: [], q: '', sq: '',
    start: isoD(new Date(TODAY.getTime() + DAY)), end: isoD(new Date(TODAY.getTime() + 15 * DAY)), target: '', seT: {}, offer: null, incOn: false, inc: { metric: '', thr: '', amt: 500, why: '' }, from: '', src: '' });
  function wInit(R) {
    const key = R.q.id || 'new' + JSON.stringify(Object.assign({}, R.q, { step: null }));
    if (P.S.cpw && P.S.cpw.key === key) { if (R.q.step && P.S.cpw.stepQ !== R.q.step) { P.S.cpw.step = +R.q.step; P.S.cpw.stepQ = R.q.step; } return P.S.cpw; }
    const w = wBlank(); w.key = key; w.stepQ = R.q.step; if (R.q.step) w.step = +R.q.step;
    const c = R.q.id && find(R.q.id);
    if (c) {
      const g = c.geo || {}; Object.assign(w, { forId: c.id, name: c.name, desc: c.objective || '', obj: c.obj, outcome: c.outcome || OBJ[c.obj].outcome, sec: (c.sec || OBJ[c.obj].sec).slice(), seDo: c.seDo || SE_DO[c.obj][0], focus: c.focus || OBJ[c.obj].focus, beat: c.beat !== false, prio: c.prio || 'Normal',
        skus: (c.skus || []).slice(), start: isoD(dOf(c.start)), end: isoD(dOf(c.end)), target: String(calc(c).target), seT: Object.assign({}, c.seT || {}), offer: c.offer || null, incOn: !!c.inc, inc: c.inc ? { metric: c.inc.metric, thr: c.inc.thr, amt: c.inc.amt, why: c.inc.why || '' } : w.inc, ref: Object.assign(w.ref, c.ref || {}), members: c.members || 'fixed' });
      w.team = Object.assign(w.team, g.ses ? { mode: 'ses', ses: geoSes(c).map((s) => s.id) } : (g.stores || []).length ? { mode: 'stores', stores: g.stores.slice() } : (g.cities || []).length ? { mode: 'city', cities: g.cities.slice() } : (g.clusters || []).length && g.clusters.length < P.scopeClusters().length ? { mode: 'cluster', clusters: g.clusters.slice() } : { mode: 'all' });
    } else {
      // context carried in from My Team, Customers & Opportunities, a completed campaign or a recommendation
      const o = OBJ_ALIAS[R.q.obj]; if (o) { w.obj = o; w.outcome = OBJ[o].outcome; w.sec = OBJ[o].sec.slice(); w.seDo = SE_DO[o][0]; w.focus = OBJ[o].focus; }
      const ses = P.list(R.q.ses).filter((id) => D.seById[id]); if (ses.length) { w.team.mode = ses.length === 1 ? 'ses' : 'ses'; w.team.ses = ses; }
      else if (R.q.stores || R.q.store) { w.team.mode = 'stores'; w.team.stores = P.list(R.q.stores || R.q.store).filter((x) => D.storeById[x]); }
      else if (R.q.city) { w.team.mode = 'city'; w.team.cities = P.list(R.q.city).filter((x) => D.cityById[x]); }
      else if (R.q.cluster) { w.team.mode = 'cluster'; w.team.clusters = P.list(R.q.cluster); }
      if (R.q.name) w.name = R.q.name;
      if (R.q.skus) w.skus = P.list(R.q.skus).filter((k) => D.skuById[k]);
      w.from = R.q.from || ''; w.src = R.q.src || '';
      if (!w.name) w.name = `${OBJ[w.obj].s} · ${w.team.mode === 'ses' && w.team.ses.length ? plural(w.team.ses.length, 'SE') : w.team.mode === 'stores' && w.team.stores.length ? w.team.stores.map(short).join(' + ') : 'team'} · ${fmtD(dOf(w.start))}`;
    }
    P.S.cpw = w; return w;
  }
  // the wizard's working campaign: same engine as live campaigns, so counts, split and warnings match what the campaign will show
  function wGeo(w) { const t = w.team; if (t.mode === 'cluster') return { clusters: t.clusters.slice() }; if (t.mode === 'city') return { cities: t.cities.slice() }; if (t.mode === 'stores') return { stores: t.stores.slice() }; if (t.mode === 'ses') return { ses: t.ses.slice() };
    if (t.mode === 'cohort') return { cohorts: t.cohorts.slice(), clusters: P.scopeClusters().map((c) => c.id) }; if (t.mode === 'criteria') { const f = (CRIT.find((x) => x[0] === t.crit) || CRIT[0])[2]; return { ses: D.ses.filter(f).map((s) => s.id) }; } return { clusters: P.scopeClusters().map((c) => c.id) }; }
  function recRate(obj, wd) {
    const pool = D.campaigns.filter((x) => x.obj === obj && ['Active', 'Completed'].includes(x.status)).map(calc).filter((r) => r.targeted && r.T.el > 0);
    const per = pool.length ? P.sum(pool, (r) => (r.c.status === 'Completed' ? r.actual : r.proj) / r.targeted / r.T.total) / pool.length : ({ partnr: 30, react: 0.02, first: 0.025, cross: 25, repeat: 0.07 })[obj];
    return per * wd;
  }
  function wC(w) {
    const a = dOf(w.start), b = dOf(w.end); const wd = a && b && b >= a ? workDays(a, b) : 1;
    const c = { id: 'WIZ', name: w.name || 'Untitled campaign', obj: w.obj, status: 'Draft', start: a ? fmtD(a) : '', end: b ? fmtD(b) : '', geo: wGeo(w), skus: w.skus.slice(), offer: w.offer, prio: w.prio, beat: w.beat, ref: JSON.parse(JSON.stringify(w.ref)), seT: w.seT, rate: recRate(w.obj, wd), inc: w.incOn ? Object.assign({ status: 'Draft' }, w.inc, { slabs: [[+w.inc.thr || 0, +w.inc.amt || 0]] }) : null, hist: [] };
    c.v = 'w' + D.hash(JSON.stringify([c.obj, c.start, c.end, c.geo, c.skus, c.ref, w.target, c.seT]));
    const base = calc(Object.assign({}, c, { seT: null, v: c.v + 'b' })); const rec = base.target;
    const tgt = w.target !== '' && +w.target > 0 ? +w.target : rec; c.target = tgt; c.tgtFixed = true;
    return { c, R: calc(c), rec };
  }
  function ceiling(c, R) { return isMoney(c) ? R.targeted * (R.converted ? R.actual / R.converted : c.rate / Math.max(0.05, bench(c) || 0.3) * 1) * 0.6 : R.targeted * (c.obj === 'repeat' ? 1.5 : 0.6); }
  function validate(c, w) {
    const R = calc(c); const err = [], warn = []; const a = dOf(c.start), b = dOf(c.end);
    if (!String(c.name || '').trim() || c.name === 'Untitled campaign') err.push('Add a campaign name');
    if (!a || !b) err.push('Set start and end dates'); else { if (b < a) err.push('End date is before the start date'); if (w && a <= TODAY) err.push('Start from tomorrow or later: campaign priorities are set before the execution period'); }
    if (!R.ses.length) err.push('Choose at least one SE');
    if (!R.targeted) err.push('No eligible customers for this objective and audience');
    if (OBJ[c.obj].focus === 'product' && !(c.skus || []).length) err.push('Pick the focus products for this objective');
    if (!(R.target > 0)) err.push('Set a target');
    if (c.seT && Object.keys(c.seT).length) { const s = P.sum(R.seRows, 'tgt'); if (isMoney(c) ? Math.abs(s - R.target) > R.target * 0.01 : Math.round(s) !== Math.round(R.target)) err.push(`SE targets add up to ${fmtM(c, s)}, not ${fmtM(c, R.target)}`); }
    const of = c.offer && offerById[c.offer]; if (of && a && dOf(of.to) < a) err.push('The linked offer ends before the campaign starts');
    if (R.targeted && R.target > ceiling(c, R)) warn.push(`Target is above what ${P.num(R.targeted)} eligible customers can realistically deliver (about ${fmtM(c, ceiling(c, R))})`);
    if (of && b && dOf(of.to) < b) warn.push(`The offer ends ${of.to}, before the campaign ends`);
    const lv = R.ses.filter(onLeave); if (lv.length) warn.push(`${plural(lv.length, 'SE')} on leave or week-off today; their targets exclude leave days`);
    const ov = D.campaigns.filter((x) => x.id !== c.id && x.id !== (w && w.forId) && (LIVE(x) || ['Upcoming', 'Pending Approval'].includes(x.status)) && a && b && dOf(x.start) <= b && dOf(x.end) >= a).map((x) => ({ x, n: R.X.filter((y) => calc(x).byM[y.m.id]).length, same: x.obj === c.obj })).filter((o) => o.n);
    ov.forEach((o) => warn.push(`${plural(o.n, 'customer')} also in ${o.x.name}${o.same ? ' (same objective)' : ''}`));
    if (c.inc && !(+c.inc.thr > 0)) err.push('Set the SE incentive threshold');
    if (c.inc && c.inc.status !== 'Approved') warn.push(`The SE incentive needs ${SEP} / VP approval; the campaign can't go live with it until then`);
    return { err, warn, R };
  }
  P.I.cpwT = (v, el) => { if (!P.S.cpw) return false; P.S.cpw[el.dataset.k] = v; return false; };
  P.I.cpwQ = (v, el) => { if (!P.S.cpw) return false; P.S.cpw[el.dataset.k] = v; };
  P.C.cpwPm = (v) => { const w = P.S.cpw; if (w) w.pm = v; }; /* 17 Nov comment: primary metric is a dropdown (defaults to the objective's metric) */
  P.C.cpwC = (v, el) => { const w = P.S.cpw; if (!w) return false; const k = el.dataset.k;
    if (k === 'obj' && OBJ[v] && v !== w.obj) { w.obj = v; w.pm = v; w.outcome = OBJ[v].outcome; w.sec = OBJ[v].sec.slice(); w.seDo = SE_DO[v][0]; w.seDoI = 0; w.focus = OBJ[v].focus; w.offer = null; w.target = ''; w.seT = {}; w.ref = { pot: [], inact: '', brand: false, life: [] }; if (OBJ[v].focus !== 'product') w.skus = []; return; }
    if (k === 'mode') { w.team.mode = v; w.seT = {}; return; } if (k === 'crit') { w.team.crit = v; w.seT = {}; return; }
    if (k === 'inact') { w.ref.inact = v; return; } if (k === 'brand') { w.ref.brand = !!el.checked; return; }
    if (k === 'beat') { w.beat = v === 'yes'; return; } if (k === 'incOn') { w.incOn = !!el.checked; if (w.incOn && !w.inc.metric) w.inc.metric = OBJ[w.obj].m; if (w.incOn && !(+w.inc.thr > 0)) { const x = wC(w); w.inc.thr = String(Math.max(1, isMoney(x.c) ? Math.round(x.R.target / Math.max(1, x.R.ses.length) / 1000) * 1000 : Math.round(x.R.target / Math.max(1, x.R.ses.length)))); } return; }
    if (k === 'target') { w.target = String(v).replace(/[^\d.]/g, ''); w.seT = {}; return; }
    if (k === 'start' || k === 'end') { w[k] = v; w.seT = {}; return; }
    if (k === 'offer') { w.offer = v || null; return; }
    w[k] = v; };
  P.C.cpwArr = (v, el) => { const w = P.S.cpw; if (!w) return false; const path = el.dataset.k.split('.'); const o = path.length > 1 ? w[path[0]] : w; const a = o[path[path.length - 1]]; const val = el.value;
    const i = a.indexOf(val); if (el.checked && i < 0) a.push(val); if (!el.checked && i >= 0) a.splice(i, 1); if (path[0] === 'team' || path[0] === 'ref') w.seT = {}; };
  P.C.cpwSeT = (v, el) => { const w = P.S.cpw; if (!w) return false; const { c, R } = wC(w); if (!Object.keys(w.seT).length) R.seRows.forEach((r) => { w.seT[r.s.id] = r.tgt; }); w.seT[el.dataset.id] = Math.max(0, +String(v).replace(/[^\d.]/g, '') || 0); void c; };
  P.C.cpwInc = (v, el) => { if (P.S.cpw) P.S.cpw.inc[el.dataset.k] = v; };
  P.A.cpwStep = (d) => { const w = P.S.cpw; if (!w) return; if (+d.d > 0 && w.step === 1 && !String(w.name).trim()) { P.toast('Add a campaign name', { err: 1 }); return; } w.step = clamp(w.step + +d.d, 1, 6); try { window.scrollTo(0, 0); } catch (e) { /* headless */ } };
  P.A.cpwGo = (d) => { const w = P.S.cpw; if (w) w.step = clamp(+d.s, 1, 6); };
  P.A.cpwRegen = () => { const w = P.S.cpw; if (!w) return; w.seDoI = (w.seDoI + 1) % SE_DO[w.obj].length; w.seDo = SE_DO[w.obj][w.seDoI]; };
  P.A.cpwRec = () => { const w = P.S.cpw; if (!w) return; w.target = ''; w.seT = {}; };
  P.A.cpwSplit = () => { const w = P.S.cpw; if (w) w.seT = {}; };
  P.A.cpwSave = (d) => {
    const w = P.S.cpw; if (!w) return; const { c: t, R } = wC(w);
    if (d.st !== 'draft') { const v = validate(t, w); if (v.err.length) { w.step = 6; P.toast(v.err[0], { err: 1 }); return; } }
    if (!String(w.name).trim()) { P.toast('Add a campaign name first', { err: 1 }); w.step = 1; return; }
    let c = w.forId && find(w.forId); const isNew = !c;
    if (!c) { c = { id: 'CMP-N' + String(D.campaigns.length + 1).padStart(2, '0'), status: 'Draft', owner: D.manager.name, created: fmtD(TODAY), hist: [{ at: now(), by: D.manager.name, what: 'Created as draft', note: w.from ? `Started from ${w.from === 'campaign' && w.src && find(w.src) ? find(w.src).name : w.from}` : '' }] }; D.campaigns.push(c); }
    const before = c.target;
    Object.assign(c, { name: w.name.trim(), objective: w.desc || OBJ[w.obj].outcome, obj: w.obj, outcome: w.outcome, sec: w.sec.slice(), seDo: w.seDo, focus: w.focus, beat: w.beat, prio: w.prio, start: t.start, end: t.end, geo: t.geo, members: w.members, ref: t.ref, skus: t.skus, offer: w.offer, offerTxt: w.offer ? offerById[w.offer].name : 'None (no customer discount)', target: R.target, tgtFixed: true, seT: Object.keys(w.seT).length ? Object.assign({}, w.seT) : null, rate: t.rate,
      inc: w.incOn ? Object.assign({}, c.inc || {}, { metric: w.inc.metric || OBJ[w.obj].m, thr: +w.inc.thr || 0, amt: +w.inc.amt || 0, slabs: [[+w.inc.thr || 0, +w.inc.amt || 0]], why: w.inc.why, status: c.inc && c.inc.status === 'Approved' ? 'Approved' : 'Draft' }) : null });
    if (!isNew) c.hist.push({ at: now(), by: D.manager.name, what: 'Edited', note: before && before !== R.target ? `Target ${fmtM(c, before)} → ${fmtM(c, R.target)}` : 'Audience, dates or details updated' });
    bump(c); P.S.cpw = null; P.log((isNew ? 'Created ' : 'Updated ') + 'campaign draft ' + c.name);
    if (d.st === 'draft') { P.toast('Draft saved · only you can see it', { link: ['Open', hrefC(c)] }); P.go(hrefC(c)); return; }
    P.A.cpxSubmit({ id: c.id }); P.go(hrefC(c, 'approval'));
  };
  // quick-start chooser (global "New campaign" action and the home page): blank, a recommendation, or an existing draft
  P.modals.campaignNew = (m) => {
    const drafts = D.campaigns.filter((c) => ['Draft', 'Changes requested'].includes(c.status));
    const r6 = react6(); const crit = D.ses.filter(CRIT[1][2]).map((s) => s.id);
    const opt = (href, t, s, icn) => `<a class="cpx-qs" href="${href}" data-act="go" data-href="${href}">${ic(icn, 16)}<span><b>${esc(t)}</b><em>${esc(s)}</em></span>${ic('right', 14)}</a>`;
    return { title: 'New campaign', sub: 'Start blank, from a recommendation, or continue a draft.', body: `<div class="cpx-qsl">${opt('#/campaigns/new', 'Start a blank campaign', 'Products or a goal, the people, the dates and the target; sent to the VP', 'plus')}
      ${opt(`#/campaigns/new?obj=reactivation&ses=${r6.join(',')}&from=recommendation`, `Reactivation for ${plural(r6.length, 'SE')} behind`, 'Recommended: lowest reactivation vs expected this month', 'sparkle')}
      ${crit.length ? opt(`#/campaigns/new?obj=partnr_switch&ses=${crit.join(',')}&from=recommendation`, `Partnr push for ${plural(crit.length, 'SE')}`, 'Recommended: on target for GMV, Partnr share under 16%', 'sparkle') : ''}
      ${drafts.map((c) => opt(`#/campaigns/new?id=${c.id}`, `Continue: ${c.name}`, ST[c.status].l + ' · ' + c.start + ' – ' + c.end, 'edit')).join('')}</div>`, foot: '' };
  };
  function wizard(R0) {
    const w = wInit(R0); const { c, R, rec } = wC(w); const v = validate(c, w); const o = OBJ[w.obj]; const st = w.step;
    const fld = (lab, inner, hint, id) => `<div class="fld">${lab ? (id ? `<label for="${id}">${lab}</label>` : `<span class="lb">${lab}</span>`) : ''}${inner}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
    const radio = (k, val, cur, title, sub, extra) => `<label class="cpw-rc ${String(cur) === String(val) ? 'on' : ''}"><input type="radio" name="cpw-${k}" value="${esc(val)}" data-ch="cpwC" data-k="${k}" ${String(cur) === String(val) ? 'checked' : ''}><span><b>${title}</b>${sub ? `<em>${sub}</em>` : ''}</span>${extra || ''}</label>`;
    const chk = (k, val, on, label, sub) => `<label class="cpw-ck ${on ? 'on' : ''}"><input type="checkbox" value="${esc(val)}" data-ch="cpwArr" data-k="${k}" ${on ? 'checked' : ''}><span>${label}${sub ? `<em>${sub}</em>` : ''}</span></label>`;
    let body = '';
    if (st === 1) {
      // 17 Nov user: one structure for the whole step: titled sections, every choice in the same white option box as Objective
      const blk = (t, sub, inner) => `<section class="cpw-blk"><div class="cpw-bh"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>${inner}</section>`;
      body = blk('Basics', 'Name and a one-line reason, shown on the campaign page', `${fld('Campaign name', `<input class="inp" id="cpw-n" data-in="cpwT" data-k="name" value="${esc(w.name)}" placeholder="e.g. Sonipat first orders">`, '', 'cpw-n')}
          ${fld('Description', `<textarea class="inp" id="cpw-d" data-in="cpwT" data-k="desc" rows="2" placeholder="One line on why this campaign, shown on the campaign page">${esc(w.desc)}</textarea>`, '', 'cpw-d')}`)
        + blk('Objective & metrics', '', `${fld('Objective', `<div class="cpw-grid">${Object.values(OBJ).map((x) => radio('obj', x.k, w.obj, `${ic(x.icon, 15)}${esc(x.l)}`, `Primary metric: ${esc(x.m)}`)).join('')}</div>`)}
          <div class="two">${fld('Intended outcome', `<textarea class="inp cpw-ta" id="cpw-o" data-in="cpwT" data-k="outcome" rows="3">${esc(w.outcome)}</textarea>`, '', 'cpw-o')}${fld('Primary metric', `<select class="inp sel" id="cpw-pm" data-ch="cpwPm">${Object.values(OBJ).map((x) => `<option value="${x.k}" ${(w.pm || w.obj) === x.k ? 'selected' : ''}>${esc(x.m)} · ${esc(x.mL)}</option>`).join('')}</select>`, '', 'cpw-pm')}</div>
          ${fld('Secondary metrics', `<div class="cpw-grid three">${SEC.map(([k, l]) => chk('sec', k, w.sec.includes(k), l)).join('')}</div>`)}`)
        + blk('SE guidance', 'Shown to SEs in the app with the campaign', `${fld('Instruction to SEs', `<textarea class="inp cpw-ai" id="cpw-s" data-in="cpwT" data-k="seDo" rows="2">${esc(w.seDo)}</textarea><div class="cpw-row">${xsBtn('Suggest another', 'data-act="cpwRegen"', 'refresh')}</div>`, '', 'cpw-s')}`)
        + blk('Field settings', 'How the campaign shows up in SEs’ day', `${fld('Focus', `<div class="cpw-grid three">${[['field', 'Field priorities', 'Which customers SEs see first'], ['product', 'Product push', 'Products to pitch, picked in step 3'], ['both', 'Both', 'Customers and products together']].map(([k, l, d]) => radio('focus', k, w.focus, l, d)).join('')}</div>`)}
          ${fld('Influence AI beat plans', `<div class="cpw-grid three">${radio('beat', 'yes', w.beat ? 'yes' : 'no', 'Yes', 'Plan engine prioritises this audience')}${radio('beat', 'no', w.beat ? 'yes' : 'no', 'No', 'SEs see it; plans unchanged')}</div>`)}
          ${fld('Priority', `<div class="cpw-grid three">${radio('prio', 'Normal', w.prio, 'Normal', 'Runs alongside live campaigns')}${radio('prio', 'High', w.prio, 'High', 'Leads competing campaigns')}</div>`, w.prio === 'High' ? 'Across more than one cluster it also needs the VP.' : '')}`);
    }
    if (st === 2) {
      const t = w.team; const allSes = D.ses.slice().sort(P.by('name')); const qq = (w.sq || '').toLowerCase();
      const pick = { cluster: P.scopeClusters().map((x) => chk('team.clusters', x.id, t.clusters.includes(x.id), esc(x.full), plural(D.ses.filter((s) => s.cluster === x.id).length, 'SE'))).join(''),
        city: D.cities.map((x) => chk('team.cities', x.id, t.cities.includes(x.id), esc(x.name), plural(D.ses.filter((s) => s.city === x.id).length, 'SE'))).join(''),
        stores: D.stores.filter((x) => x.seCount).map((x) => chk('team.stores', x.id, t.stores.includes(x.id), esc(x.short), `${esc(D.cityById[x.city].name)} · ${plural(x.seCount, 'SE')}${x.maturity === 'Emerging' ? ' · emerging' : ''}`)).join(''),
        ses: `<label class="tsearch cpw-sr">${P.ic('search')}<input id="cpw-sq" data-in="cpwQ" data-k="sq" value="${esc(w.sq)}" placeholder="Search your SEs"></label><div class="cpw-ses">${allSes.filter((s) => !qq || (s.name + ' ' + s.store).toLowerCase().includes(qq)).map((s) => chk('team.ses', s.id, t.ses.includes(s.id), esc(s.name), `${esc(short(s.store))}${onLeave(s) ? ' · on leave today' : ''}`)).join('')}</div>`,
        cohort: Object.keys(D.cohorts).map((k) => chk('team.cohorts', k, t.cohorts.includes(k), esc(k), plural(D.ses.filter((s) => s.cohort === k).length, 'SE'))).join(''),
        criteria: CRIT.map(([k, l, f]) => radio('crit', k, t.crit, esc(l), plural(D.ses.filter(f).length, 'SE'))).join('') }[t.mode] || '';
      const lives = { react: ['inactive', 'atrisk', 'reactivated'], first: ['firstpending', 'neverordered', 'new'], partnr: ['active', 'atrisk', 'reactivated', 'new'], cross: ['active', 'reactivated', 'new'], repeat: ['active', 'reactivated'] }[w.obj];
      body = `${fld('Which SEs', `<div class="cpw-modes">${[['all', 'Entire team', plural(D.ses.length, 'SE')], ['cluster', 'A cluster', ''], ['city', 'A city', ''], ['stores', 'Dark stores', ''], ['ses', 'Selected SEs', t.ses.length ? `${t.ses.length} chosen` : ''], ['cohort', 'An SE cohort', ''], ['criteria', 'SEs matching criteria', '']].map(([k, l, s]) => radio('mode', k, t.mode, l, s)).join('')}</div>`)}
        ${pick ? `<div class="cpw-pick ${t.mode === 'ses' ? 'ses' : ''}">${pick}</div>` : ''}
        ${fld('Group membership', `<div class="cpw-seg">${radio('members', 'fixed', w.members, 'Fixed at launch', 'SEs in the group on the start date')}${radio('members', 'dynamic', w.members, 'Dynamic', 'SEs joining or leaving the group update daily · Provisional')}</div>`, `Only your ${plural(D.ses.length, 'SE')} can be chosen; SEs outside your scope can't be added. SE transfers stay with Sales ops.`)}
        <div class="cpw-sec"><div class="cpx-lbl">Customer audience</div><div class="cpx-ro">${esc(o.rule)} · assigned to the chosen SEs. Unassigned customers stay with Sales ops.</div>
        ${fld('Lifecycle', `<div class="cpw-chips">${lives.map((l) => chk('ref.life', l, w.ref.life.includes(l), esc(D.lifeLabels[l]))).join('')}</div>`, 'Leave all unticked to include every eligible lifecycle.')}
        ${fld('Customer potential', `<div class="cpw-chips">${['High', 'Medium', 'Low'].map((p) => chk('ref.pot', p, w.ref.pot.includes(p), p)).join('')}</div>`)}
        ${w.obj === 'react' ? fld('No order for at least', `<select class="inp" id="cpw-in" data-ch="cpwC" data-k="inact"><option value="">Any lapsed customer</option>${[30, 60, 90].map((dd) => `<option value="${dd}" ${String(w.ref.inact) === String(dd) ? 'selected' : ''}>${dd} days</option>`).join('')}</select>`, '', 'cpw-in') : ''}
        ${w.obj === 'partnr' ? `<label class="cpw-ck ${w.ref.brand ? 'on' : ''}"><input type="checkbox" data-ch="cpwC" data-k="brand" ${w.ref.brand ? 'checked' : ''}><span>Only shops buying a competing oil brand</span></label>` : ''}</div>`;
    }
    if (st === 3) {
      const opt = OBJ[w.obj].focus !== 'product';
      const audIds = new Set(R.X.map((x) => x.m.id)); const buys = {}; D.orders.forEach((od) => { if (!audIds.has(od.mech) || od.kam) return; od.lines.forEach((l) => { (buys[l.sku] = buys[l.sku] || new Set()).add(od.mech); }); });
      const inOffer = new Set(OFFERS.filter((x) => dOf(x.to) >= TODAY).flatMap((x) => x.skus));
      const qq = (w.q || '').toLowerCase();
      const skus = D.skus.filter((k) => (!w.cats.length || w.cats.includes(k.cat)) && (!qq || (k.name + ' ' + k.brand).toLowerCase().includes(qq))).map((k) => ({ k, rel: buys[k.id] ? buys[k.id].size / Math.max(1, audIds.size) : 0 }));
      const gap = skus.slice().sort((a, b) => (b.k.partnr - a.k.partnr) || (b.rel - a.rel)); const aiPick = new Set(skus.filter((x) => x.k.partnr || w.obj === 'cross').sort((a, b) => b.rel - a.rel).slice(0, 4).map((x) => x.k.id));
      body = `${opt ? `<div class="cpx-nt">${ic('info', 14)}<span>Optional for ${esc(o.s.toLowerCase())}: leave empty to keep the campaign about customers, not products.</span></div>` : ''}
        ${fld('Categories', `<div class="cpw-chips">${D.categories.map((x) => chk('cats', x.id, w.cats.includes(x.id), esc(x.name))).join('')}</div>`)}
        <label class="tsearch cpw-sr">${P.ic('search')}<input id="cpw-q" data-in="cpwQ" data-k="q" value="${esc(w.q)}" placeholder="Search products or brands"></label>
        <div class="cpw-skus">${gap.slice(0, 30).map(({ k, rel }) => `<label class="cpw-sku ${w.skus.includes(k.id) ? 'on' : ''}"><input type="checkbox" value="${k.id}" data-ch="cpwArr" data-k="skus" ${w.skus.includes(k.id) ? 'checked' : ''}><span class="cpw-skn"><b>${esc(k.name.replace(/ — /g, ' · '))}</b><em>${esc(k.brand)} · ₹${P.num(k.price)} · bought by ${P.pct(rel)} of these customers</em></span><span class="cpw-tags">${k.partnr ? '<span class="c5-pill blue">Partnr</span>' : ''}${aiPick.has(k.id) ? `<span class="cpw-sug">${ic('sparkle', 11)}AI pick</span>` : ''}${inOffer.has(k.id) ? '<span class="c5-pill green">In an offer</span>' : ''}</span></label>`).join('')}</div>
        <div class="cpx-foot muted small">${plural(w.skus.length, 'product')} selected. Catalogue, prices and promotions come from the central system; this list doesn't change them. AI picks = Partnr or focus-category products these customers buy least relative to their peers.</div>`;
    }
    if (st === 4) {
      const ceil = ceiling(c, R); const tot = P.sum(R.seRows, 'tgt'); const custom = Object.keys(w.seT).length > 0;
      const visitsDay = R.ses.length ? R.targeted * 0.8 / Math.max(1, R.T.total) / R.ses.length : 0;
      body = `<div class="two">${fld('Start', `<input type="date" class="inp" id="cpw-st" data-ch="cpwC" data-k="start" value="${esc(w.start)}" min="${isoD(new Date(TODAY.getTime() + DAY))}">`, 'From tomorrow: priorities are planned before the execution period, never mid-day.', 'cpw-st')}${fld('End', `<input type="date" class="inp" id="cpw-en" data-ch="cpwC" data-k="end" value="${esc(w.end)}">`, `${plural(R.T.total, 'working day')} (Sundays excluded)`, 'cpw-en')}</div>
        <div class="two">${fld(`Target · ${esc(o.m)}`, `<input class="inp" id="cpw-tg" inputmode="numeric" data-ch="cpwC" data-k="target" value="${esc(w.target === '' ? String(Math.round(rec)) : w.target)}"><div class="cpw-row"><span class="muted small">Recommended <b class="num">${fmtM(c, rec)}</b> from ${P.num(R.targeted)} eligible customers and similar campaigns</span>${w.target !== '' && +w.target !== rec ? xsBtn('Use recommended', 'data-act="cpwRec"') : ''}</div>`, '', 'cpw-tg')}
          ${R.target > ceil ? '<div class="neg small">Target is above the available opportunity.</div>' : ''}</div>
        ${w.sec.length ? fld('Secondary targets (optional)', `<div class="cpw-sect">${w.sec.map((k) => `<label><span>${esc((SEC.find((x) => x[0] === k) || [0, k])[1])}</span><input class="inp" inputmode="numeric" data-in="cpwT" data-k="sec_${k}" value="${esc(w['sec_' + k] || '')}" placeholder="—"></label>`).join('')}</div>`) : ''}
        <div class="cpw-sec"><div class="cpw-row"><div class="cpx-lbl">Target split by SE · ${custom ? 'adjusted' : 'recommended'}</div><span class="sp"></span><span class="muted small">Sum <b class="num ${Math.abs(tot - R.target) > (isMoney(c) ? R.target * 0.01 : 0.5) ? 'neg' : ''}">${fmtM(c, tot)}</b> of ${fmtM(c, R.target)}</span>${custom ? xsBtn('Reset to recommended', 'data-act="cpwSplit"') : ''}</div>
          <div class="tscroll cpx-ts cpw-split"><table class="t cpx-t"><thead><tr><th>SE</th><th class="num" title="Eligible customers assigned to the SE">Eligible</th><th class="num" title="Recent conversion skill">Skill</th><th>Availability</th><th class="num">Recommended</th><th class="num">Target</th></tr></thead><tbody>${R.seRows.slice().sort((a, b) => b.rec - a.rec).map((r) => `<tr><td>${esc(r.s.name)}<div class="cpx-sub">${esc(short(r.s.store))}</div></td><td class="num">${P.num(r.elig)}</td><td class="num">${P.num(r.s.skill, 2)}</td><td>${onLeave(r.s) ? '<span class="c5-pill yellow">On leave today</span>' : '<span class="muted small">All working days</span>'}</td><td class="num">${fmtMk(c, r.rec)}</td><td class="num"><input class="inp cpw-tin" inputmode="numeric" aria-label="Target for ${esc(r.s.name)}" data-ch="cpwSeT" data-id="${r.s.id}" value="${esc(String(Math.round(r.tgt)))}"></td></tr>`).join('')}</tbody></table></div>
          <div class="cpx-foot muted small">Recommended split = eligible customers × recent skill × working days available (leave from Darwinbox). Adjust any SE; the total must still match.</div></div>
        <div class="cpw-sec"><div class="cpx-lbl">Beat Plan effect</div><div class="cpx-ro">${w.beat ? `The engine will prioritise the ${P.num(R.targeted)} eligible customers (${esc(o.rule.toLowerCase())}) for ${plural(R.ses.length, 'SE')}${w.prio === 'High' ? ' at high priority' : ''}, within routing, daily capacity and visit frequency: about <b class="num">${P.num(visitsDay, 1)}</b> campaign visits per SE per working day. It starts in the plans from ${esc(c.start)}. This is not a visit editor: the AI builds and updates the plans.` : 'Beat plans stay as they are; SEs see the campaign in the app only.'}</div></div>`;
    }
    if (st === 5) {
      const offs = OFFERS.filter((x) => x.obj.includes(w.obj) && dOf(x.to) >= TODAY);
      body = `${fld('Customer offer (view only)', `<div class="cpw-grid one">${radio('offer', '', w.offer || '', 'No offer', 'SEs pitch on product and service')}${offs.map((x) => radio('offer', x.id, w.offer || '', esc(x.name), `${esc(x.from)} to ${esc(x.to)} · ${esc(x.geo)} · ${esc(x.elig)}${x.skus.length ? ' · ' + x.skus.length + ' products' : ''}`, dOf(x.to) < dOf(w.end) ? `<span class="c5-pill yellow">Ends before campaign</span>` : '')).join('')}</div>`, 'Offers are created by the pricing team. You can link one; you can’t create or change discounts, coupons, prices or eligibility.')}
        <div class="cpw-sec"><label class="cpw-ck ${w.incOn ? 'on' : ''}"><input type="checkbox" data-ch="cpwC" data-k="incOn" ${w.incOn ? 'checked' : ''}><span>Propose an SE incentive<em>You design it; ${SEP} / VP approve it. It stays inactive and unannounced until approved. The campaign can run without one.</em></span></label>
        ${w.incOn ? `<div class="form">${incFields(w.inc.metric ? w.inc : Object.assign(w.inc, { metric: o.m }), c, R, 'cpwInc')}</div>` : ''}</div>`;
    }
    if (st === 6) {
      const rt = route(c); const reachE = Math.round(R.targeted * 0.75);
      const sec = (n, t, rows) => `<div class="cpw-rv"><div class="cpw-rvh"><b>${t}</b><button type="button" class="cc-va" data-act="cpwGo" data-s="${n}">Edit</button></div><div class="cpx-kv">${rows.map(([l, val]) => `<span><span>${l}</span><b>${val}</b></span>`).join('')}</div></div>`;
      body = `${v.err.length ? `<div class="cpx-nt err">${ic('alert', 14)}<span><b>Fix before submitting:</b> ${v.err.map(esc).join(' · ')}</span></div>` : `<div class="cpx-nt ok">${ic('check', 14)}<span>Ready to ${rt.direct ? 'schedule' : 'submit'}.</span></div>`}
        ${v.warn.length ? `<div class="cpx-nt warn">${ic('info', 14)}<span><b>Check before submitting</b><ul class="cpw-wl">${v.warn.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></span></div>` : ''}
        ${sec(1, 'Objective', [['Name', esc(w.name)], ['Objective', esc(o.l)], ['Expected result', esc(w.outcome)], ['Primary metric', esc(o.m)], ['Secondary', w.sec.map((k) => esc((SEC.find((x) => x[0] === k) || [0, k])[1])).join(', ') || '—'], ['SEs are asked to', esc(w.seDo)]])}
        ${sec(2, 'Audience', [['SEs', `${w.team.mode === 'ses' ? esc(geoTxt(c)) : `${plural(R.ses.length, 'SE')} · ${esc(geoTxt(c))}`} · ${w.members === 'dynamic' ? 'dynamic' : 'fixed at launch'}`], ['Eligible customers', `${P.num(R.targeted)}${R.excluded.length ? ` · ${P.num(R.excluded.length)} excluded` : ''}`], ['Estimated reach', `${P.num(reachE)} customers at the usual 75% reach`]])}
        ${sec(3, 'Products', [['Focus products', w.skus.length ? w.skus.map((k) => esc((D.skuById[k] || {}).name || k)).join(', ') : 'None']])}
        ${sec(4, 'Targets & dates', [['Dates', `${esc(c.start)} to ${esc(c.end)} · ${plural(R.T.total, 'working day')}`], ['Target', `${fmtM(c, R.target)} ${esc(mUnit(c))}`], ['Allocation', Object.keys(w.seT).length ? 'Adjusted by you' : 'Recommended split'], ['Beat plans', w.beat ? `Influenced · ${esc(w.prio)} priority` : 'Not influenced']])}
        ${sec(5, 'Offers & incentives', [['Customer offer', w.offer ? esc(offerById[w.offer].name) : 'None'], ['SE incentive', w.incOn ? `${esc(w.inc.metric || o.m)} ≥ ${esc(w.inc.thr || '—')} → ₹${esc(w.inc.amt)} · proposed` : 'None']])}
        <div class="cpw-rv"><div class="cpw-rvh"><b>Approval</b></div><div class="cpx-chain">${[['You (CM)', 'Submit']].concat(rt.steps.map((x) => [x[1], x[2]])).map(([l, ww], i) => `<div class="cpx-step ${i === 0 ? 'done' : ''}"><span class="cpx-sn">${i + 1}</span><div><b>${esc(l)}</b><span>${esc(ww)}</span></div></div>`).join('')}</div>
          <div class="cpx-ro">${rt.direct ? 'Within your controls: scheduling it makes it live from the start date; plans pick it up at the next 06:30 update.' : `Submitting is not publishing. ${esc(NH().name)} reviews it first; SEs see nothing until it is approved and scheduled. You'll see the decision and comments in Approval & history.`}${w.incOn ? ` The incentive is never shown to SEs as confirmed until ${SEP} / VP approve it.` : ''} Provisional rules.</div></div>`;
    }
    // live summary (right rail)
    const lv = R.ses.filter(onLeave).length; const ov = v.warn.filter((x) => / also in /.test(x));
    const summary = `<aside class="cc5 cpw-sum"><div class="cpx-lbl">Live summary</div>
      <div class="cpw-sn"><b class="num">${P.num(R.ses.length)}</b><span>eligible SEs${lv ? ` · ${lv} on leave today` : ''}</span></div>
      <div class="cpw-sn"><b class="num">${P.num(R.targeted)}</b><span>eligible customers${R.excluded.length ? ` · ${P.num(R.excluded.length)} excluded` : ''}</span></div>
      <div class="cpw-sn"><b class="num">${fmtM(c, R.target)}</b><span>${esc(mUnit(c))} target</span></div>
      ${ov.length ? `<div class="cpx-nt warn" title="${esc(ov.join(' · '))}">${ic('alert', 13)}<span>${P.num(P.sum(ov, (x) => +String(x).split(' ')[0].replace(/,/g, '') || 0))} customer overlaps with ${plural(ov.length, 'campaign')}${ov.some((x) => /same objective/.test(x)) ? ', one with the same objective' : ''}</span></div>` : '<div class="cpx-nt ok">' + ic('check', 13) + '<span>No overlap with live campaigns</span></div>'}
      ${R.targeted && R.target > ceiling(c, R) ? `<div class="cpx-nt warn">${ic('alert', 13)}<span>Target above the available opportunity</span></div>` : ''}
      ${w.from ? `<div class="cpx-nt">${ic('link', 13)}<span>Started from ${esc(w.from === 'campaign' && w.src && find(w.src) ? find(w.src).name : w.from === 'team' ? 'My Team' : w.from === 'customers' ? 'Customers & Opportunities' : w.from)}${w.team.mode === 'ses' && w.team.ses.length ? ` with ${plural(w.team.ses.length, 'SE')}` : ''}</span></div>` : ''}</aside>`;
    const rail = `<nav class="cpw-rail" aria-label="Steps">${STEPS.map((l, i) => `<button type="button" class="cpw-st ${i + 1 === st ? 'on' : i + 1 < st ? 'done' : ''}" data-act="cpwGo" data-s="${i + 1}"><span class="cpx-sn">${i + 1 < st ? ic('check', 12) : i + 1}</span>${esc(l)}</button>`).join('')}</nav>`;
    const foot = `<div class="cpw-foot">${st > 1 ? `<button type="button" class="btn" data-act="cpwStep" data-d="-1">${ic('left', 14)}Back</button>` : ''}<span class="sp"></span><button type="button" class="btn" data-act="cpwSave" data-st="draft">Save draft</button>${st < 6 ? `<button type="button" class="btn primary" data-act="cpwStep" data-d="1">Next${ic('right', 14)}</button>` : `<button type="button" class="btn primary" data-act="cpwSave" data-st="submit" ${v.err.length ? `disabled title="${esc(v.err[0])}"` : ''}>${ic('send', 14)}${route(c).direct ? 'Schedule campaign' : 'Submit for approval'}</button>`}</div>`;
    return `<div class="cpw cpw-cols">${rail}<section class="cc5 cpw-main"><div class="cpw-h"><h2>${esc(STEPS[st - 1])}</h2></div><div class="form cpw-form">${body}</div>${foot}</section></div>`; void summary; /* 17 Nov comment: Live summary panel removed */
  }


  /* ======================================================================================================
     18 Nov 2026 rebuild (user's definition, campaigns-kpi-logic-18nov.md)
     · Global campaigns: set by the VP. The CM can't change them; they follow them and push their SEs.
     · Local campaigns: the CM drafts one for specific SEs, a cohort, a city or dark stores and REQUESTS it; it runs only once approved.
     Every number is measured on facts the campaign has: scope (SEs, dark stores) × dates × what it promotes. No unsettled attribution.
       Result      product campaign: sales of the promoted products only (line value) by in-scope customers inside the dates.
                   goal campaign: in-scope customers on the target list who did the goal (₹1,200+ first order / back after 60+ days / ordered again).
       Target      product: the same SEs' daily sales of these products in the 14 days before the start × campaign working days × (1 + uplift).
                   goal: a share of the customers on the target list. Both set by whoever set the campaign (management, or the CM's request).
       Should be at by today = target × working days used ÷ working days.  Vs before = daily result now ÷ daily result in the 14 days before − 1.
     Each block names the question it answers (Q) and the action it leads to (A).
     ====================================================================================================== */
  const WD3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const ASOF3 = () => `${WD3[D.now.getDay()]} ${fmtD(D.now)}, ${String(D.now.getHours()).padStart(2, '0')}:${String(D.now.getMinutes()).padStart(2, '0')}`;
  const GOAL3 = { partnr: 'Partnr GMV', cross: 'Sales of promoted products', first: 'New customers', react: 'Reactivated customers', repeat: 'Unique ordering customers' };
  const GOALDEF3 = { first: 'first ₹1,200+ order from onboarded customers who never ordered', react: '₹1,200+ order from customers with no order in 60+ days', repeat: '₹1,200+ order from regular buyers (2+ orders in 90 days)' };
  const PROD3 = (c) => ['partnr', 'cross'].includes(c.obj);
  const KIND3 = (c) => (c.kind || (c.owner === D.manager.name ? 'local' : 'global'));
  const SETBY3 = (c) => (KIND3(c) === 'local' ? 'you' : c.setBy || `${NH().name} (VP)`);
  const typeTxt3 = (c) => (KIND3(c) === 'local' ? 'Local · requested by you' : `Global · set by ${SETBY3(c).split(' (')[0]}`);
  const pill3 = (l, tone) => `<span class="cq3-pill ${tone || ''}">${esc(l)}</span>`;
  const ST3 = { on: ['On pace', ''], behind: ['Behind', 'neg'], early: ['Too early', 'mute'], hit: ['Target met', ''], missed: ['Missed target', 'neg'], na: ['Not live', 'mute'] };
  const st3 = (k) => pill3(ST3[k][0], ST3[k][1]);
  const pc3 = (p) => (p == null ? '<span class="muted">—</span>' : `<b class="num ${p < 0.85 ? 'neg' : ''}">${P.pct(p)}</b>`);
  const lift3 = (l) => (l == null ? '<span class="muted">—</span>' : `<b class="num ${l < 0 ? 'neg' : ''}">${l >= 0 ? '+' : '−'}${P.pct(Math.abs(l))}</b>`);
  const tip3 = (t) => `<span class="cq3-tip" tabindex="0" title="${esc(t)}" aria-label="${esc(t)}">${ic('info', 13)}</span>`;
  const head3 = (t, right, q) => `<div class="c5-h cpx-h"><div class="c5-ht"><h3>${t}</h3>${q ? tip3(q) : ''}</div>${right ? `<div class="c5-r">${right}</div>` : ''}</div>`;
  const skuSet3 = (c) => { const s = new Set(c.skus || []); if (!s.size && c.obj === 'partnr') D.skus.filter((k) => k.partnr).forEach((k) => s.add(k.id)); return s; };
  const promotes3 = (c) => { if (!PROD3(c)) return GOAL3[c.obj]; const ks = [...skuSet3(c)].map((k) => D.skuById[k]).filter(Boolean); if (!(c.skus || []).length) return 'All Partnr products'; return ks.length ? `${ks[0].name.split(' — ')[0]}${ks.length > 1 ? ` + ${ks.length - 1} more` : ''}` : GOAL3[c.obj]; };
  const okOrder3 = (o) => !o.kam && !['Cancelled', 'Returned', 'Returning', 'Not delivered'].includes(o.status);
  const BASE_DAYS = 14;
  // per SE: sales of the promoted products, and all their sales, in a window of days-ago
  function prodSales3(c, ids, lo, hi) {
    const ks = skuSet3(c); const by = {}; const tot = {};
    D.orders.forEach((o) => { if (!okOrder3(o) || o.daysAgo < lo || o.daysAgo > hi || !ids.has(o.se)) return; let v = 0, t = 0; o.lines.forEach((l) => { const x = l.qty * l.price; t += x; if (ks.has(l.sku)) v += x; }); by[o.se] = (by[o.se] || 0) + v; tot[o.se] = (tot[o.se] || 0) + t; });
    return { by, tot };
  }
  // measures for one campaign within the current filters (filters change the scope, so every target and denominator follows)
  function m3(c, seOK) {
    const R = view(calc(c), seOK); const T = R.T; const P3 = PROD3(c);
    const ids = new Set(R.ses.map((s) => s.id)); const a = agoOf(T.a); const done = c.status === 'Completed' || T.ended;
    const lo = done ? agoOf(T.b) : 0; const live = ['Active', 'Paused', 'Completed'].includes(c.status) && T.started;
    const bDays = workDays(new Date(T.a.getTime() - BASE_DAYS * DAY), new Date(T.a.getTime() - DAY));
    // product campaigns: "before" = the promoted products' share of these SEs' sales in the 14 days before the start
    const B0 = P3 ? prodSales3(c, ids, a + 1, a + BASE_DAYS) : { by: {}, tot: {} };
    const NOW = P3 ? (live ? prodSales3(c, ids, lo, a) : prodSales3(c, ids, 0, BASE_DAYS - 1)) : { by: {}, tot: {} }; // not started yet: their recent sales
    const nowDays = live ? Math.max(0.5, T.el) : workDays(new Date(TODAY.getTime() - (BASE_DAYS - 1) * DAY), TODAY);
    const base = B0.by;
    let res = {};
    if (P3) res = live ? NOW.by : {};
    else { const by = {}; R.ords.forEach((x) => { const m = R.byM[x.o.mech]; if (!m) return; (by[m.se] = by[m.se] || new Set()).add(x.o.mech); }); Object.keys(by).forEach((k) => { res[k] = by[k].size; }); }
    const u = c.u3 != null ? c.u3 : 0.15; const tr = c.tr3 != null ? c.tr3 : 0.3;
    const listBy = P.groupBy(R.X, (x) => x.se);
    const rows = R.ses.map((s) => { const L = listBy[s.id] || []; const list = L.length; const b = base[s.id] || 0; const bRate = bDays ? b / bDays : 0;
      const share = B0.tot[s.id] ? b / B0.tot[s.id] : 0; const totRate = (NOW.tot[s.id] || 0) / nowDays; const without = share * (live ? NOW.tot[s.id] || 0 : 0);
      const tgt = P3 ? Math.round(share * totRate * T.total * (1 + u) / 100) * 100 : Math.round(list * tr);
      const r = res[s.id] || 0; const sb = tgt * T.share; const pace = sb > 0 && sb >= (P3 ? 300 : 0.5) ? r / sb : null;
      return { id: s.id, s, list, b, bRate, share, without, tgt, res: r, sb, pace, visited: L.filter((x) => x.contact).length, reach: list ? L.filter((x) => x.contact).length / list : 0, rate: T.el > 0 ? r / T.el : 0 }; });
    const target = P.sum(rows, 'tgt'); const result = P.sum(rows, 'res'); const sb = target * T.share;
    const pace = sb > 0 && sb >= (P3 ? 1000 : 1) ? result / sb : null; const ach = target ? result / target : 0;
    const status = !live ? 'na' : done ? (result >= target ? 'hit' : 'missed') : T.el < 2 ? 'early' : pace != null && pace >= 0.9 ? 'on' : 'behind';
    const tmr = new Date(TODAY.getTime() + DAY); const daysLeft = done ? 0 : T.started ? (tmr <= T.b ? workDays(tmr, T.b) : 0) : T.total;
    const rate = T.el > 0 ? result / T.el : 0; const forecast = done ? result : result + rate * daysLeft;
    const bTot = P.sum(rows, 'b'); const bAll = P.sum(Object.values(B0.tot), (x) => x); const bShare = bAll ? bTot / bAll : 0; const nowShare = P3 && live ? result / Math.max(1, P.sum(Object.values(NOW.tot), (x) => x)) : null;
    const without = P.sum(rows, 'without'); const lift = P3 && live && without > 0 && T.el > 0 ? result / without - 1 : null;
    rows.forEach((r) => { r.st = status === 'early' || status === 'na' || !r.tgt ? 'na' : (r.pace != null && r.pace >= 0.9) || r.res >= r.tgt ? 'on' : 'behind';
      r.gap = r.st === 'behind' ? (r.reach < Math.max(0.05, R.reach * 0.7) ? 'Execution' : 'Conversion') : null; });
    return { c, R, T, rows, target, result, sb, pace, ach, status, forecast, lift, bTot, bDays, bShare, nowShare, without, u, tr, P3, reach: R.reach, listN: R.targeted, visited: R.contacted, daysLeft, done, live, rate };
  }
  const fmt3 = (M, v) => (M.P3 ? P.inr(v, { k: 1 }) : P.num(Math.round(v)));
  const unit3 = (M) => (M.P3 ? '' : ' ' + GOAL3[M.c.obj].toLowerCase());
  const targetWhy3 = (M) => (M.P3 ? `before the start these products were ${P.pct(M.bShare, 1)} of these SEs' sales; target = that share of their sales over the ${plural(M.T.total, 'working day')}, raised ${P.pct(M.u)}`
    : `${P.pct(M.tr)} of the ${P.num(M.listN)} customers on the target list (${GOALDEF3[M.c.obj] || ''})`);
  const resultWhy3 = (M) => (M.P3 ? `sales of ${esc(promotes3(M.c).toLowerCase() === 'all partnr products' ? 'Partnr products' : 'the promoted products')} only (product lines, not whole orders) by these SEs' customers, ${esc(M.c.start)} to ${M.done ? esc(M.c.end) : 'today'}; cancelled or returned orders excluded`
    : `customers on the target list who placed a ${GOALDEF3[M.c.obj] || 'qualifying order'}, inside the dates`);
  const FOCUS3 = { react: 'Reactivation', first: 'New customers', partnr: 'Partnr brand', repeat: 'Regular cycle', cross: 'Regular cycle' };
  const focus3 = (st, obj) => `<button type="button" class="btn xs" data-act="modal" data-n="cq3Focus" data-st="${esc(st || '')}" data-obj="${esc(obj || '')}">${ic('route', 13)}Focus day</button>`;
  P.modals.cq3Focus = (m) => { const f = P.modals.bxFocus ? P.modals.bxFocus(m) : { title: 'Set a focus day', body: P.empty('Focus days are set in Beat Plans', '', 'route') }; let body = f.body || '';
    const sn = m.st ? P.storeName(m.st) : ''; if (sn) body = body.replace(`<option>${esc(sn)}</option>`, `<option selected>${esc(sn)}</option>`);
    const ld = FOCUS3[m.obj]; if (ld) body = body.replace(`<option value="${ld}">`, `<option value="${ld}" selected>`);
    return Object.assign({}, f, { body }); };
  const msg3 = (c, gap) => (gap === 'Execution' ? `${c.name}: you've visited few of your campaign customers. They're first in your plan this week; please cover them.` : `${c.name}: you're visiting campaign customers but few are ordering. ${PROD3(c) ? 'Pitch the promoted products' : 'Lead with the offer'} and ask for the order on every visit.`);

  /* ======================================================================================================
     OVERVIEW (#/campaigns)
     ====================================================================================================== */
  const TABS3 = [['live', 'Live'], ['scheduled', 'Scheduled'], ['requested', 'Requested'], ['completed', 'Completed']];
  const inTab3 = (c, k) => (k === 'live' ? LIVE(c) : k === 'scheduled' ? c.status === 'Upcoming' : k === 'requested' ? ['Draft', 'Pending Approval', 'Changes requested'].includes(c.status) : ['Completed', 'Cancelled', 'Rejected'].includes(c.status));
  const LEG3 = { active: 'live', upcoming: 'scheduled', draft: 'requested', pending: 'requested', completed: 'completed' };
  function overview3(R) {
    const q = qf(R); const seOK = seOKf(q); const tab = TABS3.some((t) => t[0] === R.q.tab) ? R.q.tab : LEG3[R.q.tab] || 'live';
    const scoped = D.campaigns.filter((c) => inView(c, Object.assign({}, q, { st: '' })));
    const LM = scoped.filter(LIVE).map((c) => m3(c, seOK)).filter((M) => M.live);
    const judged = LM.filter((M) => ['on', 'behind'].includes(M.status));
    const scopeL = seOK ? esc(q.se ? D.seById[q.se].name : P.scopeLabel()) : 'all your SEs';

    /* Q: are my live campaigns on pace, how many SEs need me, is anything waiting on a decision? · A: open the list below */
    const onN = judged.filter((M) => M.status === 'on').length, bhN = judged.length - onN;
    const SE = new Map(); judged.forEach((M) => M.rows.forEach((r) => { if (r.st === 'na') return; const e = SE.get(r.id) || { s: r.s, a: 0, e: 0, worst: null, gaps: new Set(), n: 0, share: 0 };
      e.a += r.res / Math.max(1, M.target); e.e += r.sb / Math.max(1, M.target); e.n++; e.share += M.result ? r.res / M.result : 0; if (r.gap) e.gaps.add(r.gap);
      if (r.st === 'behind' && (!e.worst || (r.pace || 0) < (e.worst.r.pace || 0))) e.worst = { M, r }; SE.set(r.id, e); }));
    const SA = [...SE.values()].map((e) => Object.assign(e, { pace: e.e ? e.a / e.e : null, behind: !!e.worst }));
    const seBh = SA.filter((e) => e.behind); const exN = seBh.filter((e) => e.gaps.has('Execution')).length, coN = seBh.filter((e) => e.gaps.has('Conversion')).length;
    const reqs = scoped.filter((c) => ['Pending Approval', 'Changes requested'].includes(c.status)); const chg = reqs.filter((c) => c.status === 'Changes requested').length;
    const kpis = `<div class="c5-row cq3-k3">
      ${P.kpiCard({ l: 'Live campaigns on pace', icon: 'target', v: `${P.num(onN)}<small>/${P.num(judged.length)}</small>`, chip: bhN ? P.ktag(`Behind · ${bhN}`, 'dn') : '', foot: [`${LM.length - judged.length ? `${LM.length - judged.length} too early to judge · ` : ''}campaign to date`], href: P.href({ tab: null }), t: 'On pace = the result so far is at or above where it should be by today (target × working days used ÷ working days). Campaigns in their first 2 working days are too early to judge.' })}
      ${P.kpiCard({ l: 'SEs behind on a campaign', icon: 'users', v: `${P.num(seBh.length)}<small>/${P.num(SA.length)}</small>`, foot: [`Execution gap ${exN} · Conversion gap ${coN}`], href: '#cq3-se', t: 'SEs with a target in a live campaign who are below where they should be by today on at least one. Execution gap = they visited under 70% as many of their target customers as the campaign average; conversion gap = they visited, but the result is behind.' })}
      ${P.kpiCard({ l: 'Your requests', icon: 'send', v: P.num(reqs.length), chip: chg ? P.ktag(`${chg} need changes`, 'dn') : '', foot: [reqs.length ? `waiting for ${esc(NH().name.split(' ')[0])} (VP)` : 'nothing waiting'], href: P.href({ tab: 'requested' }), t: 'Local campaigns you requested that are waiting for a decision, or sent back for changes.' })}
    </div>`;

    /* Q: what can I do today to move these campaigns? (one AI block, max 3 lines) · A: nudge / focus day / request a local campaign */
    const ins = [];
    const worst = judged.filter((M) => M.status === 'behind').sort((x, y) => (x.forecast / Math.max(1, x.target)) - (y.forecast / Math.max(1, y.target)))[0];
    if (worst) { const ex = worst.rows.filter((r) => r.gap === 'Execution'); const co = worst.rows.filter((r) => r.gap === 'Conversion'); const grp = ex.length >= co.length ? ex : co; const ids = dedupe(grp.map((r) => r.id), 'c3').keep;
      ins.push([`${B(esc(worst.c.name))} is heading for ${B(fmt3(worst, worst.forecast))} of ${fmt3(worst, worst.target)}${unit3(worst)} (${P.pct(worst.forecast / Math.max(1, worst.target))}) at its current rate. ${B(grp.length)} SEs have ${ex.length >= co.length ? 'an execution gap: their target customers aren\'t being visited' : 'a conversion gap: visits aren\'t turning into orders'}.`, ids.length ? xsBtn(`Nudge ${ids.length}`, nudgeAttr(ids, msg3(worst.c, ex.length >= co.length ? 'Execution' : 'Conversion'), worst.c.id + '|c3'), 'send') : '']); }
    const ST_ = new Map(); judged.forEach((M) => M.rows.forEach((r) => { if (r.st === 'na') return; const k = r.s.store; const e = ST_.get(k) || { st: k, a: 0, e: 0, n: new Set(), camps: new Set(), obj: M.c.obj }; e.a += r.res / Math.max(1, M.target); e.e += r.sb / Math.max(1, M.target); e.n.add(r.id); e.camps.add(M.c.id); ST_.set(k, e); }));
    const SS = [...ST_.values()].map((e) => Object.assign(e, { pace: e.e ? e.a / e.e : null })).sort((x, y) => (x.pace == null ? 9 : x.pace) - (y.pace == null ? 9 : y.pace));
    if (SS[0] && SS[0].pace != null && SS[0].pace < 0.85) ins.push([`${B(esc(short(SS[0].st)))} is furthest behind: ${B(P.pct(SS[0].pace))} of where it should be across ${plural(SS[0].camps.size, 'campaign')} (${plural(SS[0].n.size, 'SE')}). A focus day there tomorrow puts its campaign customers first.`, focus3(SS[0].st, SS[0].obj)]);
    const objBh = ['react', 'first'].map((o) => ({ o, ids: D.ses.filter((s) => P.seOK(s) && s.p && s.p.mtd && s.target && (o === 'react' ? s.p.mtd.react < s.target.react / D.monthDays * D.elapsedDays * 0.5 : s.p.mtd.newc < s.target.newc / D.monthDays * D.elapsedDays * 0.5)).map((s) => s.id) })).filter((x) => x.ids.length >= 5).sort((x, y) => y.ids.length - x.ids.length)[0];
    if (objBh && !scoped.some((c) => KIND3(c) === 'local' && c.obj === objBh.o && ['Pending Approval', 'Active', 'Upcoming'].includes(c.status) && geoSes(c).length <= 12)) ins.push([`${B(objBh.ids.length)} SEs are under half of their ${objBh.o === 'react' ? 'reactivation' : 'new-customer'} pace this month. A local campaign for just them would put their ${objBh.o === 'react' ? 'inactive' : 'never-ordered'} customers first.`, `<a class="btn xs" href="#/campaigns/new?obj=${objBh.o}&ses=${objBh.ids.slice(0, 12).join(',')}&from=insight">Request a campaign</a>`]);
    const aiH = ins.length ? `<section class="cc5 cpx-c s12 cq3-ai"><div class="cq3-aih">${ic('sparkle', 15)}<b>Ways to lift results</b></div>${ins.slice(0, 3).map(([h, a]) => `<div class="cq3-ail"><span>${h}</span>${a}</div>`).join('')}</section>` : '';

    /* Q: how is every campaign doing? (the list) · A: open a campaign */
    const cnt = (k) => scoped.filter((c) => inTab3(c, k)).length;
    const tabsH = `<div class="cq3-tabs" role="tablist">${TABS3.map(([k, l]) => `<a role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" href="${P.href({ tab: k === 'live' ? null : k, st: null })}">${l} <span class="num">${cnt(k)}</span>${k === 'requested' && chg ? '<i class="cq3-dot" title="Needs your changes"></i>' : ''}</a>`).join('')}</div>`;
    const list = scoped.filter((c) => inTab3(c, tab));
    const nameCol = { k: 'name', l: 'Campaign', v: (r) => r.c.name, w: '24%', r: (r) => `<div class="cpx-cn"><b>${esc(r.c.name)}</b><span>Promotes ${esc(promotes3(r.c))}</span></div>` };
    const typeCol = { k: 'type', l: 'Type', v: (r) => KIND3(r.c), r: (r) => `<div class="cpx-pm cq3-l">${pill3(KIND3(r.c) === 'local' ? 'Local' : 'Global', 'mute')}<span>${KIND3(r.c) === 'local' ? 'requested by you' : 'set by ' + esc(SETBY3(r.c).split(' (')[0])}</span></div>` };
    const scopeCol = { k: 'scope', l: 'Scope', v: (r) => r.M.R.ses.length, r: (r) => `<div class="cpx-pm cq3-l"><b class="num">${plural(r.M.R.ses.length, 'SE')}</b><span>${plural(new Set(r.M.R.ses.map((s) => s.store)).size, 'store')}</span></div>` };
    const datesCol = { k: 'd', l: 'Dates', v: (r) => dOf(r.c.end), r: (r) => `<div class="cpx-pm"><b>${esc(r.c.start)} to ${esc(r.c.end)}</b><span>${r.c.status === 'Upcoming' ? `starts in ${plural(Math.round((dOf(r.c.start) - TODAY) / DAY), 'day')}` : LIVE(r.c) ? `${plural(r.M.T.calLeft, 'day')} left` : esc(ST[r.c.status] ? ST[r.c.status].l : r.c.status)}</span></div>` };
    let cols;
    if (tab === 'live' || tab === 'completed') cols = [nameCol, typeCol, scopeCol, datesCol,
      { k: 'res', l: 'Result vs target', v: (r) => r.M.ach, w: '20%', tip: 'Bar = result ÷ target; tick = where it should be by today', r: (r) => (r.c.status === 'Cancelled' || r.c.status === 'Rejected' ? '<span class="muted small">Not run</span>' : `<div class="cpx-vx">${sbar(r.M.ach, r.M.done ? null : r.M.T.share, '')}<span><b class="num">${fmt3(r.M, r.M.result)}</b> of ${fmt3(r.M, r.M.target)}${r.M.done ? '' : ` · should be ${fmt3(r.M, r.M.sb)}`}</span></div>`) },
      { k: 'lift', l: 'Vs before', num: 1, v: (r) => (r.M.lift == null ? -9 : r.M.lift), tip: 'Product campaigns: sales of the promoted products vs what the same SEs would have sold at their share from the 14 days before. Goal campaigns: —.', r: (r) => lift3(r.M.lift) },
      { k: 'st', l: 'Status', v: (r) => ['behind', 'missed', 'early', 'on', 'hit', 'na'].indexOf(r.M.status), r: (r) => (r.c.status === 'Cancelled' || r.c.status === 'Rejected' ? pill3(ST[r.c.status].l, 'mute') : st3(r.M.status)) }];
    else if (tab === 'scheduled') cols = [nameCol, typeCol, scopeCol, datesCol, { k: 't', l: 'Target', num: 1, v: (r) => r.M.target, r: (r) => `<b class="num">${fmt3(r.M, r.M.target)}</b>${esc(unit3(r.M))}` }];
    else cols = [nameCol, scopeCol, datesCol, { k: 't', l: 'Target asked', num: 1, v: (r) => r.M.target, r: (r) => `<b class="num">${fmt3(r.M, r.M.target)}</b>${esc(unit3(r.M))}` },
      { k: 'st', l: 'Status', v: (r) => r.c.status, w: '24%', r: (r) => (r.c.status === 'Changes requested' ? `${pill3('Changes requested', 'neg')}<div class="cpx-sub">${esc(NH().name.split(' ')[0])}: ${esc(r.c.ask || '')}</div>` : `${pill3('Waiting for approval', 'mute')}<div class="cpx-sub">With ${esc(NH().name.split(' ')[0])} since ${esc(r.c.submitted || r.c.created)}</div>`) },
      { k: 'a', l: '', nosort: 1, r: (r) => (r.c.status === 'Changes requested' ? `<a class="btn xs" href="#/campaigns/new?id=${r.c.id}">Edit and resend</a>` : '') }];
    const rows = list.map((c) => ({ id: c.id, c, M: m3(c, seOK) }));
    const tbl = P.table({ id: 'cq3-all-' + tab, rows, cols, noun: 'campaigns', pageSize: 10, noCols: 1, export: false, rowGo: (r) => hrefC(r.c), sort: tab === 'live' ? { k: 'st', d: 0 } : undefined, empty: tab === 'requested' ? 'You have no requests waiting.' : 'Nothing here.' });
    const all = `<section class="cc5 cpx-c s12 cq3-all">${head3('All campaigns', '', 'Global campaigns are set by the VP. Local campaigns are ones you requested. Every figure is campaign to date, for ' + scopeL + '.')}${tabsH}${seOK ? `<div class="cpx-note">${ic('info', 13)}<span>Showing ${scopeL}: each campaign's target is the sum of these SEs' targets.</span></div>` : ''}${tbl}</section>`;

    /* Q: which SEs are behind, and who's doing well? · A: call / nudge */
    const bh = seBh.slice().sort((x, y) => (x.pace || 0) - (y.pace || 0)); const top = SA.filter((e) => !e.behind && e.pace != null).sort((x, y) => y.pace - x.pace).slice(0, 3);
    const seRow = (e, isTop) => `<tr><td><span class="cpx-f2n">${P.av(e.s.name, e.s.photo, 'xs')}<span><a href="${P.L.se(e.s.id, 'campaigns')}"><b>${esc(e.s.name)}</b></a><small>${esc(short(e.s.store))}${!isTop && e.worst ? ' · ' + esc(e.worst.M.c.name) : ''}</small></span></span></td>
      <td class="num">${pc3(e.pace)}</td><td>${isTop ? '<span class="muted small">—</span>' : esc([...e.gaps].join(' · ') || '—')}</td><td class="num">${isTop || !e.worst ? '' : iconBtns(e.s, msg3(e.worst.M.c, e.worst.r.gap), e.worst.M.c.id + '|c3')}</td></tr>`;
    const seCard = `<section class="cc5 cpx-c s6 cq3-se" id="cq3-se">${head3('SEs on live campaigns', `<span class="muted small">${plural(seBh.length, 'SE')} behind of ${SA.length}</span>`, 'Vs should be = the SE’s result across their live campaigns ÷ where they should be by today (each campaign weighted by its own target).')}
      <table class="cpx-f2t"><thead><tr><th>SE</th><th class="num">Vs should be</th><th>Gap</th><th class="num"></th></tr></thead><tbody>
      ${bh.length ? `<tr class="cq3-grp"><td colspan="4">Behind · ${bh.length}</td></tr>${bh.slice(0, R.q.sex === 'all' ? 99 : 6).map((e) => seRow(e)).join('')}` : ''}
      ${bh.length > 6 ? `<tr><td colspan="4"><a class="cc-va" href="${P.href({ sex: R.q.sex === 'all' ? null : 'all' })}">${R.q.sex === 'all' ? 'Show fewer' : `Show all ${bh.length} behind`}</a></td></tr>` : ''}
      ${top.length ? `<tr class="cq3-grp"><td colspan="4">Top performers</td></tr>${top.map((e) => seRow(e, 1)).join('')}` : ''}</tbody></table></section>`;
    const stCard = `<section class="cc5 cpx-c s6 cq3-st">${head3('Dark stores on live campaigns', `<span class="muted small">${SS.filter((e) => e.pace != null && e.pace >= 0.9).length} on pace · ${SS.filter((e) => e.pace != null && e.pace < 0.9).length} behind</span>`, 'Each store’s result across live campaigns ÷ where it should be by today, against the sum of its SEs’ targets.')}
      <table class="cpx-f2t"><thead><tr><th>Dark store</th><th class="num">Vs should be</th><th>Status</th><th class="num"></th></tr></thead><tbody>${(R.q.stx === 'all' ? SS : SS.slice(0, 8)).map((e) => `<tr><td><span class="cpx-f2n"><span><b>${esc(short(e.st))}</b><small>${plural(e.n.size, 'SE')} · ${plural(e.camps.size, 'campaign')}</small></span></span></td><td class="num">${pc3(e.pace)}</td><td>${e.pace == null ? pill3('Too early', 'mute') : e.pace >= 0.9 ? pill3('On pace') : pill3('Behind', 'neg')}</td><td class="num">${e.pace != null && e.pace < 0.9 ? focus3(e.st, e.obj) : ''}</td></tr>`).join('')}
      ${SS.length > 8 ? `<tr><td colspan="4"><a class="cc-va" href="${P.href({ stx: R.q.stx === 'all' ? null : 'all' })}">${R.q.stx === 'all' ? 'Show fewer' : `Show all ${SS.length}`}</a></td></tr>` : ''}</tbody></table></section>`;

    /* Q: what did past campaigns achieve? · A: open one; repeat what worked */
    const past = scoped.filter((c) => c.status === 'Completed').map((c) => m3(c, seOK));
    const pastH = past.length ? `<section class="cc5 cpx-c s12 cq3-past">${head3('Past campaigns', '', 'Final result vs target, and the change against the 14 days before. Best and weakest dark store by result vs their own target.')}
      <table class="cpx-f2t"><thead><tr><th>Campaign</th><th>Dates</th><th class="num">Result vs target</th><th class="num">Vs before</th><th>Best dark store</th><th>Weakest dark store</th></tr></thead><tbody>${past.map((M) => { const g = Object.entries(P.groupBy(M.rows.filter((r) => r.tgt), (r) => r.s.store)).map(([k, rs]) => ({ k, a: P.sum(rs, 'res') / Math.max(1, P.sum(rs, 'tgt')) })).sort((x, y) => y.a - x.a);
        return `<tr class="click" data-act="go" data-href="${hrefC(M.c)}"><td><b>${esc(M.c.name)}</b><div class="cpx-sub">${esc(typeTxt3(M.c))}</div></td><td>${esc(M.c.start)} to ${esc(M.c.end)}</td><td class="num">${fmt3(M, M.result)} of ${fmt3(M, M.target)} · ${pc3(M.ach)}</td><td class="num">${lift3(M.lift)}</td><td>${g[0] ? `${esc(short(g[0].k))} <span class="muted small">${P.pct(g[0].a)}</span>` : '—'}</td><td>${g.length > 1 ? `${esc(short(g[g.length - 1].k))} <span class="muted small">${P.pct(g[g.length - 1].a)}</span>` : '—'}</td></tr>`; }).join('')}</tbody></table></section>` : '';
    const meta = `<div class="cq3-meta">${ic('calendar', 13)}<span>As of ${ASOF3()} · every figure is campaign to date</span></div>`;
    return `<div class="c5 cpx cq3">${meta}${kpis}${aiH ? `<div class="c5-row">${aiH}</div>` : ''}<div class="c5-row">${all}</div><div class="c5-row cpx-duo">${seCard}${stCard}</div>${pastH ? `<div class="c5-row">${pastH}</div>` : ''}</div>`;
  }

  /* ======================================================================================================
     CAMPAIGN PAGE (#/campaign/<id>): when, who, how it's doing; why; who to push
     ====================================================================================================== */
  function chart3(M) {
    const { c, T } = M; const days = []; for (let t = new Date(T.a); t <= T.b; t = new Date(t.getTime() + DAY)) days.push(t);
    const n = days.length; const ti = M.done ? n - 1 : Math.min(n - 1, Math.round((TODAY - T.a) / DAY));
    const byAgo = {};
    if (M.P3) { const ks = skuSet3(c); const ids = new Set(M.R.ses.map((s) => s.id)); D.orders.forEach((o) => { if (!okOrder3(o) || !ids.has(o.se)) return; const v = o.lines.reduce((a, l) => a + (ks.has(l.sku) ? l.qty * l.price : 0), 0); if (v) byAgo[o.daysAgo] = (byAgo[o.daysAgo] || 0) + v; }); }
    else { const seen = new Set(); M.R.ords.slice().sort((a, b) => b.o.daysAgo - a.o.daysAgo).forEach((x) => { if (seen.has(x.o.mech)) return; seen.add(x.o.mech); byAgo[x.o.daysAgo] = (byAgo[x.o.daysAgo] || 0) + 1; }); }
    let cum = 0; const act = days.map((d, i) => { if (i > ti) return null; cum += byAgo[agoOf(d)] || 0; return cum; });
    const should = days.map((d) => M.target * workDays(T.a, d) / T.total); const tgt = days.map(() => M.target); const tmr = new Date(TODAY.getTime() + DAY);
    const fc = days.map((d, i) => (M.done || i < ti ? null : i === ti ? act[ti] : act[ti] + M.rate * (d >= tmr ? workDays(tmr, d) : 0)));
    const fy = (v) => fmt3(M, v); const TG = '#14224a';
    const ch = cpLine(days.map(fmtD), [{ v: should, c: PIC.exp, dash: 1, l: 'Should be at' }, { v: act, c: PIC.main, area: 1, mk: n <= 16, l: 'Result' }].filter(Boolean),
      { fy, h: 240, now: M.done ? null : ti, maxL: 7, aria: 'Result, should be at and forecast; the should-be line ends at the target', tip: (i) => `<b class="vt-h">${esc(fmtD(days[i]))}</b>${act[i] != null ? tipR(PIC.main, 'Result', fy(act[i])) : ''}${tipR(PIC.exp, 'Should be at', fy(should[i]), 'dash')}${void fc || ''}${tipR(TG, 'Target', fy(M.target), 'dash')}` });
    return `<section class="cc5 cpx-c s8 cpx-trend"><div class="cpx-ch"><h3>${esc(GOAL3[c.obj])}</h3><span class="cq8-tgt">${ic('target', 13)}Target <b class="num">${fy(M.target)}</b> by ${esc(c.end)}</span></div>${ch}${lg([[PIC.main, 'Result', 'line'], [PIC.exp, 'Should be at', 'dash']])}</section>`;
  }
  function how3(M) {
    const rows = [['Result', resultWhy3(M)], ['Target', `${fmt3(M, M.target)}${esc(unit3(M))}: ${targetWhy3(M)}. Set by ${esc(SETBY3(M.c))}.`], ['Should be at', `target × working days used (${M.T.el.toFixed(1)} of ${M.T.total}) ÷ working days = ${fmt3(M, M.sb)} today`], M.P3 ? ['Vs before', `result ÷ sales at the old share (${P.pct(M.bShare, 1)} of these SEs' sales) − 1`] : null, ['Target customers visited', `customers on the target list with a visit or call from their SE since the start (${esc(M.c.objective ? '' : '')}sample data in this prototype)`]].filter(Boolean);
    return `<section class="cc5 cpx-c s4 cq3-how">${head3('How it’s measured')}<dl>${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></section>`;
  }
  function detail3(R0) {
    const c = find(R0.arg); if (!c) return `<div class="cc5">${P.empty('Campaign not found', 'It may have been withdrawn.', 'megaphone')}</div>`;
    const q = Object.assign({}, R0.q, qf(R0)); const seOK = seOKf(q); const M = m3(c, seOK); const T = M.T;
    const ks = [...skuSet3(c)].map((k) => D.skuById[k]).filter(Boolean); const of = c.offer && offerById[c.offer];
    const behind = M.rows.filter((r) => r.st === 'behind'); const dd = dedupe(behind.map((r) => r.id), 'c3');
    /* 19 Nov user: no primary CTA in the campaign header (nudging lives in What's Working and the SE table) */
    const acts = c.status === 'Changes requested' ? `<a class="btn sm" href="#/campaigns/new?id=${c.id}">${ic('edit', 14)}Edit and resend</a>` : c.status === 'Pending Approval' ? `<button type="button" class="btn sm" data-act="cq3Withdraw" data-id="${c.id}">Withdraw request</button>` : '';
    const statusP = LIVE(c) || c.status === 'Completed' ? st3(M.status) : pill3(c.status === 'Pending Approval' ? 'Waiting for approval' : ST[c.status] ? ST[c.status].l : c.status, c.status === 'Changes requested' || c.status === 'Rejected' ? 'neg' : 'mute');
    const hd = `<section class="cc5 cq3-hd"><div class="cq3-hd-t"><div class="cq3-hd-m"><div class="cq3-hd-p">${statusP}${pill3(KIND3(c) === 'local' ? 'Local' : 'Global', 'mute')}</div>
        <div class="cq3-hd-g">${PROD3(c) ? `<span title="${esc(ks.map((k) => k.name.split(' — ')[0]).join(', '))}"><em>Promotes</em><b>${ks.length && (c.skus || []).length ? ks.slice(0, 2).map((k) => esc(k.name.split(' — ')[0])).join(' and ') + (ks.length > 2 ? ` <i class="cq9-more">+${ks.length - 2} more</i>` : '') : 'All Partnr products'}</b></span>` : ''}
        <span><em>Goal</em><b>${esc(GOAL3[c.obj])}</b></span>
        <span><em>Who</em><b>${plural(M.R.ses.length, 'SE')} · ${plural(new Set(M.R.ses.map((s) => s.store)).size, 'dark store')}</b></span>
        <span><em>When</em><b>${esc(c.start)} to ${esc(c.end)}</b></span>
        </div></div>
      ${acts ? `<div class="cq3-hd-a">${acts}</div>` : ''}</div></section>`;
    const meta = `<div class="cq3-meta">${ic('calendar', 13)}<span>As of ${ASOF3()} · campaign to date${seOK ? ` · showing ${esc(q.se ? D.seById[q.se].name : P.scopeLabel())}` : ''}</span></div>`;
    if (!(LIVE(c) || c.status === 'Completed')) return `<div class="c5 cpx cq3">${meta}${hd}${request3view(c, M)}</div>`;
    const ex = M.rows.filter((r) => r.gap === 'Execution'), co = M.rows.filter((r) => r.gap === 'Conversion');
    const aiL = M.status === 'early' ? '' : M.done ? ai(`${M.status === 'hit' ? 'Hit' : 'Missed'} its target: ${B(fmt3(M, M.result))} of ${fmt3(M, M.target)}${esc(unit3(M))} (${P.pct(M.ach)})${M.lift != null ? `, ${M.lift >= 0 ? 'up' : 'down'} ${P.pct(Math.abs(M.lift))} on the 14 days before` : ''}.`)
      : M.status === 'on' ? ai(`On pace: ${B(fmt3(M, M.result))} against ${fmt3(M, M.sb)} expected by today. At this rate it ends at ${B(fmt3(M, M.forecast))} of ${fmt3(M, M.target)}.`)
        : ai(`Heading for ${B(fmt3(M, M.forecast))} of ${fmt3(M, M.target)}${esc(unit3(M))} (${P.pct(M.forecast / Math.max(1, M.target))}). ${ex.length >= co.length ? `${B(ex.length)} SEs have visited few of their target customers (execution gap)` : `${B(co.length)} SEs visit but aren't converting (conversion gap)`}${ex.length && co.length ? `; ${ex.length >= co.length ? co.length + ' more have a conversion gap' : ex.length + ' more have an execution gap'}` : ''}.`, (() => { const g = ex.length >= co.length ? ex : co; const ids = dedupe(g.map((r) => r.id), 'c3').keep; return ids.length ? xsBtn(`Nudge ${ids.length}`, nudgeAttr(ids, msg3(c, ex.length >= co.length ? 'Execution' : 'Conversion'), c.id + '|c3'), 'send') : ''; })());
    const sbh = M.rows.filter((r) => r.st === 'behind').length, sj = M.rows.filter((r) => r.st !== 'na').length;
    const kp = `<div class="c5-row cq3-kpis">
      ${P.kpiCard({ l: 'Earnings from campaign', icon: OBJ[c.obj].icon, v: fmt3(M, M.result), vs: `of ${fmt3(M, M.target)}${esc(unit3(M))}${M.done ? '' : ` · forecast ${fmt3(M, M.forecast)}`}`, bar: P.tickStrip({ v: M.ach, exp: M.done ? null : T.share, n: 36, title: 'Result vs where it should be by today' }), foot: [M.done ? `${P.pct(M.ach)} of target` : `should be ${fmt3(M, M.sb)} by today`], href: '#cq3-ses', t: 'Result: ' + resultWhy3(M) + '. Forecast = result + current daily rate × working days left.' })}
      ${M.P3 ? P.kpiCard({ l: 'Vs before', icon: 'trendup', v: M.lift == null ? '—' : `${M.lift >= 0 ? '+' : '−'}${P.pct(Math.abs(M.lift))}`, vs: `${P.pct(M.nowShare, 1)} of these SEs' sales now vs ${P.pct(M.bShare, 1)} before`, foot: [`${P.inr(M.without, { k: 1 })} expected at the old share`], href: '#cq3-ses', t: 'Result ÷ what these SEs would have sold of these products at their share from the 14 days before the start − 1. Comparing shares cancels out overall ups and downs in sales.' })
        : P.kpiCard({ l: 'Target list', icon: 'users', v: P.num(M.listN), vs: `${P.num(M.result)} have ${c.obj === 'first' ? 'placed a first order' : c.obj === 'react' ? 'come back' : 'ordered'} · ${P.pct(M.listN ? M.result / M.listN : 0)}`, foot: [esc(GOALDEF3[c.obj] || '')], href: '#cq3-ses', t: 'Customers who meet the campaign’s rule and belong to its SEs.' })}
      ${P.kpiCard({ l: 'Target customers visited', icon: 'phone', v: P.pct(M.reach), vs: `${P.num(M.visited)} of ${P.num(M.listN)}`, bar: P.tickStrip({ v: M.reach, exp: M.done ? null : T.share, n: 36 }), foot: [`${P.pct(T.share)} of the campaign time used`], href: '#cq3-ses', t: 'Customers on the target list with a visit or call from their SE since the start. Sample data in this prototype; the real figure needs a “campaign pitched” tag on SE visits.' })}
      ${P.kpiCard({ l: 'SEs behind', icon: 'users', v: `${P.num(sbh)}<small>/${P.num(sj)}</small>`, foot: [`Execution gap ${ex.length} · Conversion gap ${co.length}`], href: '#cq3-ses', t: 'SEs below where they should be by today on their own target.' })}
    </div>`;
    const SEsT = P.table({ id: 'cq3-se-' + c.id, rows: M.rows, noun: 'SEs', pageSize: 10, noCols: 1, export: false, rowGo: (r) => P.L.se(r.id, 'campaigns'), search: (r) => r.s.name + ' ' + short(r.s.store), ph: 'Search SE or dark store', sort: { k: 'p', d: 0 },
      cols: [
        { k: 'n', l: 'SE', v: (r) => r.s.name, w: '24%', r: (r) => P.who(r.s, `${short(r.s.store)}${onLeave(r.s) ? ' · on leave today' : ''}`) },
        { k: 't', l: 'Target', num: 1, v: (r) => r.tgt, tip: M.P3 ? 'These products’ share of their sales before the start × their sales over the campaign × (1 + uplift)' : 'A share of their customers on the target list', r: (r) => `<div class="cpx-pm"><b class="num">${fmt3(M, r.tgt)}</b><span>${M.P3 ? `share before ${P.pct(r.share, 1)}` : `${P.num(r.list)} on their list`}</span></div>` },
        { k: 'r', l: 'Result', num: 1, v: (r) => r.res, r: (r) => `<b class="num">${fmt3(M, r.res)}</b>` },
        { k: 'p', l: 'Vs should be', num: 1, v: (r) => (r.st === 'na' ? 9 : r.pace == null ? 8 : r.pace), r: (r) => pc3(r.pace) },
        { k: 'v', l: 'Customers visited', num: 1, v: (r) => r.reach, r: (r) => `<div class="cpx-pm"><b class="num">${P.num(r.visited)} of ${P.num(r.list)}</b><span>${P.pct(r.reach)}</span></div>` },
        { k: 's', l: 'Status', v: (r) => ['behind', 'on', 'na'].indexOf(r.st), r: (r) => `${r.st === 'na' ? pill3(r.tgt ? 'Too early' : 'No target', 'mute') : st3(r.st)}${r.gap ? `<div class="cpx-sub">${r.gap} gap</div>` : ''}` },
        { k: 'x', l: '', nosort: 1, w: '88px', r: (r) => (r.st === 'behind' && LIVE(c) ? iconBtns(r.s, msg3(c, r.gap), c.id + '|c3') : '') },
      ] });
    const g = Object.entries(P.groupBy(M.rows, (r) => r.s.store)).map(([k, rs]) => { const t = P.sum(rs, 'tgt'), r = P.sum(rs, 'res'), sb = P.sum(rs, 'sb'); return { k, n: rs.length, t, r, p: sb > 0 ? r / sb : null }; }).sort((x, y) => (x.p == null ? 9 : x.p) - (y.p == null ? 9 : y.p));
    const stT = `<section class="cc5 cpx-c s12 cq3-st">${head3('Dark stores', `<span class="muted small">${g.filter((x) => x.p != null && x.p >= 0.9).length} on pace · ${g.filter((x) => x.p != null && x.p < 0.9).length} behind</span>`, 'Each store against the sum of its SEs’ targets.')}
      <table class="cpx-f2t"><thead><tr><th>Dark store</th><th class="num">SEs</th><th class="num">Result</th><th class="num">Target</th><th class="num">Vs should be</th><th>Status</th><th class="num"></th></tr></thead><tbody>${g.map((x) => `<tr><td><b>${esc(short(x.k))}</b></td><td class="num">${x.n}</td><td class="num">${fmt3(M, x.r)}</td><td class="num">${fmt3(M, x.t)}</td><td class="num">${pc3(x.p)}</td><td>${x.p == null ? pill3('Too early', 'mute') : x.p >= 0.9 ? pill3('On pace') : pill3('Behind', 'neg')}</td><td class="num">${LIVE(c) && x.p != null && x.p < 0.9 ? focus3(x.k, c.obj) : ''}</td></tr>`).join('')}</tbody></table></section>`;
    return `<div class="c5 cpx cq3">${meta}${hd}${aiL ? `<div class="cpx-ins">${aiL}</div>` : ''}${kp}<div class="c5-row">${chart3(M)}${how3(M)}</div><div class="c5-row"><section class="cc5 cpx-c s12 cq3-ses" id="cq3-ses">${head3(`SEs · ${M.rows.length}`, `<span class="muted small">${sbh} behind</span>`, 'Behind = below where they should be by today on their own target. Execution gap = visited under 70% as many of their target customers as the campaign average; conversion gap = visited, but the result is behind.')}${SEsT}</section></div><div class="c5-row">${stT}</div></div>`;
  }
  // a request (or a scheduled campaign): what was asked, where it stands, who decides
  function request3view(c, M) {
    const chain = [['You', 'Request sent', c.status === 'Changes requested' ? 'back' : 'done'], [`${NH().name} · VP`, 'Approves the campaign, people and target', c.status === 'Pending Approval' ? 'cur' : ['Upcoming', 'Active'].includes(c.status) ? 'done' : c.status === 'Changes requested' ? 'back' : '']];
    if (c.inc) chain.push([`${SEP} / VP`, 'Approve the SE incentive', c.inc.status === 'Approved' ? 'done' : c.inc.status === 'Pending' ? 'cur' : '']);
    chain.push(['Live', 'AI beat plans put the target customers first from the start date', c.status === 'Upcoming' ? 'cur' : '']);
    void 0; const sim = false && c.status === 'Pending Approval' ? `<div class="cpx-sim"><span class="muted small">Prototype only · simulate the decision:</span>${xsBtn('Approve', `data-act="cq3Decide" data-id="${c.id}" data-v="approve"`)}${xsBtn('Ask for changes', `data-act="cq3Decide" data-id="${c.id}" data-v="changes"`)}${xsBtn('Reject', `data-act="cq3Decide" data-id="${c.id}" data-v="reject"`)}</div>` : '';
    const top = M.rows.slice().sort((a, b) => b.tgt - a.tgt);
    return `<div class="c5-row cpx-duo cq4-rq"><div class="cq4-rql"><section class="cc5 cpx-c">${head3(c.status === 'Upcoming' ? 'Approval' : 'Your request')}
        <div class="cpx-chain">${chain.map(([l, w, s], i) => `<div class="cpx-step ${s}"><span class="cpx-sn">${s === 'done' ? ic('check', 12) : i + 1}</span><div><b>${esc(l)}</b><span>${esc(w)}</span></div></div>`).join('')}</div>
        ${c.status === 'Changes requested' ? `<div class="cpx-nt warn">${ic('msg', 14)}<span><b>${esc(NH().name)}:</b> ${esc(c.ask || '')}</span></div>` : ''}${c.objective ? `<div class="cq3-why"><em>Why</em> ${esc(c.objective)}</div>` : ''}</section><!--RQL--></div>
      <section class="cc5 cpx-c s6">${head3('Target by SE', '', M.P3 ? 'Each SE: these products’ share of their sales before × their recent sales × campaign days × (1 + uplift).' : 'A share of each SE’s customers on the target list.')}
        <div class="cq3-tw">${fmt3(M, M.target)}${esc(unit3(M))} = ${targetWhy3(M)}.</div>
        <table class="cpx-f2t"><thead><tr><th>SE</th><th class="num">${M.P3 ? 'Share before' : 'On their list'}</th><th class="num">Target</th></tr></thead><tbody>${top.slice(0, 6).map((r) => `<tr><td><b>${esc(r.s.name)}</b><div class="cpx-sub">${esc(short(r.s.store))}</div></td><td class="num">${M.P3 ? P.pct(r.share, 1) : P.num(r.list)}</td><td class="num"><b>${fmt3(M, r.tgt)}</b></td></tr>`).join('')}</tbody></table>${top.length > 6 ? `<div class="cpx-foot muted small">Top 6 of ${top.length} SEs</div>` : ''}</section></div>`;
  }
  P.A.cq3Withdraw = (d) => { const c = find(d.id); if (!c) return; c.status = 'Changes requested'; c.ask = 'Withdrawn by you'; c.hist.push({ at: now(), by: D.manager.name, what: 'Request withdrawn' }); bump(c); P.toast('Request withdrawn · edit and resend it when ready'); };
  P.A.cq3Decide = (d) => { const c = find(d.id); if (!c) return;
    if (d.v === 'approve') { c.status = dOf(c.start) <= TODAY ? 'Active' : 'Upcoming'; c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Approved' }); }
    if (d.v === 'changes') { c.status = 'Changes requested'; c.ask = 'Lower the target to what these SEs did before, plus 15%.'; c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Asked for changes', note: c.ask }); }
    if (d.v === 'reject') { c.status = 'Rejected'; c.hist.push({ at: now(), by: NH().name + ' · VP', what: 'Rejected', note: 'Overlaps a global campaign for the same SEs' }); }
    bump(c); P.toast('Decision recorded: ' + esc(ST[c.status] ? ST[c.status].l : c.status)); };

  /* ======================================================================================================
     REQUEST A CAMPAIGN (#/campaigns/new[?id=&obj=&ses=&stores=&skus=&from=]) · one page, five sections
     ====================================================================================================== */
  const GOALS3 = [['partnr', 'Partnr GMV', 'Sales of Partnr products'], ['first', 'New customers', 'First ₹1,200+ order from onboarded shops'], ['react', 'Reactivated customers', 'Back after 60+ days without an order'], ['repeat', 'Unique ordering customers', 'Regular buyers ordering again']];
  function rq3Init(R) {
    const key = R.q.id || 'new' + JSON.stringify(R.q); if (P.S.rq3 && P.S.rq3.key === key) return P.S.rq3;
    const w = { key, what: 'goal', obj: 'react', skus: [], offer: '', mode: 'all', stores: [], cities: [], cohorts: [], ses: [], start: isoD(new Date(TODAY.getTime() + DAY)), end: isoD(new Date(TODAY.getTime() + 14 * DAY)), u: 15, tr: 30, name: '', why: '', incOn: false, incAmt: 500, q: '', sq: '' };
    const c = R.q.id && find(R.q.id);
    if (c) { const g = c.geo || {}; Object.assign(w, { forId: c.id, name: c.name, why: c.objective || '', what: (c.skus || []).length ? 'products' : 'goal', obj: c.obj, skus: (c.skus || []).slice(), offer: c.offer || '', start: isoD(dOf(c.start)), end: isoD(dOf(c.end)), u: Math.round((c.u3 != null ? c.u3 : 0.15) * 100), tr: Math.round((c.tr3 != null ? c.tr3 : 0.3) * 100), incOn: !!c.inc, incAmt: c.inc ? c.inc.amt : 500 });
      if (g.ses) { w.mode = 'ses'; w.ses = geoSes(c).map((s) => s.id); } else if ((g.stores || []).length) { w.mode = 'stores'; w.stores = g.stores.slice(); } else if ((g.cities || []).length) { w.mode = 'cities'; w.cities = g.cities.slice(); } else if ((g.cohorts || []).length) { w.mode = 'cohorts'; w.cohorts = g.cohorts.slice(); } }
    else { const o = OBJ_ALIAS[R.q.obj]; if (o) { w.obj = o; if (o === 'cross') w.what = 'products'; }
      const ses = P.list(R.q.ses).filter((id) => D.seById[id]); if (ses.length) { w.mode = 'ses'; w.ses = ses; } else if (R.q.stores || R.q.store) { w.mode = 'stores'; w.stores = P.list(R.q.stores || R.q.store).filter((x) => D.storeById[x]); }
      if (R.q.skus) { w.what = 'products'; w.skus = P.list(R.q.skus).filter((k) => D.skuById[k]); }
      if (R.q.name) w.name = R.q.name;
      const past = D.campaigns.filter((x) => x.obj === w.obj && x.status === 'Completed').map((x) => m3(x)); if (past.length && !PROD3({ obj: w.obj })) w.tr = Math.max(5, Math.round(P.sum(past, 'result') / Math.max(1, P.sum(past, 'listN')) * 100));
      if (R.q.tr) w.tr = +R.q.tr; if (R.q.u) w.u = +R.q.u; }
    P.S.rq3 = w; return w;
  }
  function rq3C(w) {
    const obj = w.obj4 ? w.obj : w.what === 'products' ? (w.skus.length && w.skus.every((k) => (D.skuById[k] || {}).partnr) ? 'partnr' : 'cross') : w.obj;
    const geo = w.mode === 'stores' ? { stores: w.stores.slice() } : w.mode === 'cities' ? { cities: w.cities.slice() } : w.mode === 'cohorts' ? { cohorts: w.cohorts.slice(), clusters: P.scopeClusters().map((x) => x.id) } : w.mode === 'ses' ? { ses: w.ses.slice() } : { clusters: P.scopeClusters().map((x) => x.id) };
    const a = dOf(w.start), b = dOf(w.end);
    const c = { id: 'RQ3', name: w.name || 'New campaign', obj, status: 'Active', start: a ? fmtD(a) : fmtD(TODAY), end: b ? fmtD(b) : fmtD(TODAY), geo, skus: w.what === 'products' || w.obj4 ? w.skus.slice() : [], offer: w.offer || null, rate: 0.3, u3: (+w.u || 0) / 100, tr3: (+w.tr || 0) / 100, kind: 'local', owner: D.manager.name, hist: [] };
    c.v = 'r' + D.hash(JSON.stringify([c.obj, c.start, c.end, c.geo, c.skus, c.u3, c.tr3]));
    return c;
  }
  function rq3Check(w, c, M) {
    const blk = [], conf = [], inf = []; const a = dOf(w.start), b = dOf(w.end);
    if (!String(w.name).trim()) blk.push(['Give the campaign a name', 'It identifies the request for the approver and for SEs.']);
    if (!a || !b || b < a) blk.push(['Set valid dates', 'The end must be after the start.']); else if (a <= TODAY) blk.push(['Start tomorrow or later', 'Beat plans are set before the day starts, never mid-day.']);
    if (w.what === 'products' && !w.skus.length) blk.push(['Pick at least one product', 'A product campaign is measured on sales of these products.']);
    if (!M.R.ses.length) blk.push(['Choose the people', 'Pick a cohort, city, dark stores or specific SEs.']);
    if (!(M.target > 0)) blk.push(['The target works out to zero', M.P3 ? 'These SEs sold none of these products in the 14 days before, so there is no share to raise; pick other products or people.' : 'There are no customers on the target list for these SEs.']);
    const of = w.offer && offerById[w.offer]; if (of && a && b && (dOf(of.to) < a || dOf(of.from) > b)) blk.push(['The offer isn’t valid in these dates', `${of.name} runs ${of.from} to ${of.to}.`]); else if (of && b && dOf(of.to) < b) conf.push(['The offer ends before the campaign', `${of.name} ends ${of.to}; SEs pitch without it after that.`]);
    if (a && b) D.campaigns.filter((x) => x.id !== w.forId && (LIVE(x) || x.status === 'Upcoming') && dOf(x.start) <= b && dOf(x.end) >= a && geoSes(x).some((s) => M.R.ses.some((y) => y.id === s.id))).forEach((x) => (x.obj === c.obj ? conf : inf).push([`${x.obj === c.obj ? 'Same goal as' : 'Runs alongside'} ${x.name} (${typeTxt3(x).split(' · ')[0].toLowerCase()})`, x.obj === c.obj ? 'The same SEs would chase the same result twice; the approver may merge them.' : 'One visit can cover both campaigns.']));
    if (w.incOn) conf.push([`The SE incentive needs ${SEP} / VP approval`, 'The campaign can be approved first; the incentive isn’t announced until it is.']);
    const lv = M.R.ses.filter(onLeave); if (lv.length) inf.push([`${plural(lv.length, 'SE')} on leave today`, 'Leave comes from Darwinbox; they keep their customers.']);
    return { blk, conf, inf };
  }
  P.I.cq3T = (v, el) => { const w = P.S.rq3; if (w) w[el.dataset.k] = v; return false; };
  P.C.cq3C = (v, el) => { const w = P.S.rq3; if (!w) return false; const k = el.dataset.k; if (['u', 'tr', 'incAmt'].includes(k)) w[k] = String(v).replace(/[^\d]/g, ''); else w[k] = v; if (k === 'what' && v === 'goal' && w.obj === 'cross') w.obj = 'partnr'; };
  P.C.cq3Arr = (v, el) => { const w = P.S.rq3; if (!w) return false; const a = w[el.dataset.k]; const i = a.indexOf(el.value); if (el.checked && i < 0) a.push(el.value); if (!el.checked && i >= 0) a.splice(i, 1); };
  P.C.cq3Inc = (v, el) => { const w = P.S.rq3; if (w) w.incOn = !!el.checked; };
  P.A.cq3Send = () => { const w = P.S.rq3; if (!w) return; const c0 = rq3C(w); const M = m3(c0); const ck = rq3Check(w, c0, M); /* 22 Dec user: informative only, sending is never blocked */
    let c = w.forId && find(w.forId); const isNew = !c;
    if (!c) { c = { id: 'CMP-L' + String(D.campaigns.length + 1).padStart(2, '0'), owner: D.manager.name, created: fmtD(TODAY), hist: [{ at: now(), by: D.manager.name, what: 'Request drafted' }], beat: true, prio: 'Normal' }; D.campaigns.push(c); }
    Object.assign(c, { name: w.name.trim(), objective: w.why, obj: c0.obj, kind: 'local', start: c0.start, end: c0.end, geo: c0.geo, skus: c0.skus, offer: c0.offer, offerTxt: c0.offer ? offerById[c0.offer].name : 'None (no customer discount)', u3: c0.u3, tr3: c0.tr3, rate: 0.3, status: 'Pending Approval', submitted: fmtD(TODAY), ask: '', inc: w.incOn ? { metric: GOAL3[c0.obj], thr: 0, amt: +w.incAmt || 0, slabs: [[0, +w.incAmt || 0]], status: 'Pending', why: '' } : null });
    c.hist.push({ at: now(), by: D.manager.name, what: isNew ? 'Request sent' : 'Request edited and resent', note: `To ${NH().name}${w.incOn ? ` · incentive to ${SEP} / VP` : ''}` });
    bump(c); sync3(c); P.S.rq3 = null; P.log('Requested campaign ' + c.name); P.toast(`Request sent to ${esc(NH().name)}`); P.go('#/campaigns'); setTimeout(() => P.openModal('cq5Req', { id: c.id }), 60); };
  function request3(R) {
    const w = rq3Init(R); const c = rq3C(w); const M = m3(c); const ck = rq3Check(w, c, M);
    const radio = (k, val, title, sub) => `<label class="cpw-rc ${String(w[k]) === String(val) ? 'on' : ''}"><input type="radio" name="cq3-${k}" value="${esc(val)}" data-ch="cq3C" data-k="${k}" ${String(w[k]) === String(val) ? 'checked' : ''}><span><b>${title}</b>${sub ? `<em>${sub}</em>` : ''}</span></label>`;
    const chk = (k, val, label, sub) => `<label class="cpw-ck ${w[k].includes(val) ? 'on' : ''}"><input type="checkbox" value="${esc(val)}" data-ch="cq3Arr" data-k="${k}" ${w[k].includes(val) ? 'checked' : ''}><span>${label}${sub ? `<em>${sub}</em>` : ''}</span></label>`;
    const sec = (n, t, sub, inner) => `<section class="cq3-fs"><div class="cq3-fh"><span class="cpx-sn">${n}</span><div><b>${t}</b>${sub ? `<em>${sub}</em>` : ''}</div></div><div class="cq3-fb">${inner}</div></section>`;
    const qq = (w.q || '').toLowerCase();
    const skus = D.skus.filter((k) => !qq || (k.name + ' ' + k.brand).toLowerCase().includes(qq)).sort((a, b) => (b.partnr - a.partnr) || b.orders - a.orders).slice(0, 24);
    const offs = OFFERS.filter((o) => dOf(o.to) >= TODAY);
    const s1 = sec(1, 'What it promotes', 'A goal, or specific products (optionally with a live offer)', `<div class="cpw-grid">${radio('what', 'goal', 'A goal', 'e.g. more reactivated customers')}${radio('what', 'products', 'Specific products', 'Measured on sales of these products')}</div>
      ${w.what === 'goal' ? `<div class="cpw-grid">${GOALS3.map(([k, l, s]) => radio('obj', k, l, s)).join('')}</div>` : `<label class="tsearch cpw-sr">${P.ic('search')}<input data-in="cq3T" data-k="q" value="${esc(w.q)}" placeholder="Search products or brands"></label><div class="cpw-skus">${skus.map((k) => `<label class="cpw-sku ${w.skus.includes(k.id) ? 'on' : ''}"><input type="checkbox" value="${k.id}" data-ch="cq3Arr" data-k="skus" ${w.skus.includes(k.id) ? 'checked' : ''}><span class="cpw-skn"><b>${esc(k.name.replace(/ — /g, ' · '))}</b><em>${esc(k.brand)} · ₹${P.num(k.price)}</em></span>${k.partnr ? '<span class="cq3-pill mute">Partnr</span>' : ''}</label>`).join('')}</div>
        <div class="fld"><label for="cq3-of">Customer offer (optional, view only)</label><select class="inp" id="cq3-of" data-ch="cq3C" data-k="offer"><option value="">No offer</option>${offs.map((o) => `<option value="${o.id}" ${w.offer === o.id ? 'selected' : ''}>${esc(o.name)} · ${esc(o.from)} to ${esc(o.to)}</option>`).join('')}</select><span class="hint">Offers come from the pricing team; you can link one, not change it.</span></div>`}`);
    const pick = w.mode === 'stores' ? D.stores.filter((x) => x.seCount && D.ses.some((s) => s.store === x.id && P.seOK(s))).map((x) => chk('stores', x.id, esc(x.short), plural(x.seCount, 'SE'))).join('')
      : w.mode === 'cities' ? D.cities.filter((x) => D.ses.some((s) => s.city === x.id)).map((x) => chk('cities', x.id, esc(x.name), plural(D.ses.filter((s) => s.city === x.id).length, 'SE'))).join('')
        : w.mode === 'cohorts' ? Object.keys(D.cohorts).map((k) => chk('cohorts', k, esc(k), plural(D.ses.filter((s) => s.cohort === k).length, 'SE'))).join('')
          : w.mode === 'ses' ? `<label class="tsearch cpw-sr">${P.ic('search')}<input data-in="cq3T" data-k="sq" value="${esc(w.sq)}" placeholder="Search your SEs"></label><div class="cpw-ses">${D.ses.slice().sort(P.by('name')).filter((s) => !w.sq || (s.name + ' ' + s.store).toLowerCase().includes(w.sq.toLowerCase())).map((s) => chk('ses', s.id, esc(s.name), esc(short(s.store)))).join('')}</div>` : '';
    const s2 = sec(2, 'Who it’s for', `${plural(M.R.ses.length, 'SE')} · ${plural(new Set(M.R.ses.map((s) => s.store)).size, 'dark store')} · ${P.num(M.listN)} customers on the target list`, `<div class="cpw-modes">${radio('mode', 'all', 'All my SEs', plural(D.ses.length, 'SE'))}${radio('mode', 'cohorts', 'SE cohorts', '')}${radio('mode', 'cities', 'Cities', '')}${radio('mode', 'stores', 'Dark stores', '')}${radio('mode', 'ses', 'Specific SEs', w.ses.length ? `${w.ses.length} chosen` : '')}</div>${pick ? `<div class="cpw-pick ${w.mode === 'ses' ? 'ses' : ''}">${pick}</div>` : ''}`);
    const s3 = sec(3, 'When', `${plural(M.T.total, 'working day')} (Sundays excluded)`, `<div class="two"><div class="fld"><label for="cq3-st">Start</label><input type="date" class="inp" id="cq3-st" data-ch="cq3C" data-k="start" value="${esc(w.start)}" min="${isoD(new Date(TODAY.getTime() + DAY))}"><span class="hint">From tomorrow: plans are set before the day starts.</span></div><div class="fld"><label for="cq3-en">End</label><input type="date" class="inp" id="cq3-en" data-ch="cq3C" data-k="end" value="${esc(w.end)}"></div></div>`);
    const s4 = sec(4, 'Target', 'Worked out from what these SEs did before, so it can be explained', `${M.P3 ? `<div class="two"><div class="fld"><label for="cq3-u">Raise sales of these products by (%)</label><input class="inp" id="cq3-u" inputmode="numeric" data-ch="cq3C" data-k="u" value="${esc(w.u)}"><span class="hint">Dark-store targets are usually last month + 10–15%.</span></div>` : `<div class="two"><div class="fld"><label for="cq3-tr">Share of the target list to convert (%)</label><input class="inp" id="cq3-tr" inputmode="numeric" data-ch="cq3C" data-k="tr" value="${esc(w.tr)}"><span class="hint">Past ${esc(GOAL3[c.obj].toLowerCase())} campaigns reached about this share.</span></div>`}
      <div class="cq3-tgt"><span class="cpx-lbl">Target</span><b class="num">${fmt3(M, M.target)}${esc(unit3(M))}</b><span>= ${targetWhy3(M)}</span></div></div>`);
    const s5 = sec(5, 'Name and incentive', '', `<div class="two"><div class="fld"><label for="cq3-n">Campaign name</label><input class="inp" id="cq3-n" data-in="cq3T" data-k="name" value="${esc(w.name)}" placeholder="e.g. Okhla reactivation push"></div><div class="fld"><label for="cq3-w">Why (one line for the approver)</label><input class="inp" id="cq3-w" data-in="cq3T" data-k="why" value="${esc(w.why)}" placeholder="e.g. 7 SEs are under half their reactivation pace"></div></div>
      <label class="cpw-ck ${w.incOn ? 'on' : ''}"><input type="checkbox" data-ch="cq3Inc" ${w.incOn ? 'checked' : ''}><span>Add an SE incentive<em>You design it; ${SEP} / VP approve it. Paid to SEs who reach their own target.</em></span></label>
      ${w.incOn ? `<div class="two"><div class="fld"><label for="cq3-ia">Reward per SE who hits their target (₹)</label><input class="inp" id="cq3-ia" inputmode="numeric" data-ch="cq3C" data-k="incAmt" value="${esc(w.incAmt)}"></div><div class="cqa-aic cq4-bud"><span class="cpx-lbl">${ic('sparkle', 13)}Budget if everyone hits it</span><b class="num">${P.inr((+w.incAmt || 0) * M.R.ses.length)}</b><span>for ${plural(M.R.ses.length, 'SE')} · ${P.inr((+w.incAmt || 0) * Math.round(M.R.ses.length * 0.55))} if about half reach their target, as in past campaigns</span></div></div>` : ''}`);
    const grp = (arr, cls, t) => (arr.length ? `<div class="cq3-rvg ${cls}"><b>${t} · ${arr.length}</b>${arr.map(([h, e]) => `<div class="cq3-rvi"><span>${esc(h)}</span><em>${esc(e)}</em></div>`).join('')}</div>` : '');
    const rv = `<section class="cq3-fs cq3-rv">${grp(ck.blk, 'blk', 'Fix before sending')}${grp(ck.conf, 'conf', 'Check before sending')}${grp(ck.inf, 'inf', 'Good to know')}
      <div class="cq3-send"><span class="muted small">Goes to ${esc(NH().name)} (VP). Nothing changes for SEs until it's approved.</span><button type="button" class="btn primary" data-act="cq3Send" ${ck.blk.length ? `disabled title="${esc(ck.blk[0][0])}"` : ''}>${ic('send', 14)}${w.forId ? 'Resend request' : 'Send request'}</button></div></section>`;
    return `<div class="c5 cpx cq3 cq3-form"><section class="cc5">${s1}${s2}${s3}${s4}${s5}${rv}</section></div>`;
  }

  function cpFilters3(R) {
    if (R.arg === 'new') return ''; const q = qf(R); const ses = P.ses().slice().sort(P.by('name'));
    return `<div class="cpx-ff">${P.ddF('cpx-se', 'SE', [['', 'All SEs']].concat(R.arg ? [['_needs', 'Needs help'], ['_top', 'Top performers']] : []).concat(ses.map((s) => [s.id, s.name])), q.se || (R.q.seb ? '_' + R.q.seb : ''), 'cpxFse', { on: !!(q.se || R.q.seb) })}${R.arg ? '' : P.ddF('cpx-obj', 'Goal', [['', 'All goals']].concat(Object.values(OBJ).map((x) => [x.k, GOAL3[x.k]])), q.obj, 'cpxFobj', { on: !!q.obj })}</div>`;
  }
  // seed: who set each campaign, and the uplift / share of the target list it asks for
  const SEED3 = { 'CMP-PS20': { u3: 0.25 }, 'CMP-BRK': { u3: 0.2 }, 'CMP-CK': { u3: 0.15 }, 'CMP-SPK': { u3: 0.15 }, 'CMP-DIW': { u3: 0.3 }, 'CMP-CLT': { u3: 0.1 }, 'CMP-WB11': { tr3: 0.5 }, 'CMP-FOE': { tr3: 0.45 }, 'CMP-RPT': { tr3: 0.85 }, 'CMP-WB6': { tr3: 0.6 }, 'CMP-SNP1': { tr3: 0.3 }, 'CMP-WB10': { tr3: 0.3 } };
  D.campaigns.forEach((c) => { Object.assign(c, SEED3[c.id] || {}); c.kind = c.owner === D.manager.name ? 'local' : 'global';
    if (c.kind === 'global') c.setBy = c.owner === 'Sales ops' ? `${VP().name} (VP of Sales)` : `${NH().name} (VP)`;
    if (c.status === 'Draft') { c.status = 'Pending Approval'; c.submitted = c.submitted || c.created; } });
  /* ---------- keep the shared record in step (Command Centre, My Team and Home read target / achieved) ---------- */
  function sync3(c) { try { const M = m3(c); Object.assign(c, { target: Math.round(M.target), achieved: Math.round(M.result) }); } catch (e) { /* keep the old values */ } }
  D.campaigns.forEach(sync3);
  P.cpM3 = (c) => m3(c);
  /* 7 Dec audit: the shared record was synced once at load, before the order records settle, so Overview and Command Centre showed
     different achieved / target figures from the Campaigns page. Re-sync the live and recent ones before each page renders. */
  const rn0 = P.render; if (rn0) P.render = function () { try { D.campaigns.forEach((c) => { if (c.status !== 'Draft') sync3(c); }); } catch (e) { /* keep */ } return rn0.apply(this, arguments); };

  /* ======================================================================================================
     18 Nov 2026, second pass (think.md §8): four KPIs with ✦ AI, What To Do Now (AI cards), campaign cards with a switch,
     Customers in live campaigns, SE contribution, Dark store contribution; campaign page with Back; Request a Campaign as steps.
     Behind = under 90% of where it should be by today (house rule: red under 90% of pace).
     ====================================================================================================== */
  const BH4 = 0.9;
  const kfmt4 = (M, v) => (M.P3 ? P.inr(v, { k: 1 }).replace(/k$/, 'K') : P.num(Math.round(v)));
  const xt4 = (a, b) => `${a}<small>/${b}</small>`;
  const geo4 = (c) => { const g = c.geo || {}; if (g.ses) return plural(geoSes(c).length, 'chosen SE'); if ((g.stores || []).length) return g.stores.length > 2 ? `${g.stores.length} dark stores` : g.stores.map(short).join(', '); if ((g.cities || []).length) return g.cities.map((x) => (D.cityById[x] || {}).name || x).join(', '); if ((g.cohorts || []).length) return g.cohorts.join(', ') + ' cohort'; return (g.clusters || []).join(' + ') || 'Whole team'; };
  const dates4 = (c) => { const a = dOf(c.start), b = dOf(c.end); return a && b && a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MON[b.getMonth()]}` : `${esc(c.start)} to ${esc(c.end)}`; };
  const MOVES4 = { partnr: 'Partnr GMV', cross: 'Retail GMV', first: 'New customers', react: 'Unique ordering customers', repeat: 'Unique ordering customers' };
  const st4 = (M) => (M.status === 'na' ? 'na' : M.status === 'early' ? 'early' : M.done ? (M.result >= M.target ? 'hit' : 'missed') : M.pace != null && M.pace < BH4 ? 'behind' : 'on');
  const sev4 = (M) => (st4(M) === 'behind' ? (M.pace < 0.75 ? 'neg' : 'warn') : st4(M) === 'missed' ? 'neg' : ''); // final pass: amber 75–90% of pace, red under 75%
  const rowSt4 = (r, M) => (r.st === 'na' ? 'na' : r.pace != null && r.pace < BH4 && r.res < r.tgt ? 'behind' : 'on');

  /* ---------- card visuals: product photo · drawn city illustration · goal icon ---------- */
  const ILL4 = {
    delhi: '<svg viewBox="0 0 160 80" aria-hidden="true"><path d="M0 70h160" stroke="currentColor" stroke-width="1.5"/><path d="M58 70V30h44v40M64 70V40a16 16 0 0 1 32 0v30M54 30h52M56 24h48v6H56zM62 18h36v6H62zM74 12h12v6H74z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 70v-14h10v14M28 70V50h8v20M120 70V48h10v22M134 70V58h12v12" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/><circle cx="132" cy="18" r="7" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"/></svg>',
    ncr: '<svg viewBox="0 0 160 80" aria-hidden="true"><path d="M0 70h160" stroke="currentColor" stroke-width="1.5"/><path d="M18 70V34h16v36M22 40h8M22 48h8M22 56h8M40 70V22h18v48M44 28h10M44 36h10M44 44h10M44 52h10M64 70V40h14v30M84 70V14h20v56M88 20h12M88 28h12M88 36h12M88 44h12M88 52h12M110 70V44h14v26M130 70V30h16v40M134 36h8M134 44h8M134 52h8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M94 14V6" stroke="currentColor" stroke-width="1.2"/></svg>',
  };
  function visual4(c) {
    const ks = (c.skus || []).map((k) => D.skuById[k]).filter((k) => k && k.img).filter((k, i, a) => a.findIndex((x) => x.img === k.img) === i); // one picture per distinct image
    if (PROD3(c) && ks.length) return `<div class="cq4-vis prod"><img src="assets/${esc(ks[0].img)}" alt="" loading="lazy">${ks[1] ? `<img src="assets/${esc(ks[1].img)}" alt="" loading="lazy">` : ''}</div>`;
    if (PROD3(c)) { const pk = D.skus.find((k) => k.partnr && k.img); if (pk) return `<div class="cq4-vis prod"><img src="assets/${esc(pk.img)}" alt="" loading="lazy"></div>`; }
    const g = c.geo || {}; const area = (g.stores || []).length || (g.cities || []).length;
    if (area) { const ses = geoSes(c); const delhi = (g.cities || []).includes('DEL') || ses.filter((s) => s.city === 'DEL').length > ses.length / 2; return `<div class="cq4-vis area ${delhi ? 'delhi' : 'ncr'}">${delhi ? ILL4.delhi : ILL4.ncr}<span>${esc(delhi ? 'Delhi' : P.uniq(ses.map((s) => (D.cityById[s.city] || {}).name).filter(Boolean)).slice(0, 2).join(' · ') || 'NCR')}</span></div>`; }
    return `<div class="cq4-vis goal g-${c.obj}">${ic(OBJ[c.obj].icon, 34)}<span>${esc(GOAL3[c.obj])}</span></div>`;
  }
  const tag4 = (c) => `<span class="cq4-tag ${KIND3(c)}">${KIND3(c) === 'local' ? 'Local · yours' : `Global · ${esc(SETBY3(c).split(' (')[0])}`}</span>`;
  const bar4 = (M) => { const W = (x) => (clamp(x, 0, 1) * 100).toFixed(1) + '%'; const bh = st4(M) === 'behind' || st4(M) === 'missed';
    void bh; return `<div class="cq4-bar ${sev4(M)}" role="img" aria-label="${P.pct(M.ach)} of target"><i style="width:${W(M.ach)}"></i>${M.done ? '' : `<b style="left:${W(M.T.share)}" title="Expected by today"></b>`}</div>`; };
  const STL4 = { on: ['On pace', ''], behind: ['Behind', 'neg'], slight: ['Slightly behind', 'warn'], early: ['Too early', 'mute'], hit: ['Target met', ''], missed: ['Missed', 'neg'], na: ['Not live', 'mute'] };
  const stTag4 = (k) => pill3(STL4[k][0], STL4[k][1]);
  function whoBehind4(M) {
    const bh = M.rows.filter((r) => rowSt4(r, M) === 'behind').sort((a, b) => (a.pace || 0) - (b.pace || 0));
    if (!bh.length) return '';
    const ex = bh.filter((r) => r.gap === 'Execution').length;
    const html = `<b>${plural(bh.length, 'SE')} behind on ${esc(M.c.name)}.</b> ${ex ? `${ex} haven't worked their list (execution)` : ''}${ex && bh.length - ex ? ', ' : ''}${bh.length - ex ? `${bh.length - ex} visit but few order (conversion)` : ''}. Furthest behind: ${bh.slice(0, 4).map((r) => `${esc(r.s.name)} (${P.pct(r.pace)}, ${esc(short(r.s.store))})`).join(', ')}${bh.length > 4 ? ` and ${bh.length - 4} more` : ''}.`;
    return `<span class="cq4-who">${P.kai(html, hrefC(M.c) + '?ses=1')}<span>Who's behind · ${bh.length}</span></span>`;
  }
  /* 18 Nov (user, reference card): compact header (thumbnail · name · set by · status), tag row, result, grey inset of four facts, quick-actions footer */
  function thumb6(c) {
    const ks = (c.skus || []).map((k) => D.skuById[k]).filter((k) => k && k.img); const pk = PROD3(c) && !ks.length ? D.skus.find((k) => k.partnr && k.img) : null; const im = ks[0] || pk;
    if (PROD3(c) && im) return `<span class="cq7-th prod"><img src="assets/${esc(im.img)}" alt="" loading="lazy"></span>`;
    const g = c.geo || {}; if ((g.stores || []).length || (g.cities || []).length) return `<span class="cq7-th area">${ic('pin', 22)}</span>`;
    return `<span class="cq7-th goal g-${c.obj}">${ic(OBJ[c.obj].icon, 22)}</span>`;
  }
  /* 19 Nov user (Campaigns review): the card redone. Fixed structure so every card has the same height:
     header (picture · name · who set it · status) → the number it moves (result / target, blue bar, expected marker) →
     three facts (SEs · region · days) → one footer line (SEs behind, said plainly, opening the SE list; or the one action) */
  function card4(c, seOK) {
    const M = m3(c, seOK); const k = st4(M); const live = LIVE(c);
    const by = KIND3(c) === 'local' ? 'Local' : 'Global';
    const st = live ? pill3('Live', 'pos') : c.status === 'Completed' ? pill3('Completed', 'done') : c.status === 'Upcoming' ? pill3(`Starts ${c.start}`, 'info') : c.status === 'Changes requested' ? pill3('Changes requested', 'neg') : ['Pending Approval', 'Draft'].includes(c.status) ? pill3('Requested', 'warn') : pill3(ST[c.status] ? ST[c.status].l : c.status, 'mute'); void stTag4;
    const W = (x) => (clamp(x, 0, 1) * 100).toFixed(1) + '%';
    let mid;
    if (live || c.status === 'Completed') {
      const tone = k === 'early' || k === 'na' ? '' : M.done ? (M.ach >= 1 ? 'st-g' : 'st-r') : M.pace >= 0.995 ? 'st-g' : M.pace >= 0.85 ? 'st-a' : 'st-r'; // same three bands as the bar
      mid = `<div class="cqa-v"><b class="num">${kfmt4(M, M.result)}</b><small>/ ${kfmt4(M, M.target)}</small></div>
        <div class="cqa-bar" title="${P.pct(M.ach)} of target${M.done ? '' : ` · should be at ${kfmt4(M, M.sb)} by today`}"><i class="${k === 'early' || k === 'na' ? '' : M.done ? (M.ach >= 1 ? 'g' : 'r') : M.pace >= 0.995 ? 'g' : M.pace >= 0.85 ? 'w' : 'r'}" style="width:${W(M.ach)}"></i>${M.done ? '' : `<u style="left:${W(M.T.share)}"></u>`}</div>
        <div class="cqa-s"><span class="${tone}">${M.done ? `Ended at ${P.pct(M.ach)} of target` : k === 'early' ? 'Too early to judge' : (M.pace >= 0.995 && M.pace <= 1.005 ? 'On pace' : M.pace > 1 ? `${P.pct(M.pace - 1)} ahead of pace` : `${P.pct(1 - M.pace)} behind pace`)}</span></div>`;
    } else {
      const note = c.status === 'Changes requested' ? `<span class="st-r">${esc(NH().name.split(' ')[0])} asked for changes</span>` : c.status === 'Pending Approval' ? `With ${esc(NH().name)} since ${esc(c.submitted || c.created)}` : c.status === 'Upcoming' ? `Starts ${esc(c.start)}` : esc(ST[c.status] ? ST[c.status].l : c.status);
      mid = `<div class="cqa-v"><b class="num">${kfmt4(M, M.target)}</b><small>target</small></div><div class="cqa-bar e"></div><div class="cqa-s"><span>${note}</span></div>`;
    }
    const soon = ['Upcoming', 'Pending Approval', 'Changes requested', 'Draft'].includes(c.status); const din = Math.max(0, Math.round((dOf(c.start) - TODAY) / DAY));
    const third = live ? ['Days left', `${M.T.calLeft}`] : soon ? ['Starts', din ? `in ${plural(din, 'day')}` : 'today'] : ['Ended', esc(c.end)];
    const facts = `<div class="cqa-f cqa-f2"><div><em>${third[0]}</em><b>${third[1]}</b></div><div><em>Dates</em><b>${esc(c.start)} to ${esc(c.end)}</b></div></div>`; /* 3 Dec user: cards carry less text */
    let foot = '';
    if (live) { const bh = M.rows.filter((r) => rowSt4(r, M) === 'behind').length;
      foot = `<span class="${bh ? 'st-r' : 'st-g'}">${bh ? `<b>${bh}</b> of ${M.rows.length} SEs behind pace` : 'All SEs on pace'}</span><a class="cqa-go" href="${hrefC(c)}#cq5-ses" data-stop="1">View SEs${ic('right', 14)}</a>`; }
    else if (c.status === 'Upcoming') { const sk = (c.skus || []).map((x) => (D.skuById[x] || {}).name).filter(Boolean).slice(0, 3); const of = c.offer && offerById[c.offer]; foot = `<span>${plural(M.R.ses.length, 'SE')} to brief</span>${xsBtn('Brief SEs', nudgeAttr(M.R.ses.map((s) => s.id), `${c.name} starts ${c.start}.${sk.length ? ' Pitch: ' + sk.join(', ') + '.' : ''}${of ? ' Offer: ' + of.name + '.' : ''} Your campaign customers will be first in your plan.`, c.id + '|brief'), 'send')}`; }
    else if (c.status === 'Changes requested') foot = `<span class="st-r">Needs your changes</span><button type="button" class="btn xs" data-act="go" data-href="#/campaigns/new?id=${c.id}">${ic('edit', 13)}Edit request</button>`;
    else if (c.status === 'Pending Approval') foot = `<span>Waiting for approval</span><a class="cqa-go" href="${hrefC(c)}">View request${ic('right', 14)}</a>`;
    else if (['Completed', 'Cancelled', 'Rejected'].includes(c.status)) foot = `<span>${c.status === 'Completed' ? (M.ach >= 1 ? '<span class="st-g">Target met</span>' : '<span class="st-r">Target missed</span>') : esc(c.status)}</span><button type="button" class="btn xs" data-act="go" data-href="#/campaigns/new?src=${c.id}">${ic('refresh', 13)}Run again</button>`;
    return `<article class="cc5 cqa-card" data-act="go" data-href="${hrefC(c)}">
      <div class="cqa-hd">${thumb6(c)}<div class="cqa-tt"><h4 title="${esc(c.name)}">${esc(c.name)}</h4><span>${by}</span></div>${st}</div>
      <div class="cqa-m"><em>${esc(MOVES4[c.obj])}</em>${mid}</div>${facts}
      <div class="cqa-ft" data-stop="1">${foot}</div></article>`;
  }
  function card4old(c, seOK) {
    const M = m3(c, seOK); const k = st4(M); const scope = `${plural(M.R.ses.length, 'SE')} · ${esc(geo4(c))}`;
    let res = '', foot = '';
    if (LIVE(c) || c.status === 'Completed') {
      res = `<div class="cq4-res"><div class="cq4-rv"><b class="num">${kfmt4(M, M.result)}</b><small>/ ${kfmt4(M, M.target)}${esc(unit3(M))}</small>${stTag4(k === 'behind' && sev4(M) === 'warn' ? 'slight' : k)}</div>${bar4(M)}<div class="cq4-rs">${M.done ? `Ended at ${P.pct(M.ach)} of target` : k === 'early' ? 'Too early to judge' : `Expected by today: ${kfmt4(M, M.sb)}`}</div></div>`;
      foot = c.status === 'Completed' ? `<button type="button" class="btn xs" data-act="go" data-href="#/campaigns/new?src=${c.id}">${ic('refresh', 13)}Run again</button>` : whoBehind4(M);
    } else if (c.status === 'Upcoming') {
      const ids = M.R.ses.map((s) => s.id); const sk = (c.skus || []).map((x) => (D.skuById[x] || {}).name).filter(Boolean).slice(0, 3); const of = c.offer && offerById[c.offer];
      res = `<div class="cq4-res"><div class="cq4-rv"><b class="num">${kfmt4(M, M.target)}</b><small>${(unit3(M) || '').trim() ? esc((unit3(M) || '').trim()) + ' target' : 'target'}</small>${pill3(`Starts ${c.start}`, 'mute')}</div></div>`;
      foot = xsBtn('Brief SEs', nudgeAttr(ids, `${c.name} starts ${c.start}.${sk.length ? ' Pitch: ' + sk.join(', ') + '.' : ''}${of ? ' Offer: ' + of.name + '.' : ''} Your campaign customers will be first in your plan.`, c.id + '|brief'), 'send');
    } else if (['Pending Approval', 'Changes requested'].includes(c.status)) {
      res = `<div class="cq4-res"><div class="cq4-rv"><b class="num">${kfmt4(M, M.target)}</b><small>${esc((unit3(M) || '').trim() || 'target')} asked</small>${c.status === 'Changes requested' ? pill3('Changes requested', 'neg') : pill3('Waiting', 'mute')}</div><div class="cq4-rs">${c.status === 'Changes requested' ? `${esc(NH().name.split(' ')[0])}: ${esc(c.ask || '')}` : `With ${esc(NH().name)} since ${esc(c.submitted || c.created)}`}</div></div>`;
      foot = c.status === 'Changes requested' ? `<button type="button" class="btn xs" data-act="go" data-href="#/campaigns/new?id=${c.id}">${ic('edit', 13)}Edit request</button>` : '';
    } else { res = `<div class="cq4-res"><div class="cq4-rs">${esc(ST[c.status] ? ST[c.status].l : c.status)}${c.cancelWhy ? ' · ' + esc(c.cancelWhy) : ''}</div></div>`; foot = `<button type="button" class="btn xs" data-act="go" data-href="#/campaigns/new?src=${c.id}">Run again</button>`; }
    return `<article class="cc5 cq4-card" data-act="go" data-href="${hrefC(c)}">${visual4(c)}<div class="cq4-cb"><div class="cq4-ct">${tag4(c)}</div><h4>${esc(c.name)}</h4><p>Counts toward ${esc(MOVES4[c.obj])}${promotes3(c) !== MOVES4[c.obj] ? ' · ' + esc(promotes3(c)) : ''}</p>${res}
      <dl class="cq4-meta"><div><dt>Who</dt><dd>${scope}</dd></div><div><dt>When</dt><dd>${dates4(c)}${LIVE(c) ? ` · ${plural(M.T.calLeft, 'day')} left` : ''}</dd></div></dl>${foot ? `<div class="cq4-cf" data-stop="1">${foot}</div>` : ''}</div></article>`;
  }

  /* ======================================================================================================
     OVERVIEW (#/campaigns)
     ====================================================================================================== */
  const TABS4 = [['live', 'Live'], ['soon', 'Starting Soon'], ['requested', 'Requested'], ['past', 'Past']];
  P.C.cq4Status = (v) => { P.S.cq4st = v || ''; };
  const inTab4 = (c, k) => (k === 'live' ? LIVE(c) : k === 'soon' ? c.status === 'Upcoming' : k === 'requested' ? ['Draft', 'Pending Approval', 'Changes requested'].includes(c.status) : ['Completed', 'Cancelled', 'Rejected'].includes(c.status));
  P.A.cq4Tab = (d) => { P.go(P.href({ tab: d.v === 'live' ? null : d.v })); if (d.scroll) setTimeout(() => { const e = document.getElementById('cq4-all'); if (e) e.scrollIntoView({ block: 'start' }); }, 60); return false; };
  function overview4(R) {
    const q = qf(R); const seOK = seOKf(q); const LEG4 = { scheduled: 'soon', upcoming: 'soon', completed: 'past', pending: 'requested', draft: 'requested' };
    const tab = TABS4.some((t) => t[0] === R.q.tab) ? R.q.tab : LEG4[R.q.tab] || 'live';
    const scoped = D.campaigns.filter((c) => inView(c, Object.assign({}, q, { st: '' })));
    const LM = scoped.filter(LIVE).map((c) => m3(c, seOK)).filter((M) => M.live);
    const judged = LM.filter((M) => ['on', 'behind'].includes(st4(M)));
    const onN = judged.filter((M) => st4(M) === 'on').length;
    // unique customers across live target lists
    const U = new Map(); LM.forEach((M) => M.R.X.forEach((x) => { const e = U.get(x.m.id) || { ct: false, cv: false, n: 0 }; e.n++; e.ct = e.ct || !!x.contact; e.cv = e.cv || x.conv; U.set(x.m.id, e); }));
    const uT = U.size, uC = [...U.values()].filter((e) => e.ct).length, uV = [...U.values()].filter((e) => e.cv).length;
    // SEs: one figure per SE across their live campaigns
    const SE = new Map(); judged.forEach((M) => M.rows.forEach((r) => { if (r.st === 'na') return; const e = SE.get(r.id) || { s: r.s, a: 0, e: 0, camps: [], ex: 0, co: 0 };
      e.a += r.res / Math.max(1, M.target); e.e += r.sb / Math.max(1, M.target); const rs = rowSt4(r, M); e.camps.push({ M, r, rs }); if (rs === 'behind') { if (r.gap === 'Execution') e.ex++; else e.co++; } SE.set(r.id, e); }));
    const SA = [...SE.values()].map((e) => { const pace = e.e ? e.a / e.e : null; const behind = pace != null && pace < BH4; return Object.assign(e, { pace, behind, gap: behind ? (e.ex >= e.co ? 'Execution' : 'Conversion') : null }); });
    const seBh = SA.filter((e) => e.behind); const exN = seBh.filter((e) => e.gap === 'Execution').length;
    const reqs = scoped.filter((c) => ['Pending Approval', 'Changes requested'].includes(c.status)); const chg = reqs.filter((c) => c.status === 'Changes requested').length;
    const worst = judged.filter((M) => st4(M) === 'behind').sort((a, b) => (a.pace || 0) - (b.pace || 0))[0];

    /* Q1-Q5 at a glance · each KPI explains itself on ✦ */
    const kpis = `<div class="c5-row cq4-k">
      ${P.kpiCard({ l: 'Live campaigns on pace', icon: 'target', v: xt4(P.num(onN), P.num(judged.length)), foot: [judged.length - onN ? `<span class="st-r">Behind · <b>${judged.length - onN}</b></span>` : '<span class="st-g">None behind</span>'] /* 19 Nov user: KPI subtexts in status colour */, href: P.href({ tab: null }) + '#cq4-all',
        ai: worst ? `Furthest behind: <b>${esc(worst.c.name)}</b>, heading for ${kfmt4(worst, worst.forecast)} of ${kfmt4(worst, worst.target)}.` : `All ${judged.length} live campaigns are on pace.`, aiMore: P.href({ tab: null }) })}
      ${(() => { const C8 = conv8(LM); return P.kpiCard({ l: 'Customers who ordered', icon: 'users', v: xt4(P.num(C8.cred), P.num(uT)), foot: [`${P.num(C8.own)} more ordered on their own`], href: P.href({ tab: null }) + '#cq4-all',
        ai: `<b>${P.num(C8.cred)}</b> ordered after their SE pitched the campaign; ${P.num(uT - uC)} on the lists haven't been contacted yet.` }); })()}
      ${P.kpiCard({ l: 'SEs behind on campaigns', icon: 'activity', v: xt4(P.num(seBh.length), P.num(SA.length)), foot: [`<span class="${exN ? 'st-r' : 'st-g'}"><b>${exN}</b> haven't worked their list</span>`], href: '#cq4-se',
        ai: `Nudge the ${exN} who haven't visited their list; call the ${seBh.length - exN} who visit but don't convert.`, aiMore: '#cq4-se' })}
      ${P.kpiCard({ l: 'Your campaign requests', icon: 'send', v: P.num(reqs.length), foot: [chg ? `<span class="st-r">Needs changes · <b>${chg}</b></span>` : reqs.length ? 'waiting for approval' : 'nothing waiting'], href: P.href({ tab: 'requested' }),
        /* 22 Dec user: a status count, not an insight: no AI note, the card opens the requests */ })}
    </div>`;

    /* What To Do Now: three cards at most, each = what is happening (a number) · why · one action */
    const todo = [];
    if (worst) { const bh = worst.rows.filter((r) => rowSt4(r, worst) === 'behind'); const ex = bh.filter((r) => r.gap === 'Execution'); const grp = ex.length >= bh.length - ex.length ? ex : bh.filter((r) => r.gap !== 'Execution'); const ids = dedupe(grp.map((r) => r.id), 'c4').keep;
      todo.push({ t: `${worst.c.name} is ${P.pct(1 - worst.pace)} behind with ${plural(worst.T.calLeft, 'day')} left`, why: `${plural(grp.length, 'SE')} ${ex.length >= bh.length - ex.length ? "haven't visited their target customers" : 'visit but few customers order'}.`, a: ids.length ? xsBtn(`Nudge ${ids.length} SEs`, nudgeAttr(ids, msg3(worst.c, ex.length >= bh.length - ex.length ? 'Execution' : 'Conversion'), worst.c.id + '|c4'), 'send') : `<a class="btn xs" href="${hrefC(worst.c)}">Open</a>` }); }
    const ending = judged.filter((M) => M !== worst && M.T.calLeft <= 7 && M.forecast < M.target).sort((a, b) => a.T.calLeft - b.T.calLeft)[0];
    if (ending) { const bh = ending.rows.filter((r) => rowSt4(r, ending) === 'behind').sort((a, b) => (a.pace || 0) - (b.pace || 0)); const r0 = bh[0];
      todo.push({ t: `${ending.c.name} ends in ${plural(ending.T.calLeft, 'day')}, heading for ${P.pct(ending.forecast / Math.max(1, ending.target))} of target`, why: `${plural(ending.target - ending.result > 0 ? Math.ceil(ending.target - ending.result) : 0, ending.P3 ? 'rupee' : 'more ' + GOAL3[ending.c.obj].toLowerCase().replace(/s$/, ''))} still needed${r0 ? `; ${esc(r0.s.name)} is furthest behind (${P.pct(r0.pace)})` : ''}.`.replace(/^\d+ rupees?/, kfmt4(ending, ending.target - ending.result)), a: r0 ? `<button type="button" class="btn xs" ${callAttr(r0.s)}>${ic('phone', 13)}Call ${esc(first(r0.s.name))}</button>` : '' }); }
    const soon = scoped.filter((c) => c.status === 'Upcoming' && (dOf(c.start) - TODAY) / DAY <= 7).sort((a, b) => dOf(a.start) - dOf(b.start))[0];
    if (soon && todo.length < 3) { const Ms = m3(soon, seOK); const sk = (soon.skus || []).map((x) => (D.skuById[x] || {}).name).filter(Boolean).slice(0, 3); const of = soon.offer && offerById[soon.offer];
      todo.push({ t: `${soon.name} starts ${soon.start}`, why: `${plural(Ms.R.ses.length, 'SE')} need the pitch${sk.length ? `: ${plural(sk.length, 'product')}` : ''}${of ? ' and the offer' : ''}. Brief them before stand-up.`, a: xsBtn('Brief SEs', nudgeAttr(Ms.R.ses.map((s) => s.id), `${soon.name} starts ${soon.start}.${sk.length ? ' Pitch: ' + sk.join(', ') + '.' : ''}${of ? ' Offer: ' + of.name + '.' : ''} Your campaign customers will be first in your plan.`, soon.id + '|brief'), 'send') }); }
    // a request that needs changes is the CM's to fix (final pass: fills the third card)
    const chgC = scoped.find((c) => c.status === 'Changes requested');
    if (chgC && todo.length < 3) todo.push({ t: `${chgC.name}: changes requested`, why: `${esc(NH().name.split(' ')[0])} asked: “${esc(((t) => (t.length > 80 ? t.slice(0, t.lastIndexOf(' ', 80)) + '…' : t))(String(chgC.ask || 'please revise')))}”`, a: `<button type="button" class="btn xs" data-act="go" data-href="#/campaigns/new?id=${chgC.id}">${ic('edit', 13)}Edit request</button>` });
    // gaps no campaign covers are now in Suggested Campaigns
    const todoH = todo.length ? `<section class="cq4-todo"><div class="cq4-todoh">${ic('sparkle', 16)}<h3>Campaigns needing action</h3></div><div class="cq4-tcs">${todo.slice(0, 3).map((x) => `<div class="cq4-tc"><b>${esc(x.t)}</b><p>${x.why}</p><div class="cq4-ta">${x.a}</div></div>`).join('')}</div></section>` : '';

    /* All Campaigns: cards, switch on the right, no outer frame */
    const cnt = (k) => scoped.filter((c) => inTab4(c, k)).length;
    const sw = `<div class="cq4-seg" role="tablist" aria-label="Campaigns to show">${TABS4.map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-act="cq4Tab" data-v="${k}">${l} <span>${cnt(k)}</span></button>`).join('')}</div>`;
    const ORD4 = ['live', 'soon', 'requested', 'past']; const grpOf = (c) => ORD4.findIndex((k) => inTab4(c, k));
    const list = scoped.filter((c) => grpOf(c) >= 0).sort((a, b) => grpOf(a) - grpOf(b) || (grpOf(a) === 0 ? (m3(a, seOK).pace || 9) - (m3(b, seOK).pace || 9) : grpOf(a) === 1 ? dOf(a.start) - dOf(b.start) : dOf(b.end) - dOf(a.end))); void sw;
    /* 22 Dec user: a status filter on the right of All campaigns, only the main states */
    const fst = ORD4.includes(P.S.cq4st) ? P.S.cq4st : '';
    const stF = P.ddF('cq4-st', 'Status', [['', 'All', list.length], ['live', 'Live', cnt('live')], ['soon', 'Starting soon', cnt('soon')], ['requested', 'Pending approval', cnt('requested')], ['past', 'Completed', cnt('past')]], fst, 'cq4Status', { on: !!fst });
    const shown = fst ? list.filter((c) => inTab4(c, fst)) : list;
    const all = `<section class="cq4-all" id="cq4-all"><div class="cq4-sh"><h3>All Campaigns</h3><span class="cq4-shn">${P.num(shown.length)}</span><span class="sp" style="flex:1"></span>${stF}</div>${seOK ? `<div class="cpx-note">${ic('info', 13)}<span>Showing ${esc(q.se ? D.seById[q.se].name : P.scopeLabel())}: each target is the sum of these SEs' targets.</span></div>` : ''}
      <div class="cq4-grid">${shown.map((c) => card4(c, seOK)).join('') || `<div class="cq4-empty">${tab === 'requested' ? 'No requests waiting.' : tab === 'soon' ? 'Nothing starts soon.' : 'Nothing here.'}</div>`}</div></section>`;

    /* Customers in Live Campaigns (old layout, no table): targeted → contacted → converted */
    const UV = [...U.values()]; const fsg = [['#163a7f', 'Converted', uV], ['#9db7ec', 'Contacted, not converted', UV.filter((e) => e.ct && !e.cv).length], ['#e3e8f1', 'Not contacted', UV.filter((e) => !e.ct && !e.cv).length]];
    const pb = (v, of, cls) => `<span class="cq4-pb ${cls || ''}"><i style="width:${(clamp(of ? v / of : 0, 0, 1) * 100).toFixed(1)}%"></i></span>`;
    const cust = `<section class="cc5 cpx-c s12 cq4-cust" id="cq4-cust">${head3('Customers in Live Campaigns', '', 'Customers on each live campaign’s target list. Contacted = a visit or call from their SE since the start; converted = did what the campaign asks inside its dates. The headline counts each customer once.')}
      <div class="cq4-ch"><b class="num">${P.pct(uT ? uC / uT : 0)}</b><span>of <b>${P.num(uT)}</b> targeted customers contacted · <b>${P.num(uV)}</b> converted</span></div>
      <div class="cq4-sb" role="img" aria-label="Targeted customers by stage">${fsg.filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.03, v / Math.max(1, uT))};background:${P.fill(c)}" title="${esc(l)}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cq4-key">${fsg.map(([c, l, v]) => `<span><i style="background:${P.dot(c)}"></i>${l} <b class="num">${P.num(Math.max(0, v))}</b></span>`).join('')}</div>
      <div class="cq4-crows">${LM.map((M) => `<a class="cq4-crow" href="${hrefC(M.c)}"><span class="cq4-cn">${esc(M.c.name)}<small>${P.num(M.listN)} targeted</small></span><span class="cq4-cs"><em>Contacted</em>${pb(M.visited, M.listN)}<b class="num">${P.num(M.visited)}</b></span><span class="cq4-cs"><em>Converted</em>${pb(M.R.converted, M.listN, 'dk')}<b class="num">${P.num(M.R.converted)}</b></span></a>`).join('')}</div></section>`;

    /* SE Contribution (old layout + house table): behind first, then on pace; Execution / Conversion; action sticky right */
    const seAll = R.q.sex === 'all'; const seRows = seBh.slice().sort((a, b) => (a.pace || 0) - (b.pace || 0)).concat(SA.filter((e) => !e.behind).sort((a, b) => (b.pace || 0) - (a.pace || 0)));
    const onSE = SA.length - seBh.length; const coN = seBh.length - exN;
    const seSeg = [['#163a7f', 'On pace', onSE], ['#c8423b', 'Behind · execution', exN], ['#ecb3ae', 'Behind · conversion', coN]];
    const seTr = (e) => { const w = e.camps.filter((x) => x.rs === 'behind').sort((a, b) => (a.r.pace || 0) - (b.r.pace || 0))[0];
      return `<tr><td><a class="cq4-who2" href="${P.L.se(e.s.id, 'campaigns')}">${P.av(e.s.name, e.s.photo, 'sm')}<span><b>${esc(e.s.name)}</b><small>${esc(e.s.cohort || '')} cohort · ${esc(short(e.s.store))}</small></span></a></td>
        <td><span class="cq4-ctags">${e.camps.map((x) => `<span class="cq4-ctag ${x.rs === 'behind' ? 'neg' : ''}" title="${esc(x.M.c.name)}: ${P.pct(x.r.pace)} of where it should be">${esc(x.M.c.name.split(' ').slice(0, 2).join(' '))}</span>`).join('')}</span></td>
        <td><span class="cq4-prog">${pb(e.a, e.e || 1, e.behind ? 'neg' : '')}<b class="num ${e.behind ? 'neg' : ''}">${P.pct(e.pace)}</b></span></td>
        <td>${e.gap ? `<span class="cq4-gap ${e.gap === 'Execution' ? 'ex' : 'co'}">${e.gap}</span>` : pill3('On pace')}</td>
        <td class="cq4-act">${e.behind && w ? iconBtns(e.s, msg3(w.M.c, e.gap), w.M.c.id + '|c4') : ''}</td></tr>`; };
    const seC = `<section class="cc5 cpx-c s12 cq4-sec" id="cq4-se">${head3('SE Contribution', seRows.length > 8 ? `<a class="cc-va" href="${P.href({ sex: seAll ? null : 'all' })}#cq4-se">${seAll ? 'Show fewer' : `View all ${seRows.length}`}</a>` : '', 'Each SE across their live campaigns, every campaign weighted by its own target. Behind = under 90% of where they should be by today. Execution = hasn’t visited enough of their target customers; Conversion = visits, but few orders.')}
      <div class="cq4-ch"><b class="num">${xt4(P.num(onSE), P.num(SA.length))}</b><span>SEs on pace across their live campaigns</span></div>
      <div class="cq4-sb" role="img" aria-label="SEs by status">${seSeg.filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.03, v / Math.max(1, SA.length))};background:${P.fill(c)}" title="${esc(l)}: ${v}"></i>`).join('')}</div>
      <div class="cq4-key">${seSeg.map(([c, l, v]) => `<span><i style="background:${P.dot(c)}"></i>${l} <b class="num">${v}</b></span>`).join('')}</div>
      <div class="cq4-tw"><table class="cq4-t"><thead><tr><th>SE</th><th>Campaigns</th><th>Progress</th><th>Gap</th><th class="cq4-act">Action</th></tr></thead><tbody>${(seAll ? seRows : seRows.slice(0, 8)).map(seTr).join('')}</tbody></table></div></section>`;

    /* Dark Store Contribution (old layout): every store, on pace and behind, red bar when behind */
    const STS = new Map(); judged.forEach((M) => M.rows.forEach((r) => { if (r.st === 'na') return; const e = STS.get(r.s.store) || { st: r.s.store, a: 0, e: 0, ses: new Set(), camps: new Set(), obj: M.c.obj, nc: 0 }; e.a += r.res / Math.max(1, M.target); e.e += r.sb / Math.max(1, M.target); e.ses.add(r.id); e.camps.add(M.c.id); e.nc += r.list - r.visited; STS.set(r.s.store, e); }));
    const SS = [...STS.values()].map((e) => Object.assign(e, { pace: e.e ? e.a / e.e : null })).sort((a, b) => (a.pace == null ? 9 : a.pace) - (b.pace == null ? 9 : b.pace));
    const sBh = SS.filter((e) => e.pace != null && e.pace < BH4).length; const stAll = R.q.stx === 'all';
    const stC = `<section class="cc5 cpx-c s12 cq4-sec" id="cq4-st">${head3('Dark Store Contribution', SS.length > 8 ? `<a class="cc-va" href="${P.href({ stx: stAll ? null : 'all' })}#cq4-st">${stAll ? 'Show fewer' : `View all ${SS.length}`}</a>` : '', 'Each dark store across live campaigns, against the sum of its SEs’ targets. Behind = under 90% of where it should be by today.')}
      <div class="cq4-ch"><b class="num">${xt4(P.num(sBh), P.num(SS.length))}</b><span>dark stores behind across live campaigns</span></div>
      <div class="cq4-sb" role="img" aria-label="Dark stores by status"><i style="flex:${Math.max(0.03, (SS.length - sBh) / Math.max(1, SS.length))};background:#163a7f" title="On pace: ${SS.length - sBh}"></i>${sBh ? `<i style="flex:${Math.max(0.03, sBh / Math.max(1, SS.length))};background:#c8423b" title="Behind: ${sBh}"></i>` : ''}</div>
      <div class="cq4-key"><span><i style="background:#163a7f"></i>On pace <b class="num">${SS.length - sBh}</b></span><span><i style="background:#c8423b"></i>Behind <b class="num">${sBh}</b></span></div>
      <div class="cq4-tw"><table class="cq4-t"><thead><tr><th>Dark store</th><th>Progress</th><th>Status</th><th>Not visited yet</th><th class="cq4-act">Action</th></tr></thead><tbody>${(stAll ? SS : SS.slice(0, 8)).map((e) => { const bh = e.pace != null && e.pace < BH4; return `<tr><td><b>${esc(short(e.st))}</b><div class="cpx-sub">${plural(e.ses.size, 'SE')} · ${plural(e.camps.size, 'campaign')}</div></td><td><span class="cq4-prog">${pb(e.a, e.e || 1, bh ? 'neg' : '')}<b class="num ${bh ? 'neg' : ''}">${P.pct(e.pace)}</b></span></td><td>${bh ? pill3('Behind', 'neg') : pill3('On pace')}</td><td><span class="num">${P.num(e.nc)}</span> <small class="muted">target customers</small></td><td class="cq4-act">${bh ? focus3(e.st, e.obj) : ''}</td></tr>`; }).join('')}</tbody></table></div></section>`;

    void cust; void seC; void stC; // 18 Nov (think.md 8.7): pooled sections cut; breakdowns live on each campaign's page
    /* 19 Nov user: Campaigns by status (as in Campaigns (old)): Active · Scheduled · Completed · Pending approval; no Draft. Each opens its list. */
    const nextUp = scoped.filter((c) => c.status === 'Upcoming').sort((a, b) => dOf(a.start) - dOf(b.start))[0]; const bhN = judged.length - onN;
    const pend = scoped.filter((c) => ['Pending Approval', 'Changes requested'].includes(c.status));
    const SB = [['live', 'Active', LM.length, bhN ? `<span class="neg">Behind pace · ${bhN}</span>` : 'All on pace', '#5cb88e'], ['soon', 'Scheduled', cnt('soon'), nextUp ? `next starts ${esc(nextUp.start)}` : 'none scheduled', '#9db7ec'],
      ['past', 'Completed', scoped.filter((c) => c.status === 'Completed').length, `${scoped.filter((c) => c.status === 'Completed' && m3(c, seOK).ach >= 1).length} met target`, '#c4ccd9'], ['requested', 'Pending approval', pend.length, chg ? `<span class="neg">${chg} need${chg === 1 ? 's' : ''} changes</span>` : pend.length ? `with ${esc(NH().name.split(' ')[0])}` : 'nothing waiting', '#efa266']];
    // 23 Nov user ("shouldn't active be green? why two blues"): Active green (running) · Pending approval orange (waiting on someone) · Scheduled light blue (not started) · Completed grey, last (done). Same colours as the card pills.
    SB.splice(0, SB.length, SB[0], SB[3], SB[1], SB[2]);
    const sbN = P.sum(SB, (x) => x[2]);
    const life = `<section class="cc5 cpx-life1 cqa-life"><div class="cpx-l1h"><h3>Campaigns by status</h3></div><div class="sbar seg cpx-l1b" role="img" aria-label="Campaigns by status">${SB.filter((x) => x[2] > 0).map(([, l, n, , col]) => `<i style="flex:${Math.max(0.06, n / Math.max(1, sbN))};background:${P.fill(col)}" tabindex="0" aria-label="${esc(l)}: ${n}"><span class="cqa-btt" role="tooltip"><b>${esc(l)} · ${n}</b><span>${P.pct(n / Math.max(1, sbN))} of ${sbN} campaigns</span></span></i>`).join('')}</div>
      <div class="cpx-l1k" role="list">${SB.map(([k, l, n, sub, col]) => `<a role="listitem" class="cpx-l1i" href="#cq4-all" data-act="cq4Tab" data-scroll="1" data-v="${k}"><span class="cpx-l1l"><i style="background:${P.dot(col)}"></i>${l} <b class="num">${n}</b></span><span class="cpx-l1s">${sub}</span></a>`).join('')}</div></section>`;
    return `<div class="c5 cpx cq3 cq4"><div class="cqa-top">${kpis}${life}</div>${todoH}${all}${suggest5(scoped, seOK)}</div>`;
  }

  /* ======================================================================================================
     CAMPAIGN PAGE: detail3 + what the SE pitches + the request trail; Back sits beside the name (route title)
     ====================================================================================================== */
  function detail4(R0) {
    const c = find(R0.arg); let h = detail3(R0); if (!c) return h;
    h = h.replace(/<div class="cq3-meta">[\s\S]*?<\/div>/, '');
    const ks = (c.skus || []).map((k) => D.skuById[k]).filter(Boolean); const of = c.offer && offerById[c.offer];
    const pitch = `<section class="cc5 cpx-c s6 cq4-pitch">${head3('What the SE Pitches', '', 'What SEs see for this campaign in their app: the products to pitch and the customer offer (offers come from the pricing team).')}
      ${ks.length ? `<div class="cq4-skus">${ks.slice(0, 6).map((k) => `<div class="cq4-sku"><img src="assets/partnr-oil.webp" alt="" loading="lazy"><span><b>${esc(k.name.replace(/ — /g, ' · '))}</b><small>${esc(k.brand)} · ${P.inr(k.price)}</small></span></div>`).join('')}</div>` : `<p class="muted small">No specific products: SEs work the target list (${esc(GOALDEF3[c.obj] || OBJ[c.obj].rule)}).</p>`}
      <div class="cq4-offer">${ic('tag', 14)}<span>${of ? `<b>${esc(of.name)}</b> · ${esc(of.from)} to ${esc(of.to)} · ${esc(of.elig)}` : 'No customer offer'}</span></div>
      <p class="cq4-do"><em>SEs are told</em> ${esc(c.seDo || OBJ[c.obj].seDo)}</p></section>`;
    const trail = KIND3(c) === 'local' ? `<section class="cc5 cpx-c s6 cq4-trail">${head3('Request Trail', '', 'Who did what on this request, newest first.')}<div class="cq4-tl">${c.hist.slice().reverse().map((x) => `<div class="cq4-tli"><i></i><span><b>${esc(x.what)}</b><small>${esc(x.by)}${x.note ? ' · ' + esc(x.note) : ''}</small></span><em>${esc(x.at)}</em></div>`).join('')}</div></section>` : '';
    const extra = `<div class="c5-row cpx-duo">${pitch}${trail || '<span></span>'}</div>`;
    if (h.includes('<!--RQL-->')) return h.replace('<!--RQL-->', pitch + (trail || ''));
    const end = h.lastIndexOf('</div>'); return h.slice(0, end) + extra + h.slice(end);
  }

  /* ======================================================================================================
     REQUEST A CAMPAIGN: the earlier step layout (steps left, form right) with the client's five inputs
     ====================================================================================================== */
  const STEPS4 = ['Goal and audience', 'Products and offer', 'Dates and name', 'Review and send']; // 20 Nov user: goal, target and who on one page
  const GOALS4 = [['partnr', 'Partnr GMV', 'Sales of Partnr products', 'Partnr GMV'], ['cross', 'A product category', 'Sales of the products you pick', 'Retail GMV'], ['first', 'New customers', 'First ₹1,200+ order from onboarded shops', 'New customers'], ['react', 'Reactivated customers', 'Back after 60+ days without an order', 'Unique ordering customers'], ['repeat', 'Regular buyers ordering again', 'Regulars placing a ₹1,200+ order', 'Unique ordering customers']];
  P.A.cq4Step = (d) => { const w = P.S.rq3; if (!w) return; w.step = clamp((w.step || 1) + +d.d, 1, 4); try { window.scrollTo(0, 0); } catch (e) { /* headless */ } };
  P.A.cq4Go = (d) => { const w = P.S.rq3; if (w) w.step = clamp(+d.s, 1, 4); try { window.scrollTo(0, 0); } catch (e) { /* headless */ } };
  function request4(R) {
    if (R.q.src && !R.q.id && !(P.S.rq3 && P.S.rq3.key === 'src' + R.q.src)) { const s0 = find(R.q.src); if (s0) { P.S.rq3 = null; const w0 = rq3Init(Object.assign({}, R, { q: { id: s0.id } })); delete w0.forId; w0.key = 'src' + R.q.src; w0.name = s0.name.replace(/\s*\(again\)$/, '') + ' (again)'; w0.start = isoD(new Date(TODAY.getTime() + DAY)); w0.end = isoD(new Date(TODAY.getTime() + Math.max(7, timeOf(s0).dur) * DAY)); if (R.q.stores) { w0.mode = 'stores'; w0.stores = P.list(R.q.stores).filter((x) => D.storeById[x]); } if (R.q.u) w0.u = +R.q.u; P.S.rq3 = w0; } }
    const w = rq3Init(R); w.step = w.step || 1; w.obj4 = true; if (w.obj === 'cross') w.what = 'products'; else if (!w.skus.length) w.what = 'goal';
    const c = rq3C(w); const M = m3(c); const ck = rq3Check(w, c, M); const st = w.step;
    const radio = (k, val, title, sub) => `<label class="cpw-rc ${String(w[k]) === String(val) ? 'on' : ''}"><input type="radio" name="cq4-${k}" value="${esc(val)}" data-ch="cq4C" data-k="${k}" ${String(w[k]) === String(val) ? 'checked' : ''}><span><b>${title}</b>${sub ? `<em>${sub}</em>` : ''}</span></label>`;
    const chk = (k, val, label, sub) => `<label class="cpw-ck ${w[k].includes(val) ? 'on' : ''}"><input type="checkbox" value="${esc(val)}" data-ch="cq3Arr" data-k="${k}" ${w[k].includes(val) ? 'checked' : ''}><span>${label}${sub ? `<em>${sub}</em>` : ''}</span></label>`;
    const blk = (t, sub, inner, right) => `<section class="cpw-blk"><div class="cpw-bh ${right ? 'r' : ''}"><div class="cpw-bht"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>${right ? `<div class="cpw-bhr">${right}</div>` : ''}</div>${inner}</section>`;
    const reach = `${plural(M.R.ses.length, 'SE')} · ${plural(new Set(M.R.ses.map((s) => s.store)).size, 'dark store')} · ${P.num(M.listN)} customers on the target list`;
    let body = '';
    if (st === 1) body = blk('Which number should it move?', 'Every campaign moves one of your numbers', `<div class="cpw-grid">${GOALS4.map(([k, l, s, mv]) => radio('obj', k, l, `${s} · moves ${mv}`)).join('')}</div>`);
    if (st === 1) { const pick = w.mode === 'stores' ? D.stores.filter((x) => x.seCount && D.ses.some((s) => s.store === x.id && P.seOK(s))).map((x) => chk('stores', x.id, esc(x.short), plural(x.seCount, 'SE'))).join('')
        : w.mode === 'cities' ? D.cities.filter((x) => D.ses.some((s) => s.city === x.id)).map((x) => chk('cities', x.id, esc(x.name), plural(D.ses.filter((s) => s.city === x.id).length, 'SE'))).join('')
          : w.mode === 'cohorts' ? Object.keys(D.cohorts).map((k) => chk('cohorts', k, esc(k), plural(D.ses.filter((s) => s.cohort === k).length, 'SE'))).join('')
            : w.mode === 'ses' ? `<label class="tsearch cpw-sr">${P.ic('search')}<input data-in="cq3T" data-k="sq" value="${esc(w.sq)}" placeholder="Search your SEs"></label><div class="cpw-ses">${D.ses.slice().sort(P.by('name')).filter((s) => !w.sq || (s.name + ' ' + s.store).toLowerCase().includes(w.sq.toLowerCase())).map((s) => chk('ses', s.id, esc(s.name), esc(short(s.store)))).join('')}</div>` : '';
      body += blk('Who is it for?', reach, `<div class="pseg cq4-who" role="tablist" aria-label="Who is it for">${[['all', 'All my SEs'], ['cohorts', 'SE cohorts'], ['cities', 'Cities'], ['stores', 'Dark stores'], ['ses', 'Chosen SEs']].map(([v, l]) => `<button type="button" role="tab" aria-selected="${w.mode === v}" class="${w.mode === v ? 'on' : ''}" data-act="cq4Mode" data-v="${v}">${l}</button>`).join('')}</div>${pick ? `<div class="cq4-pick ${w.mode === 'ses' ? 'ses' : ''}">${pick}</div>` : ''}`);
      body += blk('Target', '', `<div class="cq4-tg"><div class="fld">${M.P3 ? `<label for="cq4-u">Raise sales of these products by</label><span class="cq4-pc"><input class="inp" id="cq4-u" inputmode="numeric" data-ch="cq4C" data-k="u" value="${esc(w.u)}"><i>%</i></span><span class="hint">Dark-store targets are usually last month + 10 to 15%.</span>` : `<label for="cq4-tr">Share of the target list to convert</label><span class="cq4-pc"><input class="inp" id="cq4-tr" inputmode="numeric" data-ch="cq4C" data-k="tr" value="${esc(w.tr)}"><i>%</i></span><span class="hint">Past campaigns like this reached about this share.</span>`}</div>
        <div class="cqa-aic cq4-sgt"><span class="cpx-lbl">${ic('sparkle', 13)}Suggested target</span><b class="num">${fmt3(M, M.target)}${esc(unit3(M))}</b><span>${M.P3 ? `${w.u || 0}% above what these SEs sold of these products before` : `${w.tr || 0}% of the ${P.num(M.listN)} customers on the target list`}</span></div></div>`);
    }

    if (st === 2) { const qq = (w.q || '').toLowerCase(); const CATL = { lub: 'Oils & lubricants', flt: 'Filters', brk: 'Brakes', trn: 'Transmission', ele: 'Electricals', cab: 'Cables' }; const all = D.skus.filter((k) => !qq || (k.name + ' ' + k.brand + ' ' + (CATL[k.cat] || '')).toLowerCase().includes(qq)).filter((k) => w.obj !== 'partnr' || k.partnr).filter((k) => !w.pcat || k.cat === w.pcat).sort((a, b) => (w.skus.includes(b.id) - w.skus.includes(a.id)) || (b.partnr - a.partnr) || b.orders - a.orders); const lim = w.plim || 40; const skus = all.slice(0, lim); const offs = OFFERS.filter((o) => dOf(o.to) >= TODAY);
      body = blk('Products to pitch', w.obj === 'cross' ? 'Required: the campaign is measured on sales of these products' : w.obj === 'partnr' ? 'Optional: leave empty to count every Partnr product' : 'Optional: products SEs highlight on the visit', `<div class="cpw-skus cq4-skupick">${skus.map((k) => `<label class="cpw-sku ${w.skus.includes(k.id) ? 'on' : ''}"><input type="checkbox" value="${k.id}" data-ch="cq3Arr" data-k="skus" ${w.skus.includes(k.id) ? 'checked' : ''}><img src="assets/partnr-oil.webp" alt="" loading="lazy"><span class="cpw-skn"><b>${esc(k.name.replace(/ — /g, ' · '))}</b><em>${esc(k.brand)} · ₹${P.num(k.price)}</em></span></label>`).join('')}</div>${all.length > lim ? `<button type="button" class="btn sm cq4-more" data-act="cq4More">Show ${Math.min(40, all.length - lim)} more of ${P.num(all.length - lim)}</button>` : ''}`, `<label class="tsearch cpw-sr">${P.ic('search')}<input data-in="cq3T" data-k="q" value="${esc(w.q)}" placeholder="Search products, brands or categories"></label>${P.ddF('cq4-pcat', 'Category', [['', 'All', '']].concat(Object.entries(CATL).map(([k2, l2]) => [k2, l2, ''])), w.pcat || '', 'cq4Pcat', { on: !!w.pcat })}`)
        + blk('Customer offer', 'Link a live offer, or ask the pricing team for a new one', `<div class="fld"><select class="inp" id="cq4-of" aria-label="Customer offer" data-ch="cq4C" data-k="offer"><option value="" ${!w.offer && !w.offNew ? 'selected' : ''}>No offer</option>${offs.map((o) => `<option value="${o.id}" ${w.offer === o.id ? 'selected' : ''}>${esc(o.name)} · ${esc(o.from)} to ${esc(o.to)}</option>`).join('')}<option value="__new" ${w.offNew ? 'selected' : ''}>+ Create a new customer offer</option></select></div>
          ${w.offNew ? `<div class="cq4-newof"><div class="two"><div class="fld"><label for="cq4-onm">Offer name</label><input class="inp" id="cq4-onm" data-in="cq3T" data-k="onm" value="${esc(w.onm || '')}" placeholder="e.g. 5% off on 2 packs of 20W40"></div><div class="fld"><label for="cq4-opc">Discount (%)</label><input class="inp" id="cq4-opc" inputmode="numeric" data-in="cq3T" data-k="opc" value="${esc(w.opc || '')}" placeholder="5"></div></div><div class="two"><div class="fld"><label for="cq4-omn">Minimum order (₹)</label><input class="inp" id="cq4-omn" inputmode="numeric" data-in="cq3T" data-k="omn" value="${esc(w.omn || '')}" placeholder="1500"></div><div class="fld"><label for="cq4-ocap">Maximum discount (₹)</label><input class="inp" id="cq4-ocap" inputmode="numeric" data-in="cq3T" data-k="ocap" value="${esc(w.ocap || '')}" placeholder="300"></div></div><span class="hint">The pricing team approves new offers; it runs for the campaign dates.</span></div>` : ''}
          `); w.incOn = false; }
    if (st === 3) body = blk('When', `${plural(M.T.total, 'working day')} (Sundays excluded)`, `<div class="two"><div class="fld"><label for="cq4-st">Start</label><input type="date" class="inp" id="cq4-st" data-ch="cq4C" data-k="start" value="${esc(w.start)}" min="${isoD(new Date(TODAY.getTime() + DAY))}"></div><div class="fld"><label for="cq4-en">End</label><input type="date" class="inp" id="cq4-en" data-ch="cq4C" data-k="end" value="${esc(w.end)}"></div></div>`)
      + blk('Name', 'Shown to the approver and to SEs', `<div class="two"><div class="fld"><label for="cq4-n">Campaign name</label><input class="inp" id="cq4-n" data-in="cq3T" data-k="name" value="${esc(w.name)}" placeholder="e.g. Okhla reactivation push"></div></div>`);
    if (st === 4) { const stepFor = (t) => (/name|why/i.test(t) ? 3 : /date|start|end|day|week/i.test(t) ? 3 : /product|offer|incentive|sku|pitch/i.test(t) ? 2 : 1);
      const grp = (arr0, cls, t) => { let arr = arr0; if (cls === 'inf') { const al = arr0.filter(([hh]) => /^Runs alongside /.test(hh)); if (al.length > 1) arr = [[`Runs alongside ${al.length} campaigns`, `${al.map(([hh]) => hh.replace(/^Runs alongside /, '').replace(/ \(.*\)$/, '')).join(', ')} · one visit can cover them`]].concat(arr0.filter((x) => !al.includes(x))); } return (arr.length ? `<div class="cq3-rvg ${cls}"><b>${t} · ${arr.length}</b>${arr.map(([hh, e]) => (cls === 'inf' ? `<div class="cq3-rvi"><span>${esc(hh)}</span><em>${esc(e)}</em></div>` : `<button type="button" class="cq3-rvi go" data-act="cq4Go" data-s="${stepFor(hh + ' ' + e)}" title="Go to ${esc(STEPS4[stepFor(hh + ' ' + e) - 1])}"><span>${esc(hh)}</span><em>${esc(e)}</em>${ic('right', 13)}</button>`)).join('')}</div>` : ''); };
      const multi = P.uniq(M.R.ses.map((s) => s.cluster)).length > 1;
      const rows = [[1, 'Goal and target', `${esc((GOALS4.find((x) => x[0] === w.obj) || [0, GOAL3[c.obj]])[1])} · ${fmt3(M, M.target)}${esc(unit3(M))}`], [1, 'Who', esc(reach)], [2, 'Products and offer', `${w.skus.length ? plural(w.skus.length, 'product') : 'No specific products'} · ${w.offNew ? `new offer: ${esc(w.onm || 'unnamed')} (pricing team approves)` : w.offer && offerById[w.offer] ? esc(offerById[w.offer].name) : 'no offer'}`], [3, 'Dates', `${esc(c.start)} to ${esc(c.end)} · ${plural(M.T.total, 'working day')}`]];
      const chain = [['You', 'Send the request', 'done'], [`${NH().name} · VP`, 'Approves the campaign, people and target · usually within a working day', ''], [`${VP().name} · VP of Sales`, multi ? 'Also approves: it spans more than one cluster' : 'Only when a campaign spans more than one cluster', multi ? '' : 'skip']].concat(w.incOn ? [[`${SEP} / VP`, 'Approves the SE incentive', '']] : []).concat([['Live', 'AI beat plans put the target customers first from the start date', '']]);
      body = `${ck.blk.length ? '' : `<div class="cpx-nt ok">${ic('check', 14)}<span>Ready to send${ck.conf.length ? `; ${plural(ck.conf.length, 'point')} to check first` : ''}.</span></div>`}${grp(ck.blk, 'blk', 'Fix before sending')}${grp(ck.conf.filter(([hh]) => !/incentive/i.test(hh)), 'conf', 'Check before sending')}
        ${rows.map(([n, t, v]) => `<div class="cpw-rv"><div class="cpw-rvh"><b>${t}</b><button type="button" class="cq4-ed" data-act="cq4Go" data-s="${n}" title="Edit ${esc(t)}" aria-label="Edit ${esc(t)}">${ic('edit', 14)}</button></div><div class="cq4-rvv">${v}</div></div>`).join('')}
        ` + (chain ? '' : ''); }
    const stepOf = (t) => (/name|why|date|start|end|day|week/i.test(t) ? 3 : /product|offer|sku|pitch/i.test(t) ? 2 : 1); const bad = new Set(ck.blk.map(([hh, e]) => stepOf(hh + ' ' + e)));
    const rail = `<nav class="cpw-rail" aria-label="Steps">${STEPS4.map((l, i) => { const n = i + 1; const b = n < st && bad.has(n); const dn = n < st && !b; return `<button type="button" class="cpw-st ${n === st ? 'on' : dn ? 'done' : b ? 'bad' : ''}" data-act="cq4Go" data-s="${n}" ${b ? 'title="Something here needs fixing"' : ''}><span class="cpx-sn">${dn ? ic('check', 12) : b ? '!' : n}</span>${esc(l)}</button>`; }).join('')}</nav>`;
    const foot = `<div class="cpw-foot">${st > 1 ? `<button type="button" class="btn" data-act="cq4Step" data-d="-1">${ic('left', 14)}Back</button>` : ''}<span class="sp"></span>${st < 4 ? `<button type="button" class="btn primary" data-act="cq4Step" data-d="1">Next${ic('right', 14)}</button>` : `<button type="button" class="btn primary" data-act="cq3Send" ${ck.blk.length ? `disabled title="${esc(ck.blk[0][0])}"` : ''}>${ic('send', 14)}${w.forId ? 'Resend request' : 'Send request'}</button>`}</div>`;
    return `<div class="cpw cpw-cols cq4-req">${rail}<section class="cc5 cpw-main"><div class="cpw-h"><h2>${esc(STEPS4[st - 1])}</h2></div><div class="form cpw-form">${body}</div>${foot}</section></div>`;
  }
  P.A.cq4Mode = (d) => { const w = P.S.rq3; if (w) w.mode = d.v; };
  P.C.cq4Pcat = (v) => { const w = P.S.rq3; if (w) { w.pcat = v; w.plim = 40; } };
  P.A.cq4More = () => { const w = P.S.rq3; if (w) w.plim = (w.plim || 40) + 40; };
  P.C.cq4C = (v, el) => { const w = P.S.rq3; if (!w) return false; const k = el.dataset.k; (w.t = w.t || {})[k] = 1; if (k === 'offer') { w.offNew = v === '__new'; if (w.offNew) { w.offer = ''; return; } if (v === '__none') v = ''; } if (['u', 'tr', 'incAmt'].includes(k)) w[k] = String(v).replace(/[^\d]/g, ''); else w[k] = v; if (k === 'obj') { w.what = v === 'cross' ? 'products' : w.skus.length ? 'products' : 'goal'; } };

  /* ======================================================================================================
     18 Nov 2026, third pass (think.md §8.8–8.9): the counting rule for "converted", Suggested Campaigns, the campaign page.
     8.8 rule: a customer counts as converted when they are in the campaign's audience, met its condition inside its dates
     (its own SKU lines / lapsed 60+ days / never ordered / regular due), and the order came after an SE pitched them for it
     or the SE placed it. If the order also matches another campaign: the applied offer decides, else the campaign pitched
     last before the order, else "matched to 2 campaigns" (counted in both, once in totals). No proof = "ordered on their own".
     Offer redemption isn't in the order data yet: in this prototype it's sample data (marked as such on screen).
     ====================================================================================================== */
  const CR8 = {};
  const RULE8 = 'Counted when the customer ordered inside the dates after their SE pitched this campaign (or the SE placed the order); an order matching two campaigns goes to the offer applied, else the campaign pitched last. Ordered without a pitch = “on their own”, not counted.';
  function offerHit8(c, o) { const of = c.offer && offerById[c.offer]; if (!of || !o) return false; const d = dateAgo(o.daysAgo); if (d < dOf(of.from) || d > dOf(of.to)) return false; if (of.skus.length && !o.lines.some((l) => of.skus.includes(l.sku))) return false; return D.seeded('of' + c.id + o.id)() < 0.55; }
  const CVX = {};
  P.drawers.cqaCust = (d) => { const z = CVX[d.id]; if (!z) return { title: 'Customer', body: '<p class="muted">Open the campaign again to see this customer.</p>' };
    const { e, c } = z; const m = e.x.m; const se = D.seById[e.x.se] || {}; const o = e.o;
    const lines = o ? o.lines.map((l) => ({ k: D.skuById[l.sku] || { name: l.sku }, v: l.qty * l.price, q: l.qty, on: z.ks.has(l.sku) })).sort((a, b) => b.on - a.on || b.v - a.v) : [];
    const row = (l, v) => `<div class="cqa-dr"><span>${l}</span><b>${v}</b></div>`;
    const why = { offer: 'The customer used the campaign offer on this order.', pitched: `${esc(se.name || 'The SE')} pitched the campaign before the order.`, matched: `It also matched ${e.rival ? esc(e.rival.name) : 'another campaign'}; it counts here because this one was pitched last.`, own: 'Ordered without a campaign visit or call, so it is shown but not counted.' }[e.proof] || '';
    return { title: m.name, sub: `${esc(se.name || '')} · ${esc(short(se.store || ''))}`, body: `<div class="cqa-dw">
      <div class="cqa-dg">${row('Ordered', o ? (o.daysAgo === 0 ? 'Today' : fmtD(dateAgo(o.daysAgo))) : '-')}${row('Order value', o ? P.inr(o.amount) : '-')}${row(z.P3 ? 'Promoted products' : 'Counts toward', z.P3 ? P.inr(e.val) : esc(GOAL3[c.obj]))}${row('Campaign contact', e.x.contact && e.proof !== 'own' ? `${e.x.contact.t === 'visit' ? 'Visited' : 'Called'} ${e.x.contact.d === 0 ? 'today' : fmtD(dateAgo(e.x.contact.d))}` : 'None')}${row('Customer', esc(D.lifeLabels[m.life] || ''))}</div>
      <div class="cqa-dp">${pill3(PROOF8[e.proof][0], CREDIT8.includes(e.proof) && e.proof !== 'matched' ? 'pos' : 'mute')}<span>${why}</span></div>
      ${lines.length ? `<div class="cqa-dl"><h4>In this order</h4>${lines.map((l) => `<div class="cqa-dr ${l.on ? 'on' : ''}"><span>${esc(l.k.name)}${l.on ? ' <em>promoted</em>' : ''}<small>${l.q} × ${P.inr(l.v / l.q)}</small></span><b>${P.inr(l.v)}</b></div>`).join('')}</div>` : ''}
      <a class="btn sm" href="${P.L.mech(m.id)}">Open customer${ic('right', 14)}</a></div>` };
  };
  function credit8(c) {
    const k = c.id + ':' + c.v; if (CR8[k]) return CR8[k];
    const R = calc(c); const out = new Map(); const firstOrd = {}; R.ords.forEach((y) => { if (!firstOrd[y.o.mech]) firstOrd[y.o.mech] = y; });
    const others = D.campaigns.filter((z) => z.id !== c.id && ['Active', 'Paused', 'Completed'].includes(z.status));
    R.X.filter((x) => x.conv).forEach((x) => {
      const y = firstOrd[x.m.id]; const o = y && y.o; let proof, rival = null;
      if (!o || !x.contact || x.indep) proof = 'own';
      else if (offerHit8(c, o)) proof = 'offer';
      else {
        const rv = others.map((z) => { const Z = calc(z); const zx = Z.byM[x.m.id]; return zx && zx.conv && zx.contact && !zx.indep && Z.ords.some((q) => q.o.id === o.id) ? { z, zx } : null; }).filter(Boolean);
        if (!rv.length) proof = 'pitched';
        else { const off = rv.find((r) => offerHit8(r.z, o)); if (off) { proof = 'lost'; rival = off.z; } else { const best = rv.slice().sort((a, b) => a.zx.contact.d - b.zx.contact.d)[0]; proof = x.contact.d < best.zx.contact.d ? 'pitched' : x.contact.d > best.zx.contact.d ? 'lost' : 'matched'; rival = best.z; } }
      }
      out.set(x.m.id, { x, proof, rival, o, val: x.val || (y ? y.val : 0) });
    });
    CR8[k] = out; return out;
  }
  const CREDIT8 = ['offer', 'pitched', 'matched'];
  const PROOF8 = { offer: ['Offer applied', ''], pitched: ['SE pitched', ''], matched: ['Matched to 2 campaigns', 'mute'], lost: ['Credited to another campaign', 'mute'], own: ['Ordered on their own', 'mute'] };
  // unique credited / on-their-own customers across a set of campaign measures (filters respected through M.R.ses)
  function conv8(Ms) {
    const cred = new Set(), own = new Set();
    Ms.forEach((M) => { const ids = new Set(M.R.ses.map((s) => s.id)); credit8(M.c).forEach((e, mid) => { if (!ids.has(e.x.se)) return; if (CREDIT8.includes(e.proof)) cred.add(mid); else if (e.proof === 'own') own.add(mid); }); });
    cred.forEach((m) => own.delete(m)); return { cred: cred.size, own: own.size };
  }

  /* ---------- Suggested Campaigns (AI): from what converted best, and from gaps no campaign covers ---------- */
  function suggest5(scoped, seOK) {
    const out = [];
    // 1 · a campaign that worked well in one dark store and poorly in another → a local push where it's weak
    scoped.filter((c) => LIVE(c) && !PROD3(c)).forEach((c) => {
      const M = m3(c, seOK); if (M.status === 'na' || M.status === 'early') return; const cr = credit8(c);
      const by = {}; M.R.X.forEach((x) => { const st = (D.seById[x.se] || {}).store; if (!st) return; const e = by[st] = by[st] || { st, list: 0, cv: 0, ses: new Set(), left: 0 }; e.list++; e.ses.add(x.se); const k = cr.get(x.m.id); if (k && CREDIT8.includes(k.proof)) e.cv++; else e.left++; });
      const S = Object.values(by).filter((e) => e.list >= 12).map((e) => Object.assign(e, { r: e.cv / e.list })).sort((a, b) => b.r - a.r);
      if (S.length < 3) return; const best = S[0]; const weak = S.filter((e) => e.left >= 20).sort((a, b) => a.r - b.r)[0]; if (!weak || weak === best || best.r < weak.r * 1.8 || best.r < 0.08) return;
      const tr = Math.max(5, Math.round(best.r * 0.6 * 100)); if (weak.list * tr / 100 < 5) return;
      out.push({ score: (best.r - weak.r) * weak.left, t: `${GOAL3[c.obj]} push for ${short(weak.st)}`, who: `${plural(weak.ses.size, 'SE')} in ${short(weak.st)} · ${P.num(weak.left)} customers not converted yet`, goal: `${GOAL3[c.obj]} · target ${tr}% of the list (about ${P.num(Math.round(weak.list * tr / 100))})`,
        why: `${esc(c.name)} converts ${B(P.pct(best.r))} in ${esc(short(best.st))}, only ${B(P.pct(weak.r))} here.`,
        href: `#/campaigns/new?obj=${c.obj}&stores=${weak.st}&tr=${tr}&name=${encodeURIComponent(short(weak.st) + ' ' + GOAL3[c.obj].toLowerCase() + ' push')}&from=suggestion` });
    });
    // 2 · a past campaign that beat its target → run it again where it was weakest
    scoped.filter((c) => c.status === 'Completed').forEach((c) => { const M = m3(c, seOK); if (M.ach < 1) return;
      const g = Object.entries(P.groupBy(M.rows.filter((r) => r.tgt), (r) => r.s.store)).map(([k, rs]) => ({ k, a: P.sum(rs, 'res') / Math.max(1, P.sum(rs, 'tgt')), n: rs.length })).sort((a, b) => a.a - b.a);
      if (!g.length) return; const weak = g.slice(0, 2); const live = scoped.some((x) => (LIVE(x) || x.status === 'Upcoming') && x.obj === c.obj && (x.skus || []).some((k) => (c.skus || []).includes(k)));
      if (live) return; const u = Math.max(10, Math.round(Math.min(0.3, (M.lift || 0.2) / 2) * 100));
      out.push({ score: M.ach, t: `Run ${c.name} again`, who: `${plural(P.sum(weak, 'n'), 'SE')} in ${weak.map((x) => short(x.k)).join(' and ')}`, goal: `${GOAL3[c.obj]} · raise sales of its products ${u}%`,
        why: `Ended at ${B(P.pct(M.ach))} of target; nothing like it is running now.`,
        href: `#/campaigns/new?src=${c.id}&stores=${weak.map((x) => x.k).join(',')}&u=${u}` }); });
    // 3 · a gap on one of the CM's numbers that no campaign covers
    const gap = ['react', 'first'].map((o) => ({ o, ses: D.ses.filter((s) => P.seOK(s) && s.p && s.p.mtd && s.target && (o === 'react' ? s.p.mtd.react < s.target.react / D.monthDays * D.elapsedDays * 0.5 : s.p.mtd.newc < s.target.newc / D.monthDays * D.elapsedDays * 0.5)) })).filter((x) => x.ses.length >= 5).sort((x, y) => y.ses.length - x.ses.length)[0];
    if (gap && !scoped.some((c) => KIND3(c) === 'local' && c.obj === gap.o && ['Pending Approval', 'Active', 'Upcoming'].includes(c.status) && geoSes(c).length <= 12)) {
      const top = Object.entries(P.groupBy(gap.ses, (s) => s.store)).sort((a, b) => b[1].length - a[1].length).slice(0, 2).map(([k]) => short(k));
      out.push({ score: 1000 + gap.ses.length, t: `${gap.o === 'react' ? 'Reactivation' : 'First orders'} for ${plural(gap.ses.length, 'SE')} behind`, who: `${plural(gap.ses.length, 'SE')}, mostly in ${top.join(' and ')}`, goal: `${GOAL3[gap.o]} · ${gap.o === 'react' ? 'their inactive customers' : 'their never-ordered customers'}`,
        why: `Under half their ${gap.o === 'react' ? 'reactivation' : 'new-customer'} pace; no campaign targets them.`, href: `#/campaigns/new?obj=${gap.o}&ses=${gap.ses.slice(0, 12).map((s) => s.id).join(',')}&from=suggestion` }); }
    const list = out.sort((a, b) => b.score - a.score).slice(0, 3);
    if (!list.length) return '';
    return `<section class="cq4-todo cq5-sug"><div class="cq4-todoh">${ic('sparkle', 16)}<h3>Suggested Campaigns</h3></div>
      <div class="cq4-tcs">${list.map((x) => `<div class="cq4-tc cq4-tc2"><div class="cq4-tcx"><b>${esc(x.t)}</b><p class="cq5-one">${esc(x.goal.split(' · ')[0])} · ${esc(x.who)}</p></div><div class="cq4-ta"><button type="button" class="btn xs" data-act="go" data-href="${x.href}">${ic('plus', 13)}Request</button></div></div>`).join('')}</div></section>`;
  }

  /* ======================================================================================================
     CAMPAIGN PAGE (live / past): how it's doing · what's working · SEs (with filters) · customers converted (8.8) · impact
     ====================================================================================================== */
  const CMN5 = { partnr: ['Partnr GMV', 'partnr', 1], cross: ['Retail GMV', 'gmv', 1], first: ['New customers', 'newc', 0], react: ['Unique ordering customers', 'buyers', 0], repeat: ['Unique ordering customers', 'buyers', 0] };
  P.C.cq5F = (v, el) => { P.go(P.href({ [el.dataset.k]: v || null })); return false; };
  // 19 Nov user: campaign-page table filters keep the page where it is (state, not a new URL)
  const cqaF = (id) => { const S = (P.S.cqa = P.S.cqa || {}); return (S[id] = S[id] || { ci: '', st: '', se: '', pf: '' }); };
  const cqaSet = (k, t) => (v) => { const id = P.R && P.R.arg; if (!id) return; cqaF(id)[k] = v || ''; const ts = (P.S.t || {})[`cqa-${t}-${id}`]; if (ts) ts.p = 0; };
  P.C.cqaCi = cqaSet('ci', 'se'); P.C.cqaSt = cqaSet('st', 'se'); P.C.cqaSort = cqaSet('sort', 'se');
  P.C.cqaSe = cqaSet('se', 'se'); P.C.cqaPf = cqaSet('pf', 'cv');
  /* 23 Nov user: Campaigns (old) retired. Its links (#/campaignsold, #/campaignold/<id>) land on the current Campaigns page. */
  (P.legacy = P.legacy || []).push((R) => (R.name === 'campaignsold' || R.name === 'campaignold' ? Object.assign({}, R, { name: 'campaigns' }) : null));
  function detail5(R0) {
    const c = find(R0.arg); if (!c || !(LIVE(c) || c.status === 'Completed')) return detail4(R0);
    const q = Object.assign({}, R0.q, qf(R0)); const seOK = seOKf(q); const M = m3(c, seOK); const T = M.T; const done = M.done;
    const base = detail3(R0); const hd = (base.match(/<section class="cc5 cq3-hd">[\s\S]*?<\/section>/) || [''])[0].replace(/<div class="cq3-hd-p">[\s\S]*?<\/div>/, ''); /* 19 Nov user: no Behind / Global tags */
    const cr = credit8(c); const ids = new Set(M.R.ses.map((s) => s.id)); const E = [...cr.values()].filter((e) => ids.has(e.x.se));
    const nP = (p) => E.filter((e) => e.proof === p).length; const cred = E.filter((e) => CREDIT8.includes(e.proof)); const own = nP('own');
    const crBy = P.groupBy(cred, (e) => e.x.se); const k = st4(M);

    /* how it's doing */
    const kp = `<div class="c5-row cq4-k">
      ${P.kpiCard({ l: 'Earnings from campaign', icon: OBJ[c.obj].icon, v: `${kfmt4(M, M.result)}<small>/ ${kfmt4(M, M.target)}</small>`, foot: [`<span class="${done ? (M.ach >= 1 ? 'st-g' : 'st-r') : M.result >= M.sb * 0.95 ? 'st-g' : 'st-r'}">${done ? (M.ach >= 1 ? 'Target met' : 'Target missed') : M.result >= M.sb * 0.95 ? 'On pace' : 'Behind pace'}</span>`], href: '#cq5-chart',
        ai: `${resultWhy3(M)}. Target ${fmt3(M, M.target)}${esc(unit3(M))}: ${targetWhy3(M)}. ${done ? `It ended at ${P.pct(M.ach)} of target.` : `Today it should be at ${fmt3(M, M.sb)}; at the current rate it ends at ${fmt3(M, M.forecast)}.`}` })}
      ${P.kpiCard({ l: done ? 'Days run' : 'Days left', icon: 'clock', v: done ? `${T.dur}` : `${T.calLeft}<small>/ ${T.dur}</small>`, foot: [done ? `${esc(c.start)} to ${esc(c.end)}` : `Ends ${esc(c.end)}`], href: '#cq5-chart',
        ai: done ? `${esc(c.name)} ran ${esc(c.start)} to ${esc(c.end)} (${plural(T.total, 'working day')}).` : `${plural(T.calLeft, 'day')} left (${plural(M.daysLeft, 'working day')} from tomorrow). To hit the target it needs ${fmt3(M, Math.max(0, M.target - M.result))} more, about ${fmt3(M, Math.max(0, M.target - M.result) / Math.max(1, M.daysLeft))} a working day; it's doing ${fmt3(M, M.rate)} a working day now.` })}
      ${P.kpiCard({ l: 'Credited customers', icon: 'users', v: `${P.num(cred.length)}<small>/ ${P.num(E.length)}</small>`, foot: ['Of target customers'], href: '#cq5-conv',
        ai: `${RULE8} ${nP('offer')} used the offer, ${nP('pitched')} were pitched by their SE, ${nP('matched')} matched two campaigns. ${nP('lost')} went to another campaign. Offer use is sample data until orders record the offer code.` })}
      ${(() => { const cm = CMN5[c.obj]; const tot = P.sum(M.R.ses, (s) => (s.p && s.p.mtd ? s.p.mtd[cm[1]] || 0 : 0)); const contrib = cm[2] ? P.sum(cred, 'val') : cred.length; const same = dOf(c.start).getMonth() === TODAY.getMonth();
        return P.kpiCard({ l: 'Campaign’s share', icon: 'chart', v: same && tot ? P.pct(Math.min(1, contrib / tot)) : '—', foot: [same ? 'Of this month’s total' : 'Ran last month'], href: '#cq5-imp',
          ai: `${cm[0]} is the number this campaign moves. Credited customers brought ${cm[2] ? P.inr(contrib) : P.num(contrib)} of these SEs' ${cm[0].toLowerCase()} this month (${same && tot ? P.pct(Math.min(1, contrib / tot)) : '—'}).` }); })()}
    </div>`; /* 19 Nov comment: rule note removed; the KPI ✦ explains it */
    const ch = chart3(M).replace('cc5 cpx-c s8 cpx-trend', 'cc5 cpx-c s12 cpx-trend" id="cq5-chart');

    /* what's working / what isn't (AI): dark store, cohort, offer, best SE, each with one action */
    const grp = (fn) => Object.entries(P.groupBy(M.rows.filter((r) => r.st !== 'na' && r.sb > 0), (r) => fn(r.s))).map(([key, rs]) => ({ key, rs, p: P.sum(rs, 'res') / Math.max(0.01, P.sum(rs, 'sb')), n: rs.length })).filter((x) => x.n >= 2).sort((a, b) => b.p - a.p);
    const stG = grp((s) => s.store), coG = grp((s) => s.cohort || '—'); const good = [], bad = [];
    if (stG.length >= 2) { const b = stG[0], w = stG[stG.length - 1];
      good.push([b.p >= 1.2 ? `${esc(short(b.key))} is ahead of pace (${plural(b.n, 'SE')}).` : `${esc(short(b.key))} is at ${B(P.pct(b.p))} of where it should be (${plural(b.n, 'SE')}).`, xsBtn('Share with the team', nudgeAttr(M.rows.filter((r) => r.st === 'behind').map((r) => r.id), `${c.name}: ${short(b.key)} is ahead. Their SEs open every visit with the campaign and ask for the order. Try the same today.`, c.id + '|share'), 'send')]);
      if (w.p < BH4) bad.push([`${esc(short(w.key))} is at ${B(P.pct(w.p))}: ${P.num(P.sum(w.rs, (r) => r.list - r.visited))} of its target customers haven't been visited.`, focus3(w.key, c.obj)]); }
    if (coG.length >= 2) { const w = coG[coG.length - 1]; if (w.p < BH4) { const idsW = dedupe(w.rs.filter((r) => r.st === 'behind').map((r) => r.id), 'c5').keep; bad.push([`${esc(w.key)} cohort SEs are at ${B(P.pct(w.p))} of where they should be.`, idsW.length ? xsBtn(`Nudge ${idsW.length}`, nudgeAttr(idsW, msg3(c, 'Execution'), c.id + '|c5'), 'send') : '']); } else good.push([coG[0].p >= 1.2 ? `${esc(coG[0].key)} cohort SEs are ahead of pace.` : `${esc(coG[0].key)} cohort SEs lead at ${B(P.pct(coG[0].p))}.`, '']); }
    if (c.offer && cred.length >= 5) { const sh = nP('offer') / cred.length; (sh >= 0.4 ? good : bad).push([`${B(P.pct(sh))} of credited customers used the offer (${esc(offerById[c.offer].name)}).`, sh >= 0.4 ? '' : xsBtn('Brief SEs on the offer', nudgeAttr(M.R.ses.map((s) => s.id), `${c.name}: lead with the offer “${offerById[c.offer].name}” on every campaign visit.`, c.id + '|offer'), 'send')]); }
    const topSE = Object.entries(crBy).sort((a, b) => b[1].length - a[1].length)[0];
    if (topSE) { const s = D.seById[topSE[0]]; good.push([`${esc(s.name)} converted the most: ${B(topSE[1].length)} customers.`, `<button type="button" class="btn xs" ${callAttr(s)}>${ic('phone', 13)}Ask what works</button>`]); }
    const wk = (arr, cls, t) => `<div class="cq5-wk ${cls}"><b>${t}</b>${arr.slice(0, 3).map(([h, a]) => `<div class="cq5-wi"><span>${h}</span>${a || ''}</div>`).join('') || '<div class="cq5-wi"><span class="muted">Nothing stands out yet.</span></div>'}</div>`;
    const wks = done ? '' : `<section class="cq4-todo cq5-works"><div class="cq4-todoh">${ic('sparkle', 16)}<h3>What's driving results</h3></div><div class="cq5-wks">${wk(bad, 'b', "Not working")}${wk(good, 'g', 'Working')}</div></section>`;

    /* SEs on this campaign (19 Nov user): no count / info icon in the title, design-system dropdown filters that don't move the page,
       blue gradient bars, one pill shape, Call / Nudge on every row, standard table pagination */
    const fv = cqaF(c.id); const ses = M.rows.map((r) => r.s);
    const opts = (f, l) => [['', 'All']].concat(P.uniq(ses.map(f)).map((v) => [v, l(v)]).sort((a, b) => String(a[1]).localeCompare(b[1])));
    const filt = M.rows.filter((r) => (!fv.ci || r.s.city === fv.ci) && (!fv.st || r.s.store === fv.st) && (!fv.se || r.id === fv.se));
    const bhR = filt.filter((r) => rowSt4(r, M) === 'behind').sort((a, b) => (a.pace == null ? 9 : a.pace) - (b.pace == null ? 9 : b.pace)); const okR = filt.filter((r) => rowSt4(r, M) !== 'behind').sort((a, b) => (b.pace || 0) - (a.pace || 0));
    const ord = []; while (bhR.length || okR.length) { ord.push(...bhR.splice(0, 3), ...okR.splice(0, 2)); }
    if (fv.sort === 'best') { ord.length = 0; ord.push(...filt.slice().sort((x, y) => (y.pace || 0) - (x.pace || 0))); } else if (fv.sort === 'low') { ord.length = 0; ord.push(...filt.slice().sort((x, y) => (x.pace == null ? 9 : x.pace) - (y.pace == null ? 9 : y.pace))); }
    const pb = (x) => `<span class="cqa-pb"><i style="width:${(clamp(x, 0, 1) * 100).toFixed(0)}%"></i></span>`;
    const gapP = (r) => (rowSt4(r, M) === 'behind' && r.gap ? pill3(r.gap, r.gap === 'Execution' ? 'warn' : 'co') : r.st === 'na' ? pill3('No target', 'mute') : pill3('On pace', 'pos'));
    const okMsg = `${c.name}: you're on pace. Keep your campaign customers first and ask for the order on every visit.`;
    const seCols = [
      { k: 'se', l: 'SE', v: (r) => r.s.name, r: (r) => `<a class="cq4-who2" href="${P.L.se(r.id, 'campaigns')}">${P.av(r.s.name, r.s.photo, 'sm')}<span><b>${esc(r.s.name)}</b><small>${esc(short(r.s.store))} · ${esc((D.cityById[r.s.city] || {}).name || '')}${onLeave(r.s) ? ' · on leave today' : ''}</small></span></a>` },
      { k: 'reach', l: 'List reached', v: (r) => r.reach, r: (r) => `<span class="cqa-pr">${pb(r.reach)}<span class="num">${P.num(r.visited)}<small> / ${P.num(r.list)}</small></span></span>` },
      { k: 'conv', l: 'Converted', v: (r) => (crBy[r.id] || []).length, r: (r) => `<span class="num">${P.num((crBy[r.id] || []).length)}</span>` },
      { k: 'pace', l: 'Progress', v: (r) => (r.pace == null ? -1 : r.pace), tip: 'Result against where the SE should be by today', r: (r) => `<span class="cqa-pr">${pb(r.tgt ? r.res / r.tgt : 0)}<b class="num">${r.pace == null ? '—' : P.pct(r.pace)}</b></span>` },
      { k: 'gap', l: 'Gap', v: (r) => (rowSt4(r, M) === 'behind' ? r.gap || '' : 'zz'), r: gapP },
    ].concat(LIVE(c) ? [{ k: 'act', l: 'Action', nosort: 1, r: (r) => iconBtns(r.s, rowSt4(r, M) === 'behind' ? msg3(c, r.gap) : okMsg, c.id + '|c5') }] : []);
    const seF = `<div class="cqa-fs">${P.ddF('cqa-sort', 'Show', [['', 'All'], ['best', 'Working best'], ['low', 'Working lowest']], fv.sort || '', 'cqaSort', { on: !!fv.sort })}</div>`; /* 3 Dec user: the only filter here changes the order; it never changes the other sections */
    const seH = `<section class="cc5 cpx-c s12 cqa-sec" id="cq5-ses">${head3('SEs on This Campaign', seF)}
      ${P.table({ id: 'cqa-se-' + c.id, rows: ord, cols: seCols, pageSize: 10, bar: false, noCols: 1, export: false, noun: 'SEs' })}</section>`;

    /* customers who ordered during the campaign (8.8): in a card, the credited count in the header, a dropdown filter, pagination */
    const conv = E.filter((e) => e.proof !== 'lost').sort((a, b) => (CREDIT8.includes(a.proof) ? 0 : 1) - (CREDIT8.includes(b.proof) ? 0 : 1) || a.o.daysAgo - b.o.daysAgo);
    const pf = fv.pf && PROOF8[fv.pf] ? fv.pf : ''; const shown = conv.filter((e) => !pf || e.proof === pf).map((e) => Object.assign({ id: e.x.m.id }, e));
    const cvCols = [
      { k: 'm', l: 'Customer', v: (e) => e.x.m.name, r: (e) => `<b class="cqa-cn">${esc(e.x.m.name)}</b><div class="cpx-sub">${esc(D.lifeLabels[e.x.m.life] || '')}</div>` },
      { k: 'se', l: 'SE', v: (e) => (D.seById[e.x.se] || {}).name || '', r: (e) => esc((D.seById[e.x.se] || {}).name || '—') },
      { k: 'd', l: 'Ordered', v: (e) => (e.o ? -e.o.daysAgo : -999), r: (e) => `${e.o ? `${e.o.daysAgo === 0 ? 'Today' : fmtD(dateAgo(e.o.daysAgo))}` : '—'}${e.x.contact && e.proof !== 'own' ? `<div class="cpx-sub">${e.x.contact.t === 'visit' ? 'visited' : 'called'} ${e.x.contact.d === 0 ? 'today' : fmtD(dateAgo(e.x.contact.d))}</div>` : ''}` },
      { k: 'v', l: M.P3 ? 'Promoted products' : 'Order', num: 1, v: (e) => (M.P3 ? e.val : e.o ? e.o.amount : 0), r: (e) => `<span class="num">${M.P3 ? P.inr(e.val) : e.o ? P.inr(e.o.amount) : '—'}</span>` },
      { k: 'p', l: 'Proof', v: (e) => e.proof, r: (e) => `${pill3(PROOF8[e.proof][0], CREDIT8.includes(e.proof) && e.proof !== 'matched' ? 'pos' : 'mute')}${e.proof === 'matched' && e.rival ? `<div class="cpx-sub">also ${esc(e.rival.name)}</div>` : ''}` },
    ];
    const pfF = P.ddF('cqa-pf', 'Proof', [['', 'All', conv.length], ['offer', 'Offer applied', nP('offer')], ['pitched', 'SE pitched', nP('pitched')], ['matched', 'Matched to 2', nP('matched')], ['own', 'On their own', own]], pf, 'cqaPf', { on: !!pf });
    const cvH = `<section class="cc5 cpx-c s12 cqa-sec" id="cq5-conv">${head3('Customers Who Ordered During the Campaign', `<span class="cqa-hn"><b class="num">${P.num(cred.length)}</b> credited · <b class="num">${P.num(own)}</b> ordered on their own</span>${pfF}`)}
      ${P.table({ id: 'cqa-cv-' + c.id, rows: shown, cols: cvCols, pageSize: 10, bar: false, noCols: 1, export: false, noun: 'customers', rowAct: { act: 'drawer', args: (e) => ({ n: 'cqaCust', id: c.id + '|' + e.id }) } })}</section>`;
    shown.forEach((e) => { CVX[c.id + '|' + e.id] = { e, c, P3: M.P3, ks: skuSet3(c) }; });

    /* Impact on your numbers (19 Nov user: redone): share of the number it moves, as a part of the whole; ordering rate before vs during */
    const cm = CMN5[c.obj]; const tot = P.sum(M.R.ses, (s) => (s.p && s.p.mtd ? s.p.mtd[cm[1]] || 0 : 0)); const contrib = cm[2] ? P.sum(cred, 'val') : cred.length; const same = dOf(c.start).getMonth() === TODAY.getMonth();
    const listIds = new Set(M.R.X.map((x) => x.m.id)); const a0 = agoOf(T.a); const lo = done ? agoOf(T.b) : 0; const ks = skuSet3(c);
    const rate = (from, to, days) => { const set = new Set(); D.orders.forEach((o) => { if (!okOrder3(o) || !listIds.has(o.mech) || o.daysAgo < from || o.daysAgo > to) return; if (M.P3 ? o.lines.some((l) => ks.has(l.sku)) : o.amount >= QUAL) set.add(o.mech); }); return days > 0 ? set.size / days : 0; };
    const bDays = workDays(new Date(T.a.getTime() - BASE_DAYS * DAY), new Date(T.a.getTime() - DAY)); const rB = rate(a0 + 1, a0 + BASE_DAYS, bDays), rN = rate(lo, a0, Math.max(0.5, T.el));
    const lift = c.obj === 'first' ? null : rB > 0 ? rN / rB - 1 : null;
    const vF = (v) => (cm[2] ? P.inr(v, { k: 1 }) : P.num(v)); const sh = same && tot ? Math.min(1, contrib / tot) : null; const rm = Math.max(rB, rN, 0.01);
    /* 23 Nov user ("looks too plain, more can be shown"): three mini-stats + a daily before / during strip, all from numbers the campaign already has */
    const dayN = (d) => { const set = new Set(); D.orders.forEach((o) => { if (o.daysAgo !== d || !okOrder3(o) || !listIds.has(o.mech)) return; if (M.P3 ? o.lines.some((l) => ks.has(l.sku)) : o.amount >= QUAL) set.add(o.mech); }); return set.size; };
    const days = []; for (let d = a0 + BASE_DAYS; d >= lo; d--) { const dt = dateAgo(d); if (isWork(dt)) days.push({ d, dt, n: dayN(d), on: d <= a0 }); }
    const avg = (xs) => (xs.length ? P.sum(xs, 'n') / xs.length : 0); const full = days.filter((x) => done || x.d > 0); /* today is still running: shown, not averaged */
    const aB = avg(full.filter((x) => !x.on)), aN = avg(full.filter((x) => x.on)); const lf = c.obj === 'first' || !aB || !full.some((x) => x.on) ? null : aN / aB - 1;
    const nMax = Math.max(1, ...days.map((x) => x.n)); const H = (v) => Math.max(2, Math.round((v / nMax) * 100));
    const nOn = days.filter((x) => x.on).length; const fB = days.length - nOn; const cut = (fB / Math.max(1, days.length)) * 100;
    const per = cred.length && cm[2] ? contrib / cred.length : null;
    const tile = (l, v, sub) => `<div class="cqb-t"><em>${l}</em><b class="num">${v}</b><small>${sub}</small></div>`;
    const t1 = sh != null ? tile(`Share of ${esc(cm[0].replace('Unique ordering customers', 'ordering customers'))}`, P.pct(sh), `${vF(contrib)} of ${vF(tot)} this month`) : tile(esc(cm[0]), vF(contrib), 'It ran last month');
    const t2 = tile('Ordering a day', P.num(aN, 1), lf == null ? (c.obj === 'first' ? 'No history for new customers' : 'No before period') : `<span class="${lf >= 0 ? 'st-g' : 'st-r'}">${lf >= 0 ? '▲' : '▼'} ${P.pct(Math.abs(lf))}</span> vs ${P.num(aB, 1)} before`);
    const t3 = tile('Credited customers', `${P.num(cred.length)}<i>/ ${P.num(M.R.X.length)}</i>`, per != null ? `${P.inr(per, { k: 1 })} each on average` : `of the ${P.num(M.R.X.length)} on the target list`);
    /* 3 Dec user: the daily before / during bars made no sense. Two plain bars: customers ordering a working day, before against during. */
    const cmx = Math.max(aB, aN, 0.01); const crow = (l, v, cls) => `<div class="cqb-cr"><span class="cqb-cl2">${l}</span><b class="num">${P.num(v, 1)}</b><span class="cqb-ct"><i class="${cls}" style="width:${Math.max(3, (v / cmx) * 100).toFixed(1)}%"></i></span></div>`;
    const strip = days.length ? `<div class="cqb-cmp">${fB ? crow('Before the campaign', aB, 'b') : ''}${crow(done ? 'During the campaign' : 'During, so far', aN, 'n')}</div>` : '';
    void t1; void t2; void t3;
    const impS = lf == null ? `<b class="num">${P.num(aN, 1)}</b> target customers order a working day during the campaign` : `<b class="num">${P.num(aN, 1)}</b> target customers order a working day, <span class="${lf >= 0 ? 'st-g' : 'st-r'}">${P.pct(Math.abs(lf))} ${lf >= 0 ? 'more' : 'fewer'}</span> than the <b class="num">${P.num(aB, 1)}</b> before it started`;
    const imp = `<section class="cc5 cpx-c s6 cq4-sec cq6-eq cqa-impc cqb" id="cq5-imp">${head3('Customers ordering per day', '')}
      <p class="cqb-sum">${impS}.</p>${strip.replace(/ title="([^"]*)"><\/i>/g, ' title="$1" data-tip="$1"></i>')}</section>`;
    const trail = KIND3(c) === 'local' ? `<div class="c5-row"><section class="cc5 cpx-c s12 cq4-trail">${head3('Request Trail', '', 'Who did what on this request, newest first.')}<div class="cq4-tl">${c.hist.slice().reverse().map((x) => `<div class="cq4-tli"><i></i><span><b>${esc(x.what)}</b><small>${esc(x.by)}${x.note ? ' · ' + esc(x.note) : ''}</small></span><em>${esc(x.at)}</em></div>`).join('')}</div></section></div>` : '';
    void k;
    // final pass (think.md §8.10): two equal-height rows, then the tables (as My Team › Performance insights)
    // 30 Nov user ("I want to understand if the campaign is working for me or not"): one plain answer under the KPIs
    const onTr = done ? M.ach >= 1 : M.result >= M.sb * 0.95; const up = lf == null ? null : lf >= 0.05;
    const vW = onTr && up !== false ? 'Working' : !onTr && up ? 'Partly working' : onTr ? 'Working' : 'Not working yet';
    const vT = `${done ? (M.ach >= 1 ? 'It met its target' : `It ended at ${P.pct(M.ach)} of target`) : onTr ? 'Sales of the promoted products are on track for today' : 'Sales of the promoted products are behind where they should be today'}${lf == null ? '' : `, and target customers order ${P.pct(Math.abs(lf))} ${lf >= 0 ? 'more' : 'less'} often than before it started`}.`;
    const verdict = `<div class="ds-ai ai-sum ds-ai-strip cq-verd ${vW === 'Working' ? 'ok' : 'bad'}" role="note">${ic('sparkle', 16)}<span><b>${vW}.</b> ${vT}</span></div>`;
    const ks5 = (c.skus || []).map((x) => D.skuById[x]).filter(Boolean); const of5 = c.offer && offerById[c.offer];
    const pitch = `<section class="cc5 cpx-c s6 cq4-pitch cq6-eq cqa-pitch">${head3(ks5.length ? 'Products the SE pitches' : 'What the SE pitches', '')}
      <div class="cqa-pt">${ks5.length ? `<div class="cq4-skus">${ks5.slice(0, 4).map((k) => `<div class="cq4-sku"><img src="assets/partnr-oil.webp" alt="" loading="lazy"><span><b>${esc(k.name.replace(/ — /g, ' · '))}</b><small>${esc(k.brand)} · ${P.inr(k.price)}</small></span></div>`).join('')}</div>` : `<p class="cq6-np">No specific products: SEs work the target list.</p>`}</div>
      <div class="cqa-of ${of5 ? '' : 'none'}"><span class="cqa-ofi"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg></span><div><em>Offer</em><b>${of5 ? esc(of5.name) : 'No customer offer'}</b>${of5 ? `<small>Valid ${esc(of5.from)} to ${esc(of5.to)}</small>` : ''}</div></div></section>`;
    const ch6 = ch.replace('cc5 cpx-c s12 cpx-trend"', 'cc5 cpx-c s7 cpx-trend cq6-eq"');
    const wks6 = wks.replace('<section class="cq4-todo cq5-works">', '<section class="cq4-todo cq5-works s5 cq6-eq">');
    const imp6 = imp;
    return `<div class="c5 cpx cq3 cq4 cq5 cq6">${hd}${kp}${verdict}<div class="c5-row cq6-row">${wks6 ? ch6 + wks6 : ch}</div><div class="c5-row cq6-row">${imp6}${pitch}</div><div class="c5-row cpx-duo cq6-contrib">${(() => { const VV = [view(calc(c), seOK)]; return (seContrib(R0, VV, c.id) + storeContrib(R0, VV)).replace(/<table class="cpx-f2t"/g, '<div class="cq-tscroll"><table class="cpx-f2t"').replace(/<\/table>/g, '</table></div>'); })()}</div><div class="c5-row">${seH}</div><div class="c5-row">${cvH}</div>${trail}</div>`;
  }
  /* ================= Routes ================= */
  const titleOf = (R) => (R.arg === 'new' ? `<a class="cq4-back" href="#/campaigns" aria-label="Back to Campaigns" title="Back to Campaigns">${ic('left', 18)}</a>` + (R.q.id && find(R.q.id) ? 'Edit · ' + esc(find(R.q.id).name) : 'Request a campaign') : R.arg ? `<a class="cq4-back" href="#/campaigns" aria-label="Back to Campaigns" title="Back to Campaigns">${ic('left', 18)}</a>${esc((find(R.arg) || {}).name || 'Campaign')}` : 'Campaigns');
  /* 30 Nov user: Request a campaign is a plain, professional form. One card, a numbered progress line on top (1 — 2 — 3 — 4),
     one question per row as a dropdown, a checkbox list for the places or people picked, products browsed by category or brand
     (like the SE app), no subtexts. Requested campaigns open as a pop-up on the Campaigns page, not as a page of their own. */
  const CATL5 = { lub: 'Oils & lubricants', flt: 'Filters', brk: 'Brakes', trn: 'Transmission', ele: 'Electricals', cab: 'Cables', spr: 'Engine parts' };
  const MODES5 = [['all', 'All my SEs'], ['cohorts', 'SE cohorts'], ['cities', 'Cities'], ['stores', 'Dark stores'], ['ses', 'Specific SEs']];
  const WHICH5 = { cohorts: 'Which cohorts?', cities: 'Which cities?', stores: 'Which dark stores?', ses: 'Which SEs?' };
  const stepper5 = (st, bad, go) => `<ol class="cq5-steps">${STEPS4.map((l, i) => { const n = i + 1; const b = n < st && bad && bad.has(n); const dn = n < st && !b; const inner = `<span class="cq5-sn">${dn ? ic('check', 12) : b ? '!' : n}</span><span class="cq5-sl">${esc(l)}</span>`;
    return `<li class="${n === st ? 'on' : dn ? 'done' : b ? 'bad' : ''}">${go ? `<button type="button" data-act="cq4Go" data-s="${n}">${inner}</button>` : `<span class="cq5-s0">${inner}</span>`}</li>`; }).join('')}</ol>`;
  const q5 = (label, inner, right) => `<div class="cq5-q"><div class="cq5-ql"><label>${label}</label>${right ? `<span class="cq5-qr">${right}</span>` : ''}</div>${inner}</div>`;
  function request5(R) {
    if (R.q.src && !R.q.id) request4(R); // keeps "run again" prefill
    const w = (P.S.rq3 && P.S.rq3.modal) ? P.S.rq3 : rq3Init(R); w.step = w.step || 1; w.obj4 = true; const T = (w.t = w.t || {}); /* 3 Dec user: nothing is pre-selected, every choice starts as a grey placeholder */ if (w.obj === 'cross') w.what = 'products'; else if (!w.skus.length) w.what = 'goal';
    const c = rq3C(w); const M = m3(c); const ck = rq3Check(w, c, M); const st = w.step;
    const sel = (k, opts, cur, ch, ph) => `<select class="inp" data-ch="${ch || 'cq4C'}" data-k="${k}" required>${ph && !T[k] ? `<option value="" disabled selected hidden>${ph}</option>` : ''}${opts.map(([v, l]) => `<option value="${esc(v)}" ${(!ph || T[k]) && String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const chk = (k, val, label, sub) => `<label class="cq5-ck ${w[k].includes(val) ? 'on' : ''}"><input type="checkbox" value="${esc(val)}" data-ch="cq3Arr" data-k="${k}" ${w[k].includes(val) ? 'checked' : ''}><span>${label}</span>${sub ? `<em>${sub}</em>` : ''}</label>`;
    let body = '';
    if (st === 1) {
      body += q5('What should this campaign improve?', sel('obj', GOALS4.map(([k, l]) => [k, l]), w.obj, 'cq4C', 'Select a goal'));
      body += q5('Who is it for?', sel('mode', MODES5, w.mode, 'cq5Mode', 'Select who it is for'));
      if (T.mode && w.mode !== 'all') {
        const list = w.mode === 'stores' ? D.stores.filter((x) => x.seCount && D.ses.some((s) => s.store === x.id && P.seOK(s))).map((x) => chk('stores', x.id, esc(x.short), plural(x.seCount, 'SE')))
          : w.mode === 'cities' ? D.cities.filter((x) => D.ses.some((s) => s.city === x.id)).map((x) => chk('cities', x.id, esc(x.name), plural(D.ses.filter((s) => s.city === x.id).length, 'SE')))
            : w.mode === 'cohorts' ? Object.keys(D.cohorts).map((k) => chk('cohorts', k, esc(k), plural(D.ses.filter((s) => s.cohort === k).length, 'SE')))
              : D.ses.slice().sort(P.by('name')).filter((s) => !w.sq || (s.name + ' ' + s.store).toLowerCase().includes(w.sq.toLowerCase())).map((s) => chk('ses', s.id, esc(s.name), esc(short(s.store))));
        const n = (w[w.mode] || []).length;
        body += q5(WHICH5[w.mode], `${w.mode === 'ses' ? `<label class="tsearch cq5-sr">${P.ic('search')}<input data-in="cq3T" data-k="sq" value="${esc(w.sq)}" placeholder="Search SEs"></label>` : ''}<div class="cq5-list">${list.join('')}</div>`, n ? `${n} selected` : '');
      }
      body += q5(M.P3 ? 'Target: raise sales of these products by (%)' : 'Target: share of the target list to convert (%)', `<div class="cq5-tg"><input class="inp" inputmode="numeric" data-ch="cq4C" data-k="${M.P3 ? 'u' : 'tr'}" value="${T[M.P3 ? 'u' : 'tr'] ? esc(M.P3 ? w.u : w.tr) : ''}" placeholder="Enter a percentage" aria-label="Target %"></div>${T[M.P3 ? 'u' : 'tr'] && w.skus.length + (M.P3 ? 0 : 1) ? `<p class="cq5-est">That is about ${fmt3(M, M.target)}${esc(unit3(M))}${M.P3 ? '' : ` of ${P.num(M.listN)} customers on the target list`}.</p>` : ''}`);
    }
    if (st === 2) {
      const pool = D.skus.filter((k) => w.obj !== 'partnr' || k.partnr);
      const cats = P.uniq(pool.map((k) => k.cat)).filter(Boolean).sort((x, y) => (CATL5[x] || x).localeCompare(CATL5[y] || y));
      const inCat = pool.filter((k) => k.cat === w.pcat); const brands = P.uniq(pool.map((k) => k.brand)).filter((b) => b && b !== 'Generic').sort((x, y) => x.localeCompare(y)); /* 23 Dec user: Brand lists every brand, not only the ones in this category; Generic is not a brand */
      const picked = w.skus.map((k) => D.skuById[k]).filter(Boolean);
      const chips = picked.length ? `<div class="cq5-chips">${picked.map((k) => `<span class="cq5-chip">${esc(k.name.split(' — ')[0])}<button type="button" data-act="cq5Rm" data-v="${k.id}" aria-label="Remove ${esc(k.name)}">${ic('x', 12)}</button></span>`).join('')}</div>` : '';
      const dd = (id, ch, ph, opts, cur) => `<select class="inp" id="${id}" data-ch="${ch}" required>${cur ? '' : `<option value="" disabled selected hidden>${ph}</option>`}${opts.map(([v, l]) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      const ks = inCat.filter((k) => !w.pbr || k.brand === w.pbr).sort((x, y) => x.name.localeCompare(y.name));
      const lst = w.pcat && w.pbr && !ks.length ? `<p class="cq5-none">No ${esc(w.pbr)} products in ${esc(CATL5[w.pcat] || w.pcat)}. Pick another brand or category.</p>` : w.pcat ? `<div class="cq5-list cq5-plist">${ks.map((k) => `<label class="cq5-ck cq5-pk ${w.skus.includes(k.id) ? 'on' : ''}"><input type="checkbox" value="${k.id}" data-ch="cq3Arr" data-k="skus" ${w.skus.includes(k.id) ? 'checked' : ''}><img src="assets/${esc(k.img || 'partnr-oil.webp')}" alt="" loading="lazy"><span>${esc(k.name.replace(/ — /g, ' · '))}</span><em>${esc(k.brand)}</em></label>`).join('')}</div>` : '';
      body += q5(w.obj === 'cross' || M.P3 ? 'Products to pitch' : 'Products to pitch (optional)', `<div class="cq5-g2"><div class="fld"><label for="cq5-pc">Category</label>${dd('cq5-pc', 'cq5Pc', 'Select a category', cats.map((c) => [c, CATL5[c] || c]), w.pcat || '')}</div><div class="fld"><label for="cq5-pb">Brand</label>${w.pcat ? dd('cq5-pb', 'cq5Pb', 'Select a brand', brands.map((b) => [b, b]), w.pbr || '') : '<select class="inp" disabled><option>Select a category first</option></select>'}</div></div>${chips}${lst}`, picked.length ? `${picked.length} selected` : '');
      const offs = OFFERS.filter((o) => dOf(o.to) >= TODAY);
      body += q5('Customer offer', `<select class="inp" data-ch="cq4C" data-k="offer" aria-label="Customer offer" required>${T.offer ? '' : '<option value="" disabled selected hidden>Select an offer</option>'}<option value="__none" ${T.offer && !w.offer && !w.offNew ? 'selected' : ''}>No offer</option>${offs.map((o) => `<option value="${o.id}" ${w.offer === o.id ? 'selected' : ''}>${esc(o.name)} · ${esc(o.from)} to ${esc(o.to)}</option>`).join('')}<option value="__new" ${w.offNew ? 'selected' : ''}>Create a new customer offer</option></select>
        ${w.offNew ? `<div class="cq5-g2"><div class="fld"><label for="cq5-onm">Offer name</label><input class="inp" id="cq5-onm" data-in="cq3T" data-k="onm" value="${esc(w.onm || '')}" placeholder="e.g. 5% off on 2 packs of 20W40"></div><div class="fld"><label for="cq5-opc">Discount (%)</label><input class="inp" id="cq5-opc" inputmode="numeric" data-in="cq3T" data-k="opc" value="${esc(w.opc || '')}" placeholder="5"></div><div class="fld"><label for="cq5-omn">Minimum order (₹)</label><input class="inp" id="cq5-omn" inputmode="numeric" data-in="cq3T" data-k="omn" value="${esc(w.omn || '')}" placeholder="1500"></div><div class="fld"><label for="cq5-ocap">Maximum discount (₹)</label><input class="inp" id="cq5-ocap" inputmode="numeric" data-in="cq3T" data-k="ocap" value="${esc(w.ocap || '')}" placeholder="300"></div></div>` : ''}`);
      w.incOn = false;
    }
    if (st === 3) {
      body += q5('Dates', `<div class="cq5-g2"><div class="fld"><label for="cq5-st">Start</label><input type="date" class="inp" id="cq5-st" data-ch="cq4C" data-k="start" value="${T.start ? esc(w.start) : ''}" min="${isoD(new Date(TODAY.getTime() + DAY))}"></div><div class="fld"><label for="cq5-en">End</label><input type="date" class="inp" id="cq5-en" data-ch="cq4C" data-k="end" value="${T.end ? esc(w.end) : ''}"></div></div>`, T.start && T.end ? plural(M.T.total, 'working day') + ' (Sundays excluded)' : 'Starts from tomorrow; Sundays are excluded');
      body += q5('Campaign name', `<input class="inp" data-in="cq3T" data-k="name" value="${esc(w.name)}" placeholder="e.g. Okhla reactivation push" aria-label="Campaign name">`);
    }
    if (st === 4) {
      const reach = `${plural(M.R.ses.length, 'SE')} · ${plural(new Set(M.R.ses.map((s) => s.store)).size, 'dark store')}`;
      const rows = [[1, 'Goal and target', `${esc((GOALS4.find((x) => x[0] === w.obj) || [0, GOAL3[c.obj]])[1])} · ${fmt3(M, M.target)}${esc(unit3(M))}`], [1, 'Who', esc(reach)], [2, 'Products and offer', `${w.skus.length ? plural(w.skus.length, 'product') : 'No specific products'} · ${w.offNew ? `new offer: ${esc(w.onm || 'unnamed')}` : w.offer && offerById[w.offer] ? esc(offerById[w.offer].name) : 'no offer'}`], [3, 'Dates', `${esc(c.start)} to ${esc(c.end)} · ${plural(M.T.total, 'working day')}`], [3, 'Name', esc(w.name || '-')]];
      const note = (arr, cls, t) => (arr.length ? `<div class="cq5-note ${cls}"><b>${t}</b>${arr.map(([hh, e]) => `<span>${esc(hh)}. ${esc(e)}</span>`).join('')}</div>` : '');
      body += `${note(ck.blk, 'info', 'Good to fix before sending')}${note(ck.conf.filter(([hh]) => !/incentive/i.test(hh)), 'warn', 'Check before sending')}
        <div class="cq5-rv">${rows.map(([n, t, v]) => `<div class="cq5-rvr"><span>${t}</span><b>${v}</b><button type="button" class="btn sm icon" data-act="cq4Go" data-s="${n}" title="Edit ${esc(t)}" aria-label="Edit ${esc(t)}">${ic('edit', 14)}</button></div>`).join('')}</div>`;
    }
    const stepOf = (t) => (/name|why|date|start|end|day|week/i.test(t) ? 3 : /product|offer|sku|pitch/i.test(t) ? 2 : 1); const bad = new Set(ck.blk.map(([hh, e]) => stepOf(hh + ' ' + e)));
    const stepOk = st === 1 ? !!(T.obj && T.mode && (w.mode === 'all' || (w[w.mode] || []).length) && (T.u || T.tr)) : st === 2 ? ((w.obj !== 'cross' && !M.P3) || w.skus.length > 0) : st === 3 ? !!(T.start && T.end && w.end >= w.start) && !!(w.name || '').trim() : true;
    const foot = `<div class="cq5-foot">${st > 1 ? `<button type="button" class="btn" data-act="cq4Step" data-d="-1">Previous</button>` : '<span></span>'}<span class="sp"></span>${st < 4 ? `<button type="button" class="btn primary" data-act="cq4Step" data-d="1" ${stepOk ? '' : 'disabled'}>Next</button>` : `<span class="cq5-to">This will be sent to <b>${esc(NH().name)}</b>, VP, for approval.</span><button type="button" class="btn primary" data-act="cq3Send">${w.forId ? 'Resend request' : 'Send request'}</button>`}</div>`; /* 22 Dec user: the checks inform, they never disable Send */
    request5.last = { body, foot, st, bad }; /* 3 Dec user: the same wizard also draws in a pop-up */
    return `<div class="cq5"><section class="cq5-card">${stepper5(st, bad, true)}<h2 class="cq5-h">${esc(STEPS4[st - 1])}</h2><div class="cq5-body">${body}</div>${foot}</section></div>`;
  }
  P.C.cq5Mode = (v) => { const w = P.S.rq3; if (w) { w.mode = v; (w.t = w.t || {}).mode = 1; } };
  P.C.cq5Pc = (v) => { const w = P.S.rq3; if (w) { w.pcat = v; w.pbr = ''; } };
  P.C.cq5Pb = (v) => { const w = P.S.rq3; if (w) w.pbr = v; };
  P.A.cq5By = (d) => { const w = P.S.rq3; if (w) { w.pby = d.v; w.pgrp = ''; } };
  P.A.cq5Grp = (d) => { const w = P.S.rq3; if (w) { w.pgrp = d.v; w.q = ''; } };
  P.A.cq5Rm = (d) => { const w = P.S.rq3; if (w) w.skus = w.skus.filter((k) => k !== d.v); };
  // requested campaigns (yours, not live yet): a pop-up on the Campaigns page
  const REQ5 = (c) => c && KIND3(c) === 'local' && !LIVE(c) && c.status !== 'Completed';
  P.modals.cq5New = () => { const w = P.S.rq3; if (!w) return { title: 'Request a campaign', body: '' }; request5({ q: {}, arg: 'new' }); const L = request5.last; const bars = `<div class="cq5-pb" role="list" aria-label="Progress">${STEPS4.map((l, i) => `<span role="listitem" class="${i + 1 < L.st ? 'done' : i + 1 === L.st ? 'cur' : ''}" title="${esc(l)}"><i></i></span>`).join('')}</div>`;
    return { title: 'Request a campaign', wide: 1, sub: `Step ${L.st} of 4 · ${esc(STEPS4[L.st - 1])}`, body: `<div class="cq5m">${bars}<div class="cq5-body">${L.body}</div></div>`, foot: L.foot }; };
  P.modals.cq5Req = (m) => { const c = find(m.id); if (!c) return { title: 'Campaign', body: P.empty('Campaign not found', 'It may have been withdrawn.', 'megaphone') };
    const M = m3(c); const ks = (c.skus || []).map((k) => D.skuById[k]).filter(Boolean); const of = c.offer && offerById[c.offer];
    const multi = P.uniq(M.R.ses.map((s) => s.cluster)).length > 1; const sent = (c.hist || []).find((x) => /sent/i.test(x.what));
    const nhSt = c.status === 'Pending Approval' ? 'Waiting' : c.status === 'Changes requested' ? 'Asked for changes' : c.status === 'Rejected' ? 'Rejected' : c.status === 'Draft' ? 'Not sent yet' : 'Approved';
    const chain = [['You', c.status === 'Draft' ? 'Draft' : 'Sent ' + (sent ? sent.at : c.submitted || ''), c.status === 'Draft' ? '' : 'done'], [NH().name, nhSt, nhSt === 'Approved' ? 'done' : nhSt === 'Waiting' ? 'on' : nhSt === 'Not sent yet' ? '' : 'bad']]
      .concat(multi ? [[VP().name, 'Also approves', c.status === 'Upcoming' ? 'done' : '']] : []).concat([['Live', 'Starts ' + c.start, '']]);
    const steps = `<ol class="cq5-steps cq5-chain">${chain.map(([t, s, cls], i) => `<li class="${cls}"><span class="cq5-s0"><span class="cq5-sn">${cls === 'done' ? ic('check', 12) : cls === 'bad' ? '!' : i + 1}</span><span class="cq5-sl">${esc(t)}<em>${esc(s)}</em></span></span></li>`).join('')}</ol>`;
    const row = (t, v) => `<div class="cq5-rvr"><span>${t}</span><b>${v}</b></div>`;
    const body = `${steps}<div class="cq5-rv">${row('Goal and target', `${esc(GOAL3[c.obj])} · ${fmt3(M, M.target)}${esc(unit3(M))}`)}${row('Who', `${plural(M.R.ses.length, 'SE')} · ${plural(new Set(M.R.ses.map((s) => s.store)).size, 'dark store')}`)}${row('Products', ks.length ? esc(ks.slice(0, 3).map((k) => k.name.split(' — ')[0]).join(', ')) + (ks.length > 3 ? ` +${ks.length - 3} more` : '') : 'No specific products')}${row('Customer offer', of ? esc(of.name) : 'No offer')}${row('Dates', `${esc(c.start)} to ${esc(c.end)} · ${plural(M.T.total, 'working day')}`)}</div>`;
    const foot = c.status === 'Changes requested' ? `<a class="btn primary" href="#/campaigns/new?id=${c.id}" data-act="close" data-w="modal">Edit and resend</a>` : c.status === 'Pending Approval' ? `<button type="button" class="btn" data-act="cq3Withdraw" data-id="${c.id}">Withdraw request</button>` : '';
    return { title: esc(c.name), sub: esc(c.status === 'Pending Approval' ? 'Waiting for approval' : ST[c.status] ? ST[c.status].l : c.status), body: `<div class="cq5-pop">${body}</div>`, foot, cls: 'cq5-m' };
  };
  const rc = { title: titleOf, get noPeriod() { return !!(P.R && P.R.arg); }, periodSeg: true, filters: ['none'], render: (R) => { if (R.arg && R.arg !== 'new' && REQ5(find(R.arg))) { const id = R.arg; setTimeout(() => { P.go('#/campaigns'); setTimeout(() => P.openModal('cq5Req', { id }), 60); }, 0); return overview4(Object.assign({}, R, { arg: '' })); } if (R.arg === 'new') { const open = P.S.modal && P.S.modal.n === 'cq5New'; if (!open && P.S.rq3 && P.S.rq3.opened) { P.S.rq3 = null; setTimeout(() => P.go('#/campaigns'), 0); return overview4(Object.assign({}, R, { arg: '', q: {} })); } const w0 = rq3Init(R); w0.modal = 1; if (!open) { w0.opened = 1; w0.t = {}; setTimeout(() => { P.S.modal = { n: 'cq5New' }; P.render(); }, 60); } return overview4(Object.assign({}, R, { arg: '', q: {} })); } return R.arg ? detail5(R) : overview4(R); }, fbarEnd: () => '', /* 3 Dec user: only City, Dark store and the period on Campaigns; no SE or Goal filters */
    crumbs: (R) => (R.arg ? [['Campaigns', '#/campaigns'], [R.arg === 'new' ? (R.q.id ? 'Edit request' : 'Request a campaign') : (find(R.arg) || {}).name || R.arg]] : []),
    actions: (R) => (R.arg ? '' : `<a class="btn primary sm" href="#/campaigns/new">${ic('plus', 14)}Request a campaign</a>`) };
  // 20 Nov user: no page filters on a request or a campaign that is not running (a request page has nothing to filter)
  const noF = () => { if (!(P.R && /^campaign/.test(P.R.name) && P.R.arg)) return false; if (P.R.arg === 'new') return true; const c = find(P.R.arg); return !c || !(LIVE(c) || c.status === 'Completed'); };
  Object.defineProperty(rc, 'noFilters', { get: noF });
  P.css(`.cpw > .cpw-sum.cc5{position:sticky;top:84px;align-self:start}
  .cpw .cpw-form{gap:0!important}
  .cpw-blk{display:flex;flex-direction:column;gap:16px;padding:20px 0;border-top:1px solid #eef0f4}.cpw-blk:first-child{padding-top:4px;border-top:0}
  .cpw-bh{display:flex;flex-direction:column;gap:2px}.cpw-bh b{font-size:14px;font-weight:600;color:var(--ink)}.cpw-bh span{font-size:12.5px;color:#6b7385}
  .cpw-grid.three{grid-template-columns:repeat(3,minmax(0,1fr))}
  .cpw-grid .cpw-rc,.cpw-grid .cpw-ck{height:100%;box-sizing:border-box}
  .cpw-grid .cpw-ck{align-items:center}
  .cpw textarea.cpw-ta{padding:10px 12px;line-height:1.5;resize:vertical;min-height:84px}
  .cpw .cpw-ro{display:flex;flex-direction:column;justify-content:center;gap:1px;min-height:38px;padding:6px 12px;border:1px solid #e6e9ef;border-radius:8px;background:#f6f7fa;box-sizing:border-box}
  .cpw .cpw-ro b{font-size:13px;font-weight:500;color:var(--ink)}.cpw .cpw-ro em{font-style:normal;font-size:11.5px;color:#6b7385}
  @media (max-width:900px){.cpw-grid.three{grid-template-columns:minmax(0,1fr)}}`);
  P.route('campaigns', rc);
  P.route('campaign', Object.defineProperty(Object.assign({}, rc, { noPeriod: true, periodSeg: false, render: detail5, crumbs: (R) => [['Campaigns', '#/campaigns'], [(find(R.arg) || {}).name || R.arg]] }), 'noFilters', { get: noF, configurable: true }));
  // legacy tab links (?tab=active / upcoming / draft / pending / completed) map onto the status filter
  const LEG = { active: 'live', upcoming: 'Upcoming', draft: 'Draft', pending: 'Pending Approval', completed: 'Completed' };
})();

/* 30 Nov user: numbers on hover for each bar on campaign detail pages */
(function () {
  let tip = null;
  const hide = () => { if (tip) tip.hidden = true; };
  document.addEventListener('mousemove', (e) => {
    const t = e.target && e.target.closest && e.target.closest('.app.r-campaign .main [data-tip]');
    if (!t) return hide();
    if (!tip) { tip = document.createElement('div'); tip.className = 'cq-tip'; document.body.appendChild(tip); }
    tip.textContent = t.getAttribute('data-tip');
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX - w / 2)) + 'px';
    tip.style.top = (e.clientY - tip.offsetHeight - 12) + 'px';
  }, { passive: true });
  window.addEventListener('scroll', hide, true);
})();
