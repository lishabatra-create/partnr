/* Campaigns (old) · restored 18 Nov 2026 at the user's request: the Campaigns page as it was before the 18 Nov rebuild, unchanged,
   as its own sidebar entry below Campaigns. Routes #/campaignsold · #/campaignold/<id> · #/campaignsold/new. Reads D.campaigns; never reseeds or rewrites it.
   --- original header ---
   Module 9 — Campaigns (redesign, 16 Nov 2026 brief)
   Overview #/campaigns · detail #/campaignsold/<id> (legacy #/campaignold/<id>) · wizard #/campaignsold/new[?id=&obj=&ses=&stores=&name=&from=]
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
    react: { k: 'react', l: 'Reactivation of inactive mechanics', s: 'Reactivation', m: 'Reactivated customers', mL: 'Lapsed customers who ordered again (₹1,200+)', money: 0, icon: 'refresh', co: 'kpi=inactive', visit: 'reactivation', focus: 'field',
      outcome: 'Lapsed customers place a ₹1,200+ order again', seDo: 'Visit or call your lapsed customers first, ask why they stopped and offer the win-back terms.', rule: 'Ordered before, no order in the last 30 days (at risk or inactive)', sec: ['gmv', 'orders'] },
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
    { id: 'OF-PSW', name: 'Partnr Switch: 5% off on 2 packs', obj: ['partnr'], skus: ['P-OIL-SN5', 'P-OIL-SL'], from: '1 Nov', to: '30 Nov', geo: 'NC1 + NC2', elig: 'Shops buying a competing engine oil', cap: 'Max ₹250 per order' },
    { id: 'OF-WB7', name: 'Win-back: 7% off, up to ₹300, on ₹1,500+', obj: ['react'], skus: [], from: '1 Nov', to: '30 Nov', geo: 'NC1 + NC2', elig: 'No order in 30+ days', cap: 'One use per shop' },
    { id: 'OF-FO1', name: 'First order: ₹100 off on ₹1,200+', obj: ['first'], skus: [], from: '1 Nov', to: '15 Nov', geo: 'NC1 + NC2', elig: 'KYC-verified, never ordered', cap: 'First order only' },
    { id: 'OF-BRK', name: 'Brakes: ₹150 off on ₹1,500+', obj: ['cross'], skus: ['P-BS', 'ASK-BS', 'ASK-DP'], from: '3 Nov', to: '23 Nov', geo: 'NC2', elig: 'All transacting shops', cap: 'Twice per shop' },
    { id: 'OF-CK', name: 'Free chain lube with 2 chain kits', obj: ['cross'], skus: ['HERO-CK', 'ROL-CK', 'TVS-CK', 'P-CK'], from: '16 Nov', to: '6 Dec', geo: 'NC1', elig: 'All transacting shops', cap: 'While stocks last' },
    { id: 'OF-RPT', name: 'Reorder reward: 2% back on repeat ₹2,000+', obj: ['repeat'], skus: [], from: '1 Nov', to: '15 Nov', geo: 'NC1 + NC2', elig: '2+ orders in 90 days', cap: '₹200 per month' },
    { id: 'OF-FEST', name: 'Festive lubes combo', obj: ['cross', 'partnr'], skus: ['P-OIL-SN5', 'CAS-ACT', 'P-GEAR'], from: '10 Oct', to: '31 Oct', geo: 'NC1 + NC2', elig: 'All transacting shops', cap: 'Combo pricing' },
  ];
  const offerById = Object.fromEntries(OFFERS.map((o) => [o.id, o]));
  const progById = (id) => (D.programs || []).find((p) => p.id === id);

  /* ================= Campaign records (shape kept compatible with D.campaigns users) ================= */
  const ALL_SE = () => D.ses.map((s) => s.id);
  const SEED = [
    { id: 'CMP-PS20', name: 'Partnr 20W40 Switch Drive', obj: 'partnr', status: 'Active', start: '1 Nov', end: '30 Nov', geo: { clusters: ['NC1', 'NC2'] }, skus: ['P-OIL-SN5', 'P-OIL-SL'], offer: 'OF-PSW', prog: 'INC-PBM', owner: 'Category team', created: '24 Oct', rate: 920, prio: 'High', beat: true,
      desc: 'Switch engine-oil buyers to Partnr Synthetic 20W40' },
    { id: 'CMP-BRK', name: 'Brake Parts Booster', obj: 'cross', status: 'Active', start: '3 Nov', end: '23 Nov', geo: { clusters: ['NC2'] }, skus: ['P-BS', 'ASK-BS', 'ASK-DP'], offer: 'OF-BRK', owner: 'Category team', created: '28 Oct', rate: 730, prio: 'Normal', beat: true,
      desc: 'Grow brake parts value per mechanic' },
    { id: 'CMP-WB11', name: 'Win-back November', obj: 'react', status: 'Active', start: '1 Nov', end: '30 Nov', geo: { clusters: ['NC1', 'NC2'] }, skus: [], offer: 'OF-WB7', owner: 'Sales ops', created: '25 Oct', rate: 0.66, prio: 'High', beat: true,
      desc: 'Reactivate high-value inactive mechanics' },
    { id: 'CMP-FOE', name: 'East NCR First Orders', obj: 'first', status: 'Active', start: '2 Nov', end: '14 Nov', geo: { stores: ['GZB-SBD', 'GZB-RJN', 'GNO', 'NOI-63', 'NOI-18'] }, skus: [], offer: 'OF-FO1', owner: 'me', created: '30 Oct', rate: 0.75, prio: 'Normal', beat: true,
      desc: 'Convert onboarded shops in Ghaziabad and Noida to a first order' },
    { id: 'CMP-RPT', name: 'Delhi Regulars Reorder', obj: 'repeat', status: 'Active', start: '4 Nov', end: '24 Nov', geo: { cities: ['DEL'] }, skus: [], offer: 'OF-RPT', owner: 'me', created: '1 Nov', rate: 1.75, prio: 'Normal', beat: true,
      desc: 'Keep Delhi regulars on their usual reorder cycle' },
    { id: 'CMP-CK', name: 'Chain Kit Season', obj: 'cross', status: 'Upcoming', start: '16 Nov', end: '6 Dec', geo: { clusters: ['NC1'] }, skus: ['HERO-CK', 'ROL-CK', 'TVS-CK', 'P-CK'], offer: 'OF-CK', owner: 'Category team', created: '6 Nov', rate: 450, prio: 'Normal', beat: true,
      desc: 'Pre-winter chain kit replacement push', approvedBy: 'nh' },
    { id: 'CMP-SPK', name: 'Spark Plug Cross-sell', obj: 'cross', status: 'Pending Approval', start: '20 Nov', end: '20 Dec', geo: { clusters: ['NC1', 'NC2'] }, skus: ['CH-SPB', 'CH-SPS', 'BSH-SP', 'P-SP'], offer: null, owner: 'me', created: '7 Nov', rate: 160, prio: 'Normal', beat: true,
      desc: 'Add spark plugs to every engine-oil order', inc: { metric: 'Spark plug orders', thr: 12, amt: 400, slabs: [[12, 400], [20, 750]], status: 'Pending', why: 'Spark plugs are on 9% of oil orders; a small per-SE reward should lift attach.' }, submitted: '8 Nov' },
    { id: 'CMP-WB6', name: 'Reactivation catch-up · 6 SEs', obj: 'react', status: 'Changes requested', start: '17 Nov', end: '28 Nov', geo: { ses: 'react6' }, skus: [], offer: 'OF-WB7', owner: 'me', created: '6 Nov', rate: 1.1, prio: 'High', beat: true,
      desc: 'Six SEs behind on reactivation focus on their lapsed customers', submitted: '7 Nov', ask: 'Target is higher than the lapsed customers these 6 SEs have. Bring it within reach or add SEs.' },
    { id: 'CMP-SNP1', name: 'Sonipat First Orders', obj: 'first', status: 'Draft', start: '17 Nov', end: '30 Nov', geo: { stores: ['SNP'] }, skus: [], offer: null, owner: 'me', created: '9 Nov', rate: 0.35, prio: 'Normal', beat: true,
      desc: 'Convert KYC-verified mechanics in Sonipat to a first order' },
    { id: 'CMP-CLT', name: 'Clutch Cable Push', obj: 'cross', status: 'Cancelled', start: '5 Nov', end: '25 Nov', geo: { clusters: ['NC2'] }, skus: ['CAB-ACC', 'CAB-CLT', 'P-CAB'], offer: null, owner: 'me', created: '29 Oct', rate: 300, prio: 'Normal', beat: true,
      desc: 'Add clutch cables to brake orders', cancelled: '4 Nov', cancelWhy: 'Same SEs and shops as Brake Parts Booster in NC2; merged to avoid competing priorities.' },
    { id: 'CMP-DIW', name: 'Diwali Lubes Push', obj: 'cross', status: 'Completed', start: '10 Oct', end: '31 Oct', geo: { clusters: ['NC1', 'NC2'] }, skus: ['P-OIL-SN5', 'CAS-ACT', 'P-GEAR', 'P-LUBE'], offer: 'OF-FEST', owner: 'Category team', created: '1 Oct', rate: 670, prio: 'High', beat: true,
      desc: 'Festive lubricant stocking', spend: 1 },
    { id: 'CMP-WB10', name: 'Win-back October', obj: 'react', status: 'Completed', start: '1 Oct', end: '31 Oct', geo: { clusters: ['NC1', 'NC2'] }, skus: [], offer: 'OF-WB7', owner: 'Sales ops', created: '24 Sep', rate: 0.42, prio: 'High', beat: true,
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
      if (c.status === 'Pending Approval') c.approval = { by: NH().name, level: 'National Head', submitted: c.submitted };
      return c;
    });
    D.campaigns.length = 0; out.forEach((c) => D.campaigns.push(c));
  }
  function scopeClusters(c) { return P.uniq(geoSes(c).map((s) => s.cluster)); }
  function histFor(c) {
    const h = [{ at: c.created, by: c.owner, what: 'Created as draft' }];
    const ap = c.approvedBy === 'vp' ? VP().name : NH().name;
    if (['Pending Approval', 'Changes requested', 'Upcoming', 'Active', 'Completed', 'Cancelled', 'Paused'].includes(c.status)) h.push({ at: c.submitted || c.created, by: c.owner, what: 'Submitted for approval' });
    if (c.status === 'Changes requested') h.push({ at: '9 Nov', by: NH().name + ' · National Head', what: 'Asked for changes', note: c.ask });
    if (['Upcoming', 'Active', 'Completed', 'Paused', 'Cancelled'].includes(c.status)) h.push({ at: c.submitted || c.created, by: ap + ' · National Head', what: 'Approved' });
    if (c.status === 'Upcoming') h.push({ at: c.created, by: 'System', what: 'Scheduled · starts ' + c.start, note: 'Beat plans include it from ' + c.start });
    if (['Active', 'Completed', 'Paused'].includes(c.status)) h.push({ at: c.start, by: 'System', what: 'Went live', note: 'AI beat plans started prioritising the audience' });
    if (c.id === 'CMP-PS20') h.push({ at: '5 Nov', by: NH().name + ' · National Head', what: 'Target raised', note: 'Partnr target raised 10% after the first week' });
    if (c.id === 'CMP-WB11') h.push({ at: '6 Nov', by: c.owner, what: 'Audience updated', note: 'Dynamic audience: customers who lapse during the campaign are added' });
    if (c.status === 'Cancelled') h.push({ at: c.cancelled, by: NH().name + ' · National Head', what: 'Cancelled', note: c.cancelWhy });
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
    react: (m) => ['inactive', 'atrisk', 'reactivated'].includes(m.life) && m.gmvLife > 0,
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
  P.PAGE_F.campaignsold = ['cluster', 'city', 'store', 'cohort'];
  P.PAGE_F.campaignold = ['cluster', 'city', 'store', 'cohort'];
  const qf = (R) => ({ se: R.q.se || '', obj: OBJ_ALIAS[R.q.obj] || R.q.obj || '', st: R.q.st || '' });
  const seOKf = (q) => { const f = P.S.f; const any = f.cluster.length || f.city.length || f.store.length || f.cohort.length || q.se; return any ? (s) => P.seOK(s) && (!q.se || s.id === q.se) : null; };
  const inView = (c, q) => (!q.obj || c.obj === q.obj) && (!q.st || (q.st === 'live' ? ['Active', 'Paused'].includes(c.status) : c.status === q.st)) && (!seOKf(q) || geoSes(c).some(seOKf(q)));
  P.C.cqoF = (v, el) => { const k = el.dataset.k || (el.dataset && el.dataset.ch2); P.go(P.href({ [k]: v || null })); return false; };
  P.C.cqoFse = (v) => { P.go(P.href({ se: v || null })); return false; };
  P.C.cqoFobj = (v) => { P.go(P.href({ obj: v || null })); return false; };
  P.C.cqoFst = (v) => { P.go(P.href({ st: v || null })); return false; };
  function cpFilters(R) {
    if (R.arg === 'new') return '';
    const q = qf(R); const ses = P.ses().slice().sort(P.by('name'));
    return `<div class="cpx-ff">${P.ddF('cpx-se', 'SE', [['', 'All SEs']].concat(ses.map((s) => [s.id, s.name])), q.se, 'cqoFse', { on: !!q.se })}
      ${R.arg ? '' : P.ddF('cpx-obj', 'Objective', [['', 'All objectives']].concat(Object.values(OBJ).map((o) => [o.k, o.s])), q.obj, 'cqoFobj', { on: !!q.obj })}
      ${R.arg ? '' : P.ddF('cpx-st', 'Status', [['', 'All statuses'], ['live', 'Live (active or paused)']].concat(Object.entries(ST).map(([k, x]) => [k, x.l])), q.st, 'cqoFst', { on: !!q.st })}</div>`;
  }

  // expose for other modules (kept from the previous version)

  // records are seeded by mod-campaigns.js
  // keep the shared record in step with the engine (Command Centre and My Team read target / achieved / funnel)
  function syncCompat(c) { const R = calc(c); Object.assign(c, { target: R.target, achieved: R.actual, funnel: [R.targeted, R.contacted, R.X.filter((x) => x.contact && x.contact.t === 'visit').length, R.converted], ses: R.ses.length, audience: R.targeted, seIds: R.ses.map((s) => s.id) }); }
  const bump = (c) => { c.v = (c.v || 1) + 1; };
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
  const hrefC = (c, tab) => '#/campaignsold/' + c.id + (tab ? '?tab=' + tab : '');
  const coHref = (c, extra) => `#/mechanics?tab=all&${OBJ[c.obj].co}&reset=1${extra || ''}`;
  const nudgeAttr = (ids, text, tag) => `data-act="modal" data-n="nudge" data-ses="${esc(ids.join(','))}" data-text="${esc(text.slice(0, 160))}" data-cpx="${esc(tag || '')}"`;
  const callAttr = (s) => `data-act="call" data-se="${s.id}"`;
  const iconBtns = (s, text, tag) => `<span class="cpx-ib">${onLeave(s) ? `<span class="muted small" title="On leave today: no action needed">On leave</span>` : `<button type="button" class="tmc-ib cpx-ibb" ${callAttr(s)} title="Call ${esc(first(s.name))}" aria-label="Call ${esc(s.name)}">${P.ic('phone')}</button><button type="button" class="tmc-ib cpx-ibb" ${nudgeAttr([s.id], text, tag)} title="Send nudge" aria-label="Send nudge to ${esc(s.name)}">${P.ic('send')}</button>`}</span>`;
  // nudges are de-duplicated: an SE nudged today about the same problem (for any campaign) is skipped in bulk sends
  D.cpxNudged = D.cpxNudged || {};
  const wasNudged = (sid, kind) => (D.cpxNudged[sid] || []).some((x) => x.kind === kind);
  const dedupe = (ids, kind) => { const keep = ids.filter((id) => !wasNudged(id, kind)); return { keep, skip: ids.length - keep.length }; };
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
  const PIC = { main: '#163a7f', exp: '#8a96b3', proj: '#9db7ec' };
  function cpLine(labels, series, o = {}) {
    const w = 640, h = o.h || 230, pl = 50, pr = 14, pt = 16, pb = 26, n = labels.length; const id = 'cpxg' + (++CPG);
    const vals = series.flatMap((s) => s.v.filter((x) => x != null && isFinite(x)));
    const nice = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };
    const top = nice(Math.max(1, ...vals)); const fy = o.fy || ((v) => P.num(v));
    const X = (i) => pl + (n === 1 ? (w - pl - pr) / 2 : (w - pl - pr) * i / (n - 1)); const Y = (v) => pt + (h - pt - pb) * (1 - v / top);
    let g = ''; const L = [];
    for (let i = 0; i <= 4; i++) { const v = top * i / 4; g += `<line x1="${pl}" x2="${w - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl${i ? '' : ' base'}"/>`; L.push({ x: pl - 10, y: Y(v), t: esc(fy(v)), k: 'ay' }); }
    const every = Math.max(1, Math.ceil(n / (o.maxL || 7)));
    labels.forEach((l, i) => { if (i === n - 1 || (i % every === 0 && n - 1 - i >= Math.max(1, every * 0.75))) L.push({ x: X(i), y: h - 2, t: esc(l), k: 'ax' + (n > 1 && i === n - 1 ? ' cpx-axn' : n > 1 && i === 0 ? ' cpx-ax0' : '') }); });
    const lines = series.map((s, si) => { const pts = s.v.map((v, i) => (v == null || !isFinite(v) ? null : [X(i), Y(v), i])).filter(Boolean); if (!pts.length) return '';
      const d = pts.length === 1 ? `M${(pts[0][0] - 3).toFixed(1)} ${pts[0][1].toFixed(1)} L${(pts[0][0] + 3).toFixed(1)} ${pts[0][1].toFixed(1)}` : P.ch.smooth(pts.map((p) => [p[0], p[1]]));
      if (s.mk) pts.forEach((p) => L.push({ x: p[0], y: p[1], t: `<i style="--c:${s.c}"></i>`, k: 'cpx-mk ring' }));
      return `${s.area && pts.length > 1 ? `<defs><linearGradient id="${id}${si}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.c}" stop-opacity=".16"/><stop offset=".85" stop-color="${s.c}" stop-opacity=".02"/><stop offset="1" stop-color="${s.c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${pts[pts.length - 1][0].toFixed(1)} ${Y(0).toFixed(1)} L${pts[0][0].toFixed(1)} ${Y(0).toFixed(1)} Z" fill="url(#${id}${si})"/>` : ''}<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || (s.dash || s.dot ? 1.5 : 2)}" ${s.dash ? 'stroke-dasharray="5 5"' : s.dot ? 'stroke-dasharray="1.5 4"' : ''} stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`; }).join('');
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
    if (x.ask) return { h: `${B(esc(c.name))}: ${esc(NH().name)} asked for changes · ${esc(c.ask || '')}`, a: `<a class="btn xs" href="#/campaignsold/new?id=${c.id}">Edit and resubmit</a>` };
    if (x.incBlock) return { h: `${B(esc(c.name))} can't go live until ${SEP} / VP approve its SE incentive · starts ${esc(c.start)}`, a: `<a class="btn xs" href="${hrefC(c, 'approval')}">Review approval</a>` };
    const d = V.diag || {}; const lead = x.noLead ? '' : `${B(esc(c.name))} at ${B(P.pct(V.pace))} of expected`;
    if (x.late && d.k === 'aud') return { h: `${lead} · ends in ${B(V.T.calLeft + ' d')} with ${B(fmtM(c, V.remaining))} to go · the ${P.num(V.targeted - V.converted)} customers left can't cover it`, a: `<a class="btn xs" href="${hrefC(c)}">Review</a>` };
    if (d.k === 'reach' || x.exec.length >= Math.max(2, x.conv.length)) { const ids = dedupe(x.exec.map((r) => r.id), 'exec'); return { h: `${lead} · ${B(x.exec.length)} SEs have an execution gap (${esc(whereOf(x.exec))}): few campaign customers contacted`, a: x.exec.length ? xsBtn('Review SEs', `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="exec"`) : '' , ids }; }
    if (d.k === 'conv' || x.conv.length) return { h: `${lead} · ${B(x.conv.length)} SEs contact customers but few convert (${esc(whereOf(x.conv))})`, a: xsBtn('Review SEs', `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="conv"`) };
    return { h: `${lead} · ${esc(d.t || 'behind expected pace')}`, a: `<a class="btn xs" href="${hrefC(c)}">Review</a>` };
  }
  function hero(iv) {
    const x = iv[0]; if (!x) return '';
    const { c, V } = x; const d = V.diag || {}; const n = iv.length; const step = n > 1 ? `1 of ${n}` : '';
    if (x.ask || x.incBlock) { const l = ivLine(x); return P.aiHero({ pill: 'Needs your decision', step, num: esc(c.name), title: l.h, why: '', cta: { label: x.ask ? 'Edit and resubmit' : 'Review approval', attr: `data-act="go" data-href="${x.ask ? '#/campaignsold/new?id=' + c.id : hrefC(c, 'approval')}"` } }); }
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
        cta: { label: `Review ${plural(x.exec.length, 'SE')}`, attr: `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="exec"` } });
    }
    return P.aiHero({ pill: 'Needs intervention', step, num: P.pct(V.pace), unit: `of expected ${esc(mUnit(c))} so far`,
      title: `${esc(c.name)} reaches customers, but too few order`,
      why: `<b>${P.pct(V.conv)}</b> of contacted customers converted${bm != null ? ` vs <b>${P.pct(bm)}</b> on comparable campaigns` : ''}. <b>${x.conv.length}</b> SEs contact without converting (${esc(whereOf(x.conv))}); check the pitch, offer eligibility and follow-ups.`,
      cta: { label: `Review ${plural(x.conv.length, 'SE')}`, attr: `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="conv"` } });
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
      ['Active', 'Active', cnt(['Active', 'Paused']), behind ? `<span class="neg">${behind} behind pace</span>` : 'all on pace', 'live'],
      ['Upcoming', 'Scheduled', cnt('Upcoming'), nextUp ? `next starts ${esc(nextUp.start)}` : 'none scheduled', 'Upcoming'],
      ['Pending Approval', 'Pending approval', cnt('Pending Approval'), cnt('Pending Approval') ? `with ${esc(NH().name.split(' ')[0])} (National Head)` : 'nothing waiting', 'Pending Approval'],
      ['Draft', 'Drafts', cnt(['Draft', 'Changes requested']), cnt('Changes requested') ? `<span class="neg">${cnt('Changes requested')} need${cnt('Changes requested') === 1 ? 's' : ''} changes</span>` : 'private to you', 'Draft'],
      ['Completed', 'Completed', cnt('Completed'), `${scoped.filter((c) => c.status === 'Completed' && calc(c).health === 'achieved').length} met target`, 'Completed'],
    ];
    // 16 Nov user: lifecycle as ONE section with one simple segmented bar (§6.17 segmented) + a clickable key below it
    const LC = { live: '#6fbf8e', Upcoming: '#9db7ec', 'Pending Approval': '#e8bd52', Draft: '#b8bfcc', Completed: '#163a7f' }; const totN = tiles.reduce((a, t) => a + t[2], 0);
    const life = `<section class="cc5 cpx-life1"><div class="cpx-l1h"><h3>Campaigns by status</h3><span class="muted small">${P.num(totN)} in scope</span></div><div class="sbar seg cpx-l1b" role="img" aria-label="Campaigns by status">${tiles.filter((t) => t[2] > 0).map(([, l, n, , key]) => `<i style="flex:${Math.max(0.06, n / Math.max(1, totN))};background:${LC[key]}" title="${esc(l)}: ${n}"></i>`).join('')}</div><div class="cpx-l1k" role="list">${tiles.map(([, l, n, sub, key]) => `<a role="listitem" class="cpx-l1i ${q.st === key ? 'on' : ''}" href="${P.href({ st: q.st === key ? null : key })}"><span class="cpx-l1l"><i style="background:${LC[key]}"></i>${l} <b class="num">${n}</b></span><span class="cpx-l1s">${sub}</span></a>`).join('')}</div></section>`;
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
      ${P.kpiCard({ ai: `<b>${P.num(onP)}</b> live campaigns are on pace for the time used${bh ? `; <b>${P.num(bh)}</b> are behind and need a push before they end` : ''}${sl ? `, ${P.num(sl)} slightly behind` : ''}${ea ? `. ${P.num(ea)} started too recently to judge` : ''}.`, l: 'Live campaigns on pace', icon: 'target', v: `${P.num(onP)}<small>/${P.num(liveV.length - ea)}</small>`, chip: bh ? P.ktag(`${bh} behind`, 'dn') : '', barOff: P.tickStrip({ n: 36, segs: [{ v: onP, c: '#5cb88e', l: 'On pace' }, { v: sl, c: '#e8bd52', l: 'Slightly behind' }, { v: bh, c: '#e07a72', l: 'Behind' }, { v: ea, h: 1, l: 'Too early' }] }), foot: [`${sl} slightly behind${ea ? ` · ${ea} too early` : ''}`], href: P.href({ st: 'live' }), t: 'Health = achievement on the campaign’s own primary metric ÷ what was expected by today (target × working days used). On pace ≥ 100% · slightly behind 85–99% · behind < 85%. Provisional thresholds.' })}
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
    const perf = card(12, 'cpx-perf', `${head(`Campaign performance${seOK ? ' · ' + esc(P.scopeLabel()) : ''}`, `<button type="button" class="btn xs icon cpx-info" data-act="drawer" data-n="cqoDefs" title="How we measure" aria-label="How we measure">${ic('info', 15)}</button>`)}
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
      <div class="cpx-f2b" role="img" aria-label="Targeted customers by outcome">${fsg.filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.04, v / Math.max(1, uT))};background:${c}" title="${esc(l)}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cpx-f2k">${fsg.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>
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
      <div class="cpx-f2b" role="img" aria-label="Not contacted, by potential">${[['#c0322a', 'High potential', hpT], ['#e9a29b', 'Other', Math.max(0, ncT - hpT)]].filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.04, v / Math.max(1, ncT))};background:${c}" title="${l}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cpx-f2k"><span><i style="background:#c0322a"></i>High potential</span><span><i style="background:#e9a29b"></i>Other not contacted</span></div>
      <table class="cpx-f2t"><thead><tr><th>Campaign</th><th>Not contacted</th><th>To go</th></tr></thead><tbody>
        ${oppRows.map((x) => `<tr class="cpx-orow2" data-act="go" data-href="${coHref(x.V.c)}"><td>${ic(OBJ[x.V.c.obj].icon, 15)}${esc(x.V.c.name)}</td><td class="num">${P.num(x.nc)} <small>· ${P.num(x.hp)} high</small></td><td class="num"><span class="${x.late ? 'neg' : ''}">${fmtMk(x.V.c, x.V.remaining)}</span> <small class="${x.late ? 'neg' : ''}">· ${x.V.T.calLeft} d</small></td></tr>`).join('') || `<tr><td colspan="3" class="muted">No live campaigns</td></tr>`}
      </tbody></table>`);
    return `<div class="c5 cpx">${kpis}${life}<div class="c5-row">${perf}</div><div class="c5-row cpx-duo">${funnel}${opp}</div><div class="c5-row cpx-duo">${seContrib(R, liveV)}${storeContrib(R, liveV)}</div></div>`;
  }

  /* ================= Comparison: like with like, plus one normalised health measure ================= */
  P.A.cqoQ = (d) => { P.go(P.href({ [d.k]: d.v || null })); return false; };
  const seg2 = (k, items, cur) => `<div class="cpx-seg2" role="tablist">${items.map(([v, l, n]) => `<button type="button" role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="cqoQ" data-k="${k}" data-v="${v}">${esc(l)}${n != null ? ` <span class="num">${n}</span>` : ''}</button>`).join('')}</div>`;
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
      <div class="cpx-f2b" role="img" aria-label="${esc(title)}">${segs.filter((x) => x[2] > 0).map(([c, l, v]) => `<i style="flex:${Math.max(0.04, v / Math.max(1, P.sum(segs, (x) => x[2])))};background:${c}" title="${esc(l)}: ${P.num(v)}"></i>`).join('')}</div>
      <div class="cpx-f2k">${segs.map(([c, l, v]) => `<span><i style="background:${c}"></i>${l} <b class="num">${P.num(v)}</b></span>`).join('')}</div>
      ${rows.length ? `<table class="cpx-f2t"><thead><tr>${cols.map((c, i) => `<th${i ? ' class="num"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>` : P.empty('Nothing to show yet', 'Campaigns are too early to rank.', 'users')}
      ${foot ? `<div class="cpx-foot muted small">${foot}</div>` : ''}`);
  function seContrib(R, liveV) {
    const mode = R.q.seb === 'top' ? 'top' : 'bottom'; const A = seAgg(liveV).filter((e) => e.pace != null);
    const list = A.slice().sort((a, b) => (mode === 'top' ? b.pace - a.pace : a.pace - b.pace)).slice(0, 6);
    const on = A.filter((e) => e.pace >= 1).length, ex = A.filter((e) => e.d === 'exec').length, co = A.filter((e) => e.d === 'conv').length, bh = A.filter((e) => e.pace < 1 && !e.d).length;
    const gap = (e) => (e.d === 'exec' ? '<span class="neg">Execution gap</span>' : e.d === 'conv' ? '<span class="neg">Conversion gap</span>' : e.pace >= 1 ? 'On pace' : 'Behind');
    const rows = list.map((e) => `<tr class="click" data-act="go" data-href="${P.L.se(e.s.id, 'campaigns')}"><td><span class="cpx-f2n">${P.av(e.s.name, e.s.photo, 'xs')}<span><b>${esc(e.s.name)}</b><small>${esc(short(e.s.store))}</small></span></span></td><td class="num">${mode === 'top' ? P.pct(e.sh) : gap(e)}</td><td class="num"><b class="${pctTone(e.pace)}">${P.pct(e.pace)}</b></td></tr>`);
    const right = `${seg2('seb', [['', 'Needs help'], ['top', 'Top performers']], mode === 'top' ? 'top' : '')}${ex || co ? `<button class="btn sm" data-act="drawer" data-n="cqoSes" data-id="all" data-k="${ex >= co ? 'exec' : 'conv'}">Review SEs</button>` : ''}`;
    return f2('SE contribution', right, `${P.num(on)}<small>/${P.num(A.length)}</small>`, 'SEs at or above their campaign pace',
      [['#163a7f', 'On pace', on], ['#9db7ec', 'Behind', bh], ['#e07a72', 'Execution gap', ex], ['#f1b4ae', 'Conversion gap', co]],
      rows, ['SE', mode === 'top' ? 'Share of results' : 'Gap', 'Vs expected']);
  }
  function storeContrib(R, liveV) {
    const m = new Map();
    liveV.forEach((V) => { const by = P.groupBy(V.X, (x) => x.m.store); seResults(V).forEach((r) => { if (!r.exp) return; const st = r.s.store; const e = m.get(st) || { st, a: 0, e: 0, nc: 0, cv: 0, sh: 0 }; e.a += r.actual / Math.max(1, V.target); e.e += r.exp / Math.max(1, V.target); e.cv += r.cv; e.sh += r.share; m.set(st, e); });
      Object.entries(by).forEach(([st, xs]) => { const e = m.get(st); if (e) e.nc += xs.filter((x) => !x.contact).length; }); });
    const A = [...m.values()].map((e) => Object.assign(e, { pace: e.e ? e.a / e.e : 0 })).sort((a, b) => a.pace - b.pace);
    const behind = A.filter((e) => e.pace < 0.85).length;
    const rows = A.slice(0, 6).map((e) => `<tr class="click" data-act="go" data-href="${P.href({ store: e.st })}"><td><span class="cpx-f2n"><span><b>${esc(short(e.st))}</b><small>${esc((D.cityById[(D.storeById[e.st] || {}).city] || {}).name || '')}</small></span></span></td><td class="num">${P.num(e.cv)}</td><td class="num">${P.num(e.nc)}</td><td class="num"><b class="${pctTone(e.pace)}">${P.pct(e.pace)}</b></td></tr>`);
    return f2('Dark store contribution', '', `${P.num(behind)}<small>/${P.num(A.length)}</small>`, 'dark stores behind campaign pace',
      [['#163a7f', 'On pace', A.length - behind], ['#e07a72', 'Behind pace', behind]],
      rows, ['Dark store', 'Converted', 'Not contacted', 'Vs expected'], A.length > 6 ? `Lowest 6 of ${P.num(A.length)} dark stores shown.` : '');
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
    if (LIVE(c)) { acts.push(dd.keep.length ? `<button type="button" class="btn primary sm" title="${dd.keep.length} SEs behind their campaign pace${dd.skip ? ` · ${dd.skip} already nudged today` : ''}" ${nudgeAttr(dd.keep, `${c.name}: ${OBJ[c.obj].seDo}`, c.id + '|reminder')}>${ic('send', 14)}Nudge SEs behind</button>` : ''); acts.push(`<a class="btn sm" href="${coHref(c)}">${ic('users', 14)}Open customers</a>`); more = [['Request pause', 'cqoReq', 'pause'], ['Request cancellation', 'cqoReq', 'cancel']]; }
    if (c.status === 'Draft') { acts.push(`<a class="btn sm" href="#/campaignsold/new?id=${c.id}">${ic('edit', 14)}Edit draft</a>`, `<button type="button" class="btn primary sm" data-act="cqoSubmit" data-id="${c.id}">${ic('send', 14)}${route(c).direct ? 'Schedule campaign' : 'Submit for approval'}</button>`); more = [['Delete draft', 'cqoDel', '']]; }
    if (c.status === 'Changes requested') acts.push(`<a class="btn primary sm" href="#/campaignsold/new?id=${c.id}">${ic('edit', 14)}Edit and resubmit</a>`);
    if (c.status === 'Pending Approval') acts.push(`<button type="button" class="btn sm" data-act="cqoWithdraw" data-id="${c.id}">${ic('undo', 14)}Withdraw</button>`);
    if (c.status === 'Upcoming') { acts.push(`<a class="btn sm" href="${hrefC(c, 'beat')}">${ic('route', 14)}Beat Plan impact</a>`); more = [['Request cancellation', 'cqoReq', 'cancel']]; }
    if (c.status === 'Completed') acts.push(`<a class="btn primary sm" href="${followHref(c, R)}">${ic('plus', 14)}Start follow-up campaign</a>`);
    if (c.status === 'Cancelled' || c.status === 'Rejected') acts.push(`<button type="button" class="btn sm" data-act="cqoDup" data-id="${c.id}">${ic('copy', 14)}Duplicate as draft</button>`);
    const mo = more.length ? `<span class="cpx-more" data-stop="1"><button type="button" class="btn sm icon" data-act="pop" data-id="cpx-more" aria-label="More actions" title="More">${P.ic('more')}</button>${P.S.pop === 'cpx-more' ? `<div class="pop r cpx-pop">${more.map(([l, a, k]) => `<div class="opt" data-act="${a}" data-id="${c.id}" data-k="${k}">${esc(l)}</div>`).join('')}</div>` : ''}</span>` : '';
    const sec = OBJ[c.obj].sec.map((k) => ({ orders: 'orders', gmv: 'attributed GMV', buyers: 'buying customers' })[k]).join(', ');
    return `<section class="cc5 cpx-dh"><div class="cpx-dh-t"><span class="c5-ic cpx-dic">${ic(OBJ[c.obj].icon, 18)}</span><div class="cpx-dh-m"><div class="cpx-dh-n">${stPill(c.status)}${R.health !== 'na' ? hPill(R.health) : ''}</div>
      <div class="cpx-dh-d">${esc(c.objective || '')}</div>
      <div class="cpx-meta cpx-meta1"><span>${esc(OBJ[c.obj].l)}</span><span>${esc(c.start)} – ${esc(c.end)}${LIVE(c) ? ` · <b>${plural(T.calLeft, 'day')} left</b>` : c.status === 'Upcoming' ? ` · starts in ${plural(Math.round((T.a - TODAY) / DAY), 'day')}` : ''}</span><span title="${esc(geoTxt(c))}">${plural(R.ses.length, 'SE')} · ${plural(new Set(R.ses.map((x) => x.store)).size, 'dark store')}</span></div></div>
      <div class="cpx-dh-a">${acts.filter(Boolean).join('')}${mo}</div></div>${(() => { const h = notes(c, R); const n = (h.match(/class="cpx-nt/g) || []).length; return n ? `<details class="cpx-notes"><summary>${ic('info', 13)}${plural(n, 'note')} about this data</summary>${h}</details>` : ''; })()}</section>`; /* 16 Nov user: data notes collapsed into one line */
  }
  const followHref = (c, R) => { const ids = seResults(R).filter((r) => r.left > 0 && r.pace != null && r.pace < 1).map((r) => r.id).slice(0, 12); return `#/campaignsold/new?obj=${c.obj}&from=campaign&src=${c.id}${ids.length ? '&ses=' + ids.join(',') : ''}`; };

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
    if (['behind', 'slight'].includes(R.health) && R.diag) L.push(ai(`${B(P.pct(R.pace))} of expected · ${esc(R.diag.l.toLowerCase())}: ${esc(R.diag.t)}.`, R.diag.k === 'reach' && ex.length ? xsBtn('Review SEs', `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="exec"`) : R.diag.k === 'conv' && co.length ? xsBtn('Review SEs', `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="conv"`) : ''));
    if (co.length >= 2 && (!R.diag || R.diag.k !== 'conv')) L.push(ai(`${B(co.length)} SEs contact customers but few order (${esc(whereOf(co))})${bm != null ? `; usual contact-to-order is ${P.pct(bm)}` : ''}.`, xsBtn('Review SEs', `data-act="drawer" data-n="cqoSes" data-id="${c.id}" data-k="conv"`)));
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
        <td>${o ? `<span class="cpx-off">${esc(o.name)}</span><i class="cpx-sub">${esc(o.from)} – ${esc(o.to)}</i>` : '<span class="muted">No offer</span>'}</td>
        <td class="num"><b>${P.inr(earn(sk))}</b><i class="cpx-sub">per unit sold${incOK ? '' : ' · awaiting approval'}</i></td></tr>`; }).join('');
    const tbl = card(12, 'cpx-offp', `${head('Products in this campaign', `<span class="muted small">${anyP ? 'Any product counts for this objective · most-ordered shown' : plural(ids.length, 'product')}</span>`)}
      <div class="tbl-wrap"><table class="tbl cpx-offt"><thead><tr><th>Product</th><th class="num">Price</th><th>Customer offer</th><th class="num">SE earns</th></tr></thead><tbody>${rowsH}</tbody></table></div>
      <div class="cpx-foot muted small">Customer offers are view only and come from the central pricing system. SE earnings per unit are provisional${pg ? ` and paid through ${esc(pg.name)}` : ''}${inc && !incOK ? `; the local incentive is not confirmed until ${SEP} / VP approve it, so SEs must not be told about it yet` : ''}.</div>
      <div class="cpx-acts">${!inc && !['Completed', 'Cancelled', 'Rejected'].includes(c.status) ? smBtn('Propose SE incentive', `data-act="modal" data-n="cqoInc" data-id="${c.id}"`, 'wallet') : ''}<a class="btn sm" href="#/incentives">Incentives & Payouts</a></div>`);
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
    r.push(['nh', `${NH().name} · National Distribution Head`, 'approves the campaign, target and audience']);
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
    const sim = ['Pending Approval'].includes(c.status) || (c.inc && c.inc.status === 'Pending') ? `<div class="cpx-sim"><span class="muted small">Prototype only · simulate the approver's decision:</span>${c.status === 'Pending Approval' ? `${xsBtn('Approve', `data-act="cqoDecide" data-id="${c.id}" data-v="approve"`)}${xsBtn('Request changes', `data-act="cqoDecide" data-id="${c.id}" data-v="changes"`)}${xsBtn('Reject', `data-act="cqoDecide" data-id="${c.id}" data-v="reject"`)}` : ''}${c.inc && c.inc.status === 'Pending' ? xsBtn('Approve incentive', `data-act="cqoDecide" data-id="${c.id}" data-v="inc"`) : ''}</div>` : '';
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
      ${P.kpiCard({ l: 'Final vs target', icon: OBJ[c.obj].icon, v: fmtM(c, R.actual), foot: [`<b>${P.pct(R.ach)}</b> of ${fmtM(c, R.target)} · ${plural(R.T.dur, 'day')}`], href: hrefC(c, 'ses'), t: `${esc(c.start)} – ${esc(c.end)}` })}
      ${P.kpiCard({ l: 'Reached', icon: 'phone', v: P.num(R.contacted), foot: [`<b>${P.pct(R.reach)}</b> of ${P.num(R.targeted)} targeted`], href: hrefC(c, 'outcomes') })}
      ${P.kpiCard({ l: 'Converted', icon: 'users', v: P.num(R.converted), foot: [`<b>${P.pct(R.conv)}</b> of contacted`], href: hrefC(c, 'outcomes') })}
      ${P.kpiCard({ l: 'Not converted', icon: 'target', v: P.num(unconv), foot: [`${P.inr(spend)} order incentive paid`], href: hrefC(c, 'outcomes'), t: 'Remaining opportunity · order incentive = central order slabs on campaign orders' })}
    </div>`;
    const ov = ['top', 'low', 'stores'].includes(q && q.ov) ? q.ov : 'top';
    const seRow = (r, i) => `<tr><td class="num muted">${i + 1}</td><td><a href="${P.L.se(r.id, 'campaigns')}"><b>${esc(r.s.name)}</b></a></td><td>${esc(short(r.s.store))}</td><td class="num">${fmtM(c, r.actual)}</td><td class="num">${fmtM(c, r.tgt)}</td><td class="num"><b class="${r.ach >= 1 ? 'pos' : 'neg'}">${P.pct(r.ach)}</b></td></tr>`;
    const tblH = ov === 'stores'
      ? `<thead><tr><th>#</th><th>Dark store</th><th class="num">SEs</th><th class="num">Achieved</th><th class="num">Target</th><th class="num">% of target</th></tr></thead><tbody>${bySt.map((x, i) => `<tr><td class="num muted">${i + 1}</td><td><b>${esc(short(x.k))}</b></td><td class="num">${x.n}</td><td class="num">${fmtM(c, x.act)}</td><td class="num">${fmtM(c, x.tgt)}</td><td class="num"><b class="${x.a >= 1 ? 'pos' : 'neg'}">${P.pct(x.a)}</b></td></tr>`).join('')}</tbody>`
      : `<thead><tr><th>#</th><th>SE</th><th>Dark store</th><th class="num">Achieved</th><th class="num">Own target</th><th class="num">% of own target</th></tr></thead><tbody>${(ov === 'low' ? bot5 : top5).map(seRow).join('')}</tbody>`;
    const sum = card(12, 'cpx-out', `${head(`Outcome summary · ${esc(c.start)} – ${esc(c.end)}`, `<a class="cc-va" href="#/reports">Reports & MIS</a>`)}
      <div class="cpx-otb">${P.pills([['top', 'Top SEs'], ['low', 'Lowest SEs'], ['stores', 'Dark stores']], ov, (id) => P.href({ ov: id }))}<span class="muted small">${ov === 'stores' ? 'Best to lowest, by achieved ÷ target' : 'Ranked by % of their own target, not absolute GMV'}</span></div>
      <div class="tbl-wrap"><table class="tbl cpx-ot">${tblH}</table></div>
      ${ai(`${R.ach >= 1 ? `Met target at ${B(P.pct(R.ach))}` : `Closed at ${B(P.pct(R.ach))} of target`}; ${B(P.pct(R.reach))} of the audience was reached. ${ex ? `${B(ex)} SEs reached under 70% of the team's reach (execution gap). ` : ''}${B(P.num(unconv))} customers didn't convert${R.contNoConv ? `, ${P.num(R.contNoConv)} of them after a contact` : ''}.`, `<a class="btn xs" href="${followHref(c, R)}">Follow-up campaign</a>`)}
      ${same.length ? `<div class="cpx-foot muted small">Similar campaigns: ${same.map((x) => `<a href="${hrefC(x)}">${esc(x.name)}</a>`).join(', ')} · <a href="#/campaignsold?cobj=${c.obj}">compare like with like</a></div>` : ''}`);
    return `${kpis}<div class="c5-row">${sum}</div>`; // 16 Nov comment: the trend chart lives only in the Progress tab (was repeated here)
  }
  function planTab(c, R) {
    const rows = seResults(R); const tot = P.sum(rows, 'tgt');
    return `<div class="c5-row cpx-duo">${card(6, 'cpx-plan', `${head('Plan', stPill(c.status))}<div class="cpx-kv">${[['Objective', esc(OBJ[c.obj].l)], ['Intended outcome', esc(OBJ[c.obj].outcome)], ['Primary metric', `${esc(OBJ[c.obj].m)} · target ${fmtM(c, R.target)}`], ['Dates', `${esc(c.start)} – ${esc(c.end)} · ${plural(R.T.total, 'working day')}`], ['SEs', `${plural(R.ses.length, 'SE')} · ${esc(geoTxt(c))}`], ['Eligible customers', `${P.num(R.targeted)}${R.excluded.length ? ` · ${P.num(R.excluded.length)} excluded` : ''}`], ['Products', (c.skus || []).length ? c.skus.map((k) => esc((D.skuById[k] || {}).name || k)).join(', ') : 'Not product-specific'], ['What SEs do', esc(c.seDo || OBJ[c.obj].seDo)], ['Beat plans', c.beat === false ? 'Not influenced' : `Influenced · ${esc(c.prio || 'Normal')} priority`]].map(([l, v]) => `<span><span>${l}</span><b>${v}</b></span>`).join('')}</div>`)}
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
  P.drawers.cqoSes = (m) => {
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
  P.drawers.cqoIv = () => {
    const iv = interventions(D.campaigns, seOKf(qf(P.R)));
    return { title: 'Campaigns needing you', sub: `${plural(iv.length, 'item')} · worst first`, body: `<div class="list">${iv.map((x) => { const l = ivLine(x); return `<div class="li"><div class="lm"><div class="lt"><a href="${hrefC(x.c)}"><b>${esc(x.c.name)}</b></a>${stPill(x.c.status)}</div><div class="ls">${l.h}</div></div>${l.a}</div>`; }).join('') || P.empty('Nothing needs you', 'Every live campaign is on pace.', 'check')}</div>` };
  };
  P.drawers.cqoDefs = () => ({ title: 'How campaigns are measured', sub: 'Definitions used on every campaign screen',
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
  P.A.cqoSubmit = (d) => { const c = find(d.id); if (!c) return; const v = validate(c); if (v.err.length) { P.toast(v.err[0], { err: 1 }); P.go('#/campaignsold/new?id=' + c.id + '&step=6'); return; }
    const rt = route(c); if (rt.direct) { c.status = dOf(c.start) <= TODAY ? 'Active' : 'Upcoming'; c.hist.push({ at: now(), by: D.manager.name, what: c.status === 'Active' ? 'Activated' : 'Scheduled', note: 'Within your controls; beat plans pick it up at the next update' }); bump(c); P.log('Scheduled campaign ' + c.name); P.toast(`${esc(c.name)} ${c.status === 'Active' ? 'is live' : 'is scheduled'} · plans update at 06:30`); return; }
    c.status = 'Pending Approval'; c.submitted = fmtD(TODAY); c.approval = { by: NH().name, level: 'National Head', submitted: c.submitted }; c.hist.push({ at: now(), by: D.manager.name, what: 'Submitted for approval', note: rt.steps.map((x) => x[1].split(' · ')[0]).join(' → ') });
    if (c.inc && c.inc.status !== 'Approved') { c.inc.status = 'Pending'; c.hist.push({ at: now(), by: D.manager.name, what: 'SE incentive proposed', note: `Waiting for ${SEP} / VP · not shared with SEs` }); }
    bump(c); P.log('Submitted campaign ' + c.name + ' for approval'); P.toast('Sent to ' + esc(NH().name) + ' for approval', { link: ['View', hrefC(c, 'approval')] }); };
  P.A.cqoWithdraw = (d) => { const c = find(d.id); if (!c) return; c.status = 'Draft'; c.approval = null; c.hist.push({ at: now(), by: D.manager.name, what: 'Withdrawn to draft' }); bump(c); P.toast('Withdrawn · back in drafts'); };
  P.A.cqoDecide = (d) => { const c = find(d.id); if (!c) return; P.S.pop = null;
    if (d.v === 'inc') { c.inc.status = 'Approved'; c.hist.push({ at: now(), by: `${SEP} / VP`, what: 'SE incentive approved', note: 'Now active; SEs can be told' }); bump(c); P.toast('Incentive approved'); return; }
    if (d.v === 'approve') { if (c.inc && c.inc.status === 'Pending') { c.hist.push({ at: now(), by: NH().name + ' · National Head', what: 'Approved', note: `Activation waits for the SE incentive (${SEP} / VP)` }); c.status = 'Upcoming'; bump(c); P.toast('Campaign approved · waiting for the incentive approval'); return; }
      c.status = dOf(c.start) <= TODAY ? 'Active' : 'Upcoming'; c.hist.push({ at: now(), by: NH().name + ' · National Head', what: 'Approved' }, { at: now(), by: 'System', what: c.status === 'Active' ? 'Went live' : 'Scheduled · starts ' + c.start }); }
    if (d.v === 'changes') { c.status = 'Changes requested'; c.ask = 'Please split the target by dark store and confirm the offer dates.'; c.hist.push({ at: now(), by: NH().name + ' · National Head', what: 'Asked for changes', note: c.ask }); }
    if (d.v === 'reject') { c.status = 'Rejected'; c.hist.push({ at: now(), by: NH().name + ' · National Head', what: 'Rejected', note: 'Overlaps an existing campaign for the same SEs' }); }
    bump(c); P.toast('Approver decision recorded: ' + esc(ST[c.status].l)); };
  P.A.cqoReq = (d) => { const c = find(d.id); if (!c) return; P.S.pop = null; c.hist.push({ at: now(), by: D.manager.name, what: d.k === 'pause' ? 'Pause requested' : 'Cancellation requested', note: `Sent to ${NH().name}; the campaign keeps running until approved` }); P.toast(`${d.k === 'pause' ? 'Pause' : 'Cancellation'} request sent to ${esc(NH().name)}`); };
  P.A.cqoDup = (d) => { const c = find(d.id); if (!c) return; const n = Object.assign({}, c, { id: 'CMP-N' + (D.campaigns.length + 1), name: c.name + ' (copy)', status: 'Draft', start: fmtD(new Date(TODAY.getTime() + 2 * DAY)), end: fmtD(new Date(TODAY.getTime() + 16 * DAY)), owner: D.manager.name, created: fmtD(TODAY), hist: [{ at: now(), by: D.manager.name, what: 'Created as draft', note: 'Copied from ' + c.name }], inc: null, v: 1, seT: null }); D.campaigns.push(n); bump(n); P.go(hrefC(n)); };
  P.A.cqoDel = (d) => { const i = D.campaigns.findIndex((c) => c.id === d.id); if (i < 0) return; const c = D.campaigns[i]; if (c.status !== 'Draft') return; D.campaigns.splice(i, 1); P.S.pop = null; P.toast('Draft deleted'); P.go('#/campaignsold'); };

  /* ---------- propose an SE incentive from a campaign (design here; SEP / VP approve) ---------- */
  P.modals.cqoInc = (m) => { const c = find(m.id); if (!c) return { title: 'Not available', body: '' }; const R = calc(c); const f = P.S.cqoIncF && P.S.cqoIncF.id === c.id ? P.S.cqoIncF : (P.S.cqoIncF = { id: c.id, metric: OBJ[c.obj].m, thr: isMoney(c) ? Math.round(R.target / Math.max(1, R.ses.length) / 1000) * 1000 : Math.max(2, Math.round(R.target / Math.max(1, R.ses.length))), amt: 500, why: '' });
    return { title: 'Propose SE incentive · ' + esc(c.name), sub: `You design it; ${SEP} / VP approve it. It stays inactive and unannounced until then.`, wide: true,
      body: `<div class="form">${incFields(f, c, R, 'cqoIncF')}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="cqoIncSave" data-id="${c.id}">${ic('send', 14)}Send for approval</button>` }; };
  function incFields(f, c, R, k) {
    const n = R.ses.length; const budget = (+f.amt || 0) * Math.round(n * 0.45);
    return `<div class="two"><div class="fld"><label for="${k}-m">Metric</label><input class="inp" id="${k}-m" data-ch="${k}" data-k="metric" value="${esc(f.metric)}"></div><div class="fld"><label for="${k}-t">Threshold per SE</label><input class="inp" id="${k}-t" inputmode="numeric" data-ch="${k}" data-k="thr" value="${esc(f.thr)}"><span class="hint">${isMoney(c) ? '₹ of ' : ''}${esc(OBJ[c.obj].m.toLowerCase())} in the campaign dates</span></div></div>
      <div class="two"><div class="fld"><label for="${k}-a">Reward per SE (₹)</label><input class="inp" id="${k}-a" inputmode="numeric" data-ch="${k}" data-k="amt" value="${esc(f.amt)}"></div><div class="fld"><span class="lb">Eligible SEs</span><span class="cpx-ro">${plural(n, 'SE')} in the campaign · ${esc(c.start)} – ${esc(c.end)}</span></div></div>
      <div class="fld"><label for="${k}-w">Rationale</label><textarea class="inp" id="${k}-w" data-ch="${k}" data-k="why" placeholder="Why this incentive, and why this amount">${esc(f.why || '')}</textarea></div>
      <div class="cpx-nt">${ic('wallet', 14)}<span>Estimated budget <b class="num">${P.inr(budget)}</b> if about 45% of SEs reach the threshold (Provisional). Uses the existing incentive rules in Incentives & Payouts; not paid unless approved.</span></div>`;
  }
  P.C.cqoIncF = (v, el) => { if (P.S.cqoIncF) P.S.cqoIncF[el.dataset.k] = v; };
  P.A.cqoIncSave = (d) => { const c = find(d.id); const f = P.S.cqoIncF; if (!c || !f) return; c.inc = { metric: f.metric, thr: +f.thr || 0, amt: +f.amt || 0, slabs: [[+f.thr || 0, +f.amt || 0]], status: 'Pending', why: f.why };
    c.hist.push({ at: now(), by: D.manager.name, what: 'SE incentive proposed', note: `${f.metric} ≥ ${f.thr} → ₹${f.amt} · waiting for ${SEP} / VP` });
    (D.localInc = D.localInc || []).unshift({ id: 'LI-' + (D.localInc.length + 1), name: c.name + ' incentive', dim: 'Campaign', met: f.metric, goal: 'campaign', goalN: +f.thr, goalTxt: f.thr + ' per SE', rewardTxt: '₹' + P.num(+f.amt) + ' each', dur: c.start + ' – ' + c.end, scope: geoTxt(c), ses: geoSes(c).map((s) => s.id), reward: +f.amt, budget: incBudget(c, calc(c)), status: `Awaiting ${SEP} / VP`, at: now(), campaign: c.id });
    P.S.cqoIncF = null; P.S.modal = null; bump(c); P.log('Proposed SE incentive for ' + c.name); P.toast(`Incentive sent to ${SEP} / VP · not shared with SEs until approved`); };

  /* ================= Create / edit wizard (#/campaignsold/new) ================= */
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
    if (P.S.cwo && P.S.cwo.key === key) { if (R.q.step && P.S.cwo.stepQ !== R.q.step) { P.S.cwo.step = +R.q.step; P.S.cwo.stepQ = R.q.step; } return P.S.cwo; }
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
    P.S.cwo = w; return w;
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
  P.I.cwoT = (v, el) => { if (!P.S.cwo) return false; P.S.cwo[el.dataset.k] = v; return false; };
  P.I.cwoQ = (v, el) => { if (!P.S.cwo) return false; P.S.cwo[el.dataset.k] = v; };
  P.C.cwoPm = (v) => { const w = P.S.cwo; if (w) w.pm = v; }; /* 17 Nov comment: primary metric is a dropdown (defaults to the objective's metric) */
  P.C.cwoC = (v, el) => { const w = P.S.cwo; if (!w) return false; const k = el.dataset.k;
    if (k === 'obj' && OBJ[v] && v !== w.obj) { w.obj = v; w.pm = v; w.outcome = OBJ[v].outcome; w.sec = OBJ[v].sec.slice(); w.seDo = SE_DO[v][0]; w.seDoI = 0; w.focus = OBJ[v].focus; w.offer = null; w.target = ''; w.seT = {}; w.ref = { pot: [], inact: '', brand: false, life: [] }; if (OBJ[v].focus !== 'product') w.skus = []; return; }
    if (k === 'mode') { w.team.mode = v; w.seT = {}; return; } if (k === 'crit') { w.team.crit = v; w.seT = {}; return; }
    if (k === 'inact') { w.ref.inact = v; return; } if (k === 'brand') { w.ref.brand = !!el.checked; return; }
    if (k === 'beat') { w.beat = v === 'yes'; return; } if (k === 'incOn') { w.incOn = !!el.checked; if (w.incOn && !w.inc.metric) w.inc.metric = OBJ[w.obj].m; if (w.incOn && !(+w.inc.thr > 0)) { const x = wC(w); w.inc.thr = String(Math.max(1, isMoney(x.c) ? Math.round(x.R.target / Math.max(1, x.R.ses.length) / 1000) * 1000 : Math.round(x.R.target / Math.max(1, x.R.ses.length)))); } return; }
    if (k === 'target') { w.target = String(v).replace(/[^\d.]/g, ''); w.seT = {}; return; }
    if (k === 'start' || k === 'end') { w[k] = v; w.seT = {}; return; }
    if (k === 'offer') { w.offer = v || null; return; }
    w[k] = v; };
  P.C.cwoArr = (v, el) => { const w = P.S.cwo; if (!w) return false; const path = el.dataset.k.split('.'); const o = path.length > 1 ? w[path[0]] : w; const a = o[path[path.length - 1]]; const val = el.value;
    const i = a.indexOf(val); if (el.checked && i < 0) a.push(val); if (!el.checked && i >= 0) a.splice(i, 1); if (path[0] === 'team' || path[0] === 'ref') w.seT = {}; };
  P.C.cwoSeT = (v, el) => { const w = P.S.cwo; if (!w) return false; const { c, R } = wC(w); if (!Object.keys(w.seT).length) R.seRows.forEach((r) => { w.seT[r.s.id] = r.tgt; }); w.seT[el.dataset.id] = Math.max(0, +String(v).replace(/[^\d.]/g, '') || 0); void c; };
  P.C.cwoInc = (v, el) => { if (P.S.cwo) P.S.cwo.inc[el.dataset.k] = v; };
  P.A.cwoStep = (d) => { const w = P.S.cwo; if (!w) return; if (+d.d > 0 && w.step === 1 && !String(w.name).trim()) { P.toast('Add a campaign name', { err: 1 }); return; } w.step = clamp(w.step + +d.d, 1, 6); try { window.scrollTo(0, 0); } catch (e) { /* headless */ } };
  P.A.cwoGo = (d) => { const w = P.S.cwo; if (w) w.step = clamp(+d.s, 1, 6); };
  P.A.cwoRegen = () => { const w = P.S.cwo; if (!w) return; w.seDoI = (w.seDoI + 1) % SE_DO[w.obj].length; w.seDo = SE_DO[w.obj][w.seDoI]; };
  P.A.cwoRec = () => { const w = P.S.cwo; if (!w) return; w.target = ''; w.seT = {}; };
  P.A.cwoSplit = () => { const w = P.S.cwo; if (w) w.seT = {}; };
  P.A.cwoSave = (d) => {
    const w = P.S.cwo; if (!w) return; const { c: t, R } = wC(w);
    if (d.st !== 'draft') { const v = validate(t, w); if (v.err.length) { w.step = 6; P.toast(v.err[0], { err: 1 }); return; } }
    if (!String(w.name).trim()) { P.toast('Add a campaign name first', { err: 1 }); w.step = 1; return; }
    let c = w.forId && find(w.forId); const isNew = !c;
    if (!c) { c = { id: 'CMP-N' + String(D.campaigns.length + 1).padStart(2, '0'), status: 'Draft', owner: D.manager.name, created: fmtD(TODAY), hist: [{ at: now(), by: D.manager.name, what: 'Created as draft', note: w.from ? `Started from ${w.from === 'campaign' && w.src && find(w.src) ? find(w.src).name : w.from}` : '' }] }; D.campaigns.push(c); }
    const before = c.target;
    Object.assign(c, { name: w.name.trim(), objective: w.desc || OBJ[w.obj].outcome, obj: w.obj, outcome: w.outcome, sec: w.sec.slice(), seDo: w.seDo, focus: w.focus, beat: w.beat, prio: w.prio, start: t.start, end: t.end, geo: t.geo, members: w.members, ref: t.ref, skus: t.skus, offer: w.offer, offerTxt: w.offer ? offerById[w.offer].name : 'None (no customer discount)', target: R.target, tgtFixed: true, seT: Object.keys(w.seT).length ? Object.assign({}, w.seT) : null, rate: t.rate,
      inc: w.incOn ? Object.assign({}, c.inc || {}, { metric: w.inc.metric || OBJ[w.obj].m, thr: +w.inc.thr || 0, amt: +w.inc.amt || 0, slabs: [[+w.inc.thr || 0, +w.inc.amt || 0]], why: w.inc.why, status: c.inc && c.inc.status === 'Approved' ? 'Approved' : 'Draft' }) : null });
    if (!isNew) c.hist.push({ at: now(), by: D.manager.name, what: 'Edited', note: before && before !== R.target ? `Target ${fmtM(c, before)} → ${fmtM(c, R.target)}` : 'Audience, dates or details updated' });
    bump(c); P.S.cwo = null; P.log((isNew ? 'Created ' : 'Updated ') + 'campaign draft ' + c.name);
    if (d.st === 'draft') { P.toast('Draft saved · only you can see it', { link: ['Open', hrefC(c)] }); P.go(hrefC(c)); return; }
    P.A.cqoSubmit({ id: c.id }); P.go(hrefC(c, 'approval'));
  };
  // quick-start chooser (global "New campaign" action and the home page): blank, a recommendation, or an existing draft
  P.modals.cqoNew = (m) => {
    const drafts = D.campaigns.filter((c) => ['Draft', 'Changes requested'].includes(c.status));
    const r6 = react6(); const crit = D.ses.filter(CRIT[1][2]).map((s) => s.id);
    const opt = (href, t, s, icn) => `<a class="cpx-qs" href="${href}" data-act="go" data-href="${href}">${ic(icn, 16)}<span><b>${esc(t)}</b><em>${esc(s)}</em></span>${ic('right', 14)}</a>`;
    return { title: 'New campaign', sub: 'Start blank, from a recommendation, or continue a draft.', body: `<div class="cpx-qsl">${opt('#/campaignsold/new', 'Start a blank campaign', 'Six steps: objective, audience, products, targets, offers, review', 'plus')}
      ${opt(`#/campaignsold/new?obj=reactivation&ses=${r6.join(',')}&from=recommendation`, `Reactivation for ${plural(r6.length, 'SE')} behind`, 'Recommended: lowest reactivation vs expected this month', 'sparkle')}
      ${crit.length ? opt(`#/campaignsold/new?obj=partnr_switch&ses=${crit.join(',')}&from=recommendation`, `Partnr push for ${plural(crit.length, 'SE')}`, 'Recommended: on target for GMV, Partnr share under 16%', 'sparkle') : ''}
      ${drafts.map((c) => opt(`#/campaignsold/new?id=${c.id}`, `Continue: ${c.name}`, ST[c.status].l + ' · ' + c.start + ' – ' + c.end, 'edit')).join('')}</div>`, foot: '' };
  };
  function wizard(R0) {
    const w = wInit(R0); const { c, R, rec } = wC(w); const v = validate(c, w); const o = OBJ[w.obj]; const st = w.step;
    const fld = (lab, inner, hint, id) => `<div class="fld">${lab ? (id ? `<label for="${id}">${lab}</label>` : `<span class="lb">${lab}</span>`) : ''}${inner}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
    const radio = (k, val, cur, title, sub, extra) => `<label class="cpw-rc ${String(cur) === String(val) ? 'on' : ''}"><input type="radio" name="cpw-${k}" value="${esc(val)}" data-ch="cwoC" data-k="${k}" ${String(cur) === String(val) ? 'checked' : ''}><span><b>${title}</b>${sub ? `<em>${sub}</em>` : ''}</span>${extra || ''}</label>`;
    const chk = (k, val, on, label, sub) => `<label class="cpw-ck ${on ? 'on' : ''}"><input type="checkbox" value="${esc(val)}" data-ch="cwoArr" data-k="${k}" ${on ? 'checked' : ''}><span>${label}${sub ? `<em>${sub}</em>` : ''}</span></label>`;
    let body = '';
    if (st === 1) {
      // 17 Nov user: one structure for the whole step: titled sections, every choice in the same white option box as Objective
      const blk = (t, sub, inner) => `<section class="cpw-blk"><div class="cpw-bh"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>${inner}</section>`;
      body = blk('Basics', 'Name and a one-line reason, shown on the campaign page', `${fld('Campaign name', `<input class="inp" id="cpw-n" data-in="cwoT" data-k="name" value="${esc(w.name)}" placeholder="e.g. Sonipat first orders">`, '', 'cpw-n')}
          ${fld('Description', `<textarea class="inp" id="cpw-d" data-in="cwoT" data-k="desc" rows="2" placeholder="One line on why this campaign, shown on the campaign page">${esc(w.desc)}</textarea>`, '', 'cpw-d')}`)
        + blk('Objective & metrics', '', `${fld('Objective', `<div class="cpw-grid">${Object.values(OBJ).map((x) => radio('obj', x.k, w.obj, `${ic(x.icon, 15)}${esc(x.l)}`, `Primary metric: ${esc(x.m)}`)).join('')}</div>`)}
          <div class="two">${fld('Intended outcome', `<textarea class="inp cpw-ta" id="cpw-o" data-in="cwoT" data-k="outcome" rows="3">${esc(w.outcome)}</textarea>`, '', 'cpw-o')}${fld('Primary metric', `<select class="inp sel" id="cpw-pm" data-ch="cwoPm">${Object.values(OBJ).map((x) => `<option value="${x.k}" ${(w.pm || w.obj) === x.k ? 'selected' : ''}>${esc(x.m)} · ${esc(x.mL)}</option>`).join('')}</select>`, '', 'cpw-pm')}</div>
          ${fld('Secondary metrics', `<div class="cpw-grid three">${SEC.map(([k, l]) => chk('sec', k, w.sec.includes(k), l)).join('')}</div>`)}`)
        + blk('SE guidance', 'Shown to SEs in the app with the campaign', `${fld('Instruction to SEs', `<textarea class="inp cpw-ai" id="cpw-s" data-in="cwoT" data-k="seDo" rows="2">${esc(w.seDo)}</textarea><div class="cpw-row">${xsBtn('Suggest another', 'data-act="cwoRegen"', 'refresh')}</div>`, '', 'cpw-s')}`)
        + blk('Field settings', 'How the campaign shows up in SEs’ day', `${fld('Focus', `<div class="cpw-grid three">${[['field', 'Field priorities', 'Which customers SEs see first'], ['product', 'Product push', 'Products to pitch, picked in step 3'], ['both', 'Both', 'Customers and products together']].map(([k, l, d]) => radio('focus', k, w.focus, l, d)).join('')}</div>`)}
          ${fld('Influence AI beat plans', `<div class="cpw-grid three">${radio('beat', 'yes', w.beat ? 'yes' : 'no', 'Yes', 'Plan engine prioritises this audience')}${radio('beat', 'no', w.beat ? 'yes' : 'no', 'No', 'SEs see it; plans unchanged')}</div>`)}
          ${fld('Priority', `<div class="cpw-grid three">${radio('prio', 'Normal', w.prio, 'Normal', 'Runs alongside live campaigns')}${radio('prio', 'High', w.prio, 'High', 'Leads competing campaigns')}</div>`, w.prio === 'High' ? 'Across more than one cluster it also needs the VP.' : '')}`);
    }
    if (st === 2) {
      const t = w.team; const allSes = D.ses.slice().sort(P.by('name')); const qq = (w.sq || '').toLowerCase();
      const pick = { cluster: P.scopeClusters().map((x) => chk('team.clusters', x.id, t.clusters.includes(x.id), esc(x.full), plural(D.ses.filter((s) => s.cluster === x.id).length, 'SE'))).join(''),
        city: D.cities.map((x) => chk('team.cities', x.id, t.cities.includes(x.id), esc(x.name), plural(D.ses.filter((s) => s.city === x.id).length, 'SE'))).join(''),
        stores: D.stores.filter((x) => x.seCount).map((x) => chk('team.stores', x.id, t.stores.includes(x.id), esc(x.short), `${esc(D.cityById[x.city].name)} · ${plural(x.seCount, 'SE')}${x.maturity === 'Emerging' ? ' · emerging' : ''}`)).join(''),
        ses: `<label class="tsearch cpw-sr">${P.ic('search')}<input id="cpw-sq" data-in="cwoQ" data-k="sq" value="${esc(w.sq)}" placeholder="Search your SEs"></label><div class="cpw-ses">${allSes.filter((s) => !qq || (s.name + ' ' + s.store).toLowerCase().includes(qq)).map((s) => chk('team.ses', s.id, t.ses.includes(s.id), esc(s.name), `${esc(short(s.store))}${onLeave(s) ? ' · on leave today' : ''}`)).join('')}</div>`,
        cohort: Object.keys(D.cohorts).map((k) => chk('team.cohorts', k, t.cohorts.includes(k), esc(k), plural(D.ses.filter((s) => s.cohort === k).length, 'SE'))).join(''),
        criteria: CRIT.map(([k, l, f]) => radio('crit', k, t.crit, esc(l), plural(D.ses.filter(f).length, 'SE'))).join('') }[t.mode] || '';
      const lives = { react: ['inactive', 'atrisk', 'reactivated'], first: ['firstpending', 'neverordered', 'new'], partnr: ['active', 'atrisk', 'reactivated', 'new'], cross: ['active', 'reactivated', 'new'], repeat: ['active', 'reactivated'] }[w.obj];
      body = `${fld('Which SEs', `<div class="cpw-modes">${[['all', 'Entire team', plural(D.ses.length, 'SE')], ['cluster', 'A cluster', ''], ['city', 'A city', ''], ['stores', 'Dark stores', ''], ['ses', 'Selected SEs', t.ses.length ? `${t.ses.length} chosen` : ''], ['cohort', 'An SE cohort', ''], ['criteria', 'SEs matching criteria', '']].map(([k, l, s]) => radio('mode', k, t.mode, l, s)).join('')}</div>`)}
        ${pick ? `<div class="cpw-pick ${t.mode === 'ses' ? 'ses' : ''}">${pick}</div>` : ''}
        ${fld('Group membership', `<div class="cpw-seg">${radio('members', 'fixed', w.members, 'Fixed at launch', 'SEs in the group on the start date')}${radio('members', 'dynamic', w.members, 'Dynamic', 'SEs joining or leaving the group update daily · Provisional')}</div>`, `Only your ${plural(D.ses.length, 'SE')} can be chosen; SEs outside your scope can't be added. SE transfers stay with Sales ops.`)}
        <div class="cpw-sec"><div class="cpx-lbl">Customer audience</div><div class="cpx-ro">${esc(o.rule)} · assigned to the chosen SEs. Unassigned customers stay with Sales ops.</div>
        ${fld('Lifecycle', `<div class="cpw-chips">${lives.map((l) => chk('ref.life', l, w.ref.life.includes(l), esc(D.lifeLabels[l]))).join('')}</div>`, 'Leave all unticked to include every eligible lifecycle.')}
        ${fld('Customer potential', `<div class="cpw-chips">${['High', 'Medium', 'Low'].map((p) => chk('ref.pot', p, w.ref.pot.includes(p), p)).join('')}</div>`)}
        ${w.obj === 'react' ? fld('No order for at least', `<select class="inp" id="cpw-in" data-ch="cwoC" data-k="inact"><option value="">Any lapsed customer</option>${[30, 60, 90].map((dd) => `<option value="${dd}" ${String(w.ref.inact) === String(dd) ? 'selected' : ''}>${dd} days</option>`).join('')}</select>`, '', 'cpw-in') : ''}
        ${w.obj === 'partnr' ? `<label class="cpw-ck ${w.ref.brand ? 'on' : ''}"><input type="checkbox" data-ch="cwoC" data-k="brand" ${w.ref.brand ? 'checked' : ''}><span>Only shops buying a competing oil brand</span></label>` : ''}</div>`;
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
        <label class="tsearch cpw-sr">${P.ic('search')}<input id="cpw-q" data-in="cwoQ" data-k="q" value="${esc(w.q)}" placeholder="Search products or brands"></label>
        <div class="cpw-skus">${gap.slice(0, 30).map(({ k, rel }) => `<label class="cpw-sku ${w.skus.includes(k.id) ? 'on' : ''}"><input type="checkbox" value="${k.id}" data-ch="cwoArr" data-k="skus" ${w.skus.includes(k.id) ? 'checked' : ''}><span class="cpw-skn"><b>${esc(k.name)}</b><em>${esc(k.brand)} · ₹${P.num(k.price)} · bought by ${P.pct(rel)} of these customers</em></span><span class="cpw-tags">${k.partnr ? '<span class="c5-pill blue">Partnr</span>' : ''}${aiPick.has(k.id) ? `<span class="cpw-sug">${ic('sparkle', 11)}AI pick</span>` : ''}${inOffer.has(k.id) ? '<span class="c5-pill green">In an offer</span>' : ''}</span></label>`).join('')}</div>
        <div class="cpx-foot muted small">${plural(w.skus.length, 'product')} selected. Catalogue, prices and promotions come from the central system; this list doesn't change them. AI picks = Partnr or focus-category products these customers buy least relative to their peers.</div>`;
    }
    if (st === 4) {
      const ceil = ceiling(c, R); const tot = P.sum(R.seRows, 'tgt'); const custom = Object.keys(w.seT).length > 0;
      const visitsDay = R.ses.length ? R.targeted * 0.8 / Math.max(1, R.T.total) / R.ses.length : 0;
      body = `<div class="two">${fld('Start', `<input type="date" class="inp" id="cpw-st" data-ch="cwoC" data-k="start" value="${esc(w.start)}" min="${isoD(new Date(TODAY.getTime() + DAY))}">`, 'From tomorrow: priorities are planned before the execution period, never mid-day.', 'cpw-st')}${fld('End', `<input type="date" class="inp" id="cpw-en" data-ch="cwoC" data-k="end" value="${esc(w.end)}">`, `${plural(R.T.total, 'working day')} (Sundays excluded)`, 'cpw-en')}</div>
        <div class="two">${fld(`Target · ${esc(o.m)}`, `<input class="inp" id="cpw-tg" inputmode="numeric" data-ch="cwoC" data-k="target" value="${esc(w.target === '' ? String(Math.round(rec)) : w.target)}"><div class="cpw-row"><span class="muted small">Recommended <b class="num">${fmtM(c, rec)}</b> from ${P.num(R.targeted)} eligible customers and similar campaigns</span>${w.target !== '' && +w.target !== rec ? xsBtn('Use recommended', 'data-act="cwoRec"') : ''}</div>`, '', 'cpw-tg')}
          ${R.target > ceil ? '<div class="neg small">Target is above the available opportunity.</div>' : ''}</div>
        ${w.sec.length ? fld('Secondary targets (optional)', `<div class="cpw-sect">${w.sec.map((k) => `<label><span>${esc((SEC.find((x) => x[0] === k) || [0, k])[1])}</span><input class="inp" inputmode="numeric" data-in="cwoT" data-k="sec_${k}" value="${esc(w['sec_' + k] || '')}" placeholder="—"></label>`).join('')}</div>`) : ''}
        <div class="cpw-sec"><div class="cpw-row"><div class="cpx-lbl">Target split by SE · ${custom ? 'adjusted' : 'recommended'}</div><span class="sp"></span><span class="muted small">Sum <b class="num ${Math.abs(tot - R.target) > (isMoney(c) ? R.target * 0.01 : 0.5) ? 'neg' : ''}">${fmtM(c, tot)}</b> of ${fmtM(c, R.target)}</span>${custom ? xsBtn('Reset to recommended', 'data-act="cwoSplit"') : ''}</div>
          <div class="tscroll cpx-ts cpw-split"><table class="t cpx-t"><thead><tr><th>SE</th><th class="num" title="Eligible customers assigned to the SE">Eligible</th><th class="num" title="Recent conversion skill">Skill</th><th>Availability</th><th class="num">Recommended</th><th class="num">Target</th></tr></thead><tbody>${R.seRows.slice().sort((a, b) => b.rec - a.rec).map((r) => `<tr><td>${esc(r.s.name)}<div class="cpx-sub">${esc(short(r.s.store))}</div></td><td class="num">${P.num(r.elig)}</td><td class="num">${P.num(r.s.skill, 2)}</td><td>${onLeave(r.s) ? '<span class="c5-pill yellow">On leave today</span>' : '<span class="muted small">All working days</span>'}</td><td class="num">${fmtMk(c, r.rec)}</td><td class="num"><input class="inp cpw-tin" inputmode="numeric" aria-label="Target for ${esc(r.s.name)}" data-ch="cwoSeT" data-id="${r.s.id}" value="${esc(String(Math.round(r.tgt)))}"></td></tr>`).join('')}</tbody></table></div>
          <div class="cpx-foot muted small">Recommended split = eligible customers × recent skill × working days available (leave from Darwinbox). Adjust any SE; the total must still match.</div></div>
        <div class="cpw-sec"><div class="cpx-lbl">Beat Plan effect</div><div class="cpx-ro">${w.beat ? `The engine will prioritise the ${P.num(R.targeted)} eligible customers (${esc(o.rule.toLowerCase())}) for ${plural(R.ses.length, 'SE')}${w.prio === 'High' ? ' at high priority' : ''}, within routing, daily capacity and visit frequency: about <b class="num">${P.num(visitsDay, 1)}</b> campaign visits per SE per working day. It starts in the plans from ${esc(c.start)}. This is not a visit editor: the AI builds and updates the plans.` : 'Beat plans stay as they are; SEs see the campaign in the app only.'}</div></div>`;
    }
    if (st === 5) {
      const offs = OFFERS.filter((x) => x.obj.includes(w.obj) && dOf(x.to) >= TODAY);
      body = `${fld('Customer offer (view only)', `<div class="cpw-grid one">${radio('offer', '', w.offer || '', 'No offer', 'SEs pitch on product and service')}${offs.map((x) => radio('offer', x.id, w.offer || '', esc(x.name), `${esc(x.from)} – ${esc(x.to)} · ${esc(x.geo)} · ${esc(x.elig)}${x.skus.length ? ' · ' + x.skus.length + ' products' : ''}`, dOf(x.to) < dOf(w.end) ? `<span class="c5-pill yellow">Ends before campaign</span>` : '')).join('')}</div>`, 'Offers are created by the pricing team. You can link one; you can’t create or change discounts, coupons, prices or eligibility.')}
        <div class="cpw-sec"><label class="cpw-ck ${w.incOn ? 'on' : ''}"><input type="checkbox" data-ch="cwoC" data-k="incOn" ${w.incOn ? 'checked' : ''}><span>Propose an SE incentive<em>You design it; ${SEP} / VP approve it. It stays inactive and unannounced until approved. The campaign can run without one.</em></span></label>
        ${w.incOn ? `<div class="form">${incFields(w.inc.metric ? w.inc : Object.assign(w.inc, { metric: o.m }), c, R, 'cwoInc')}</div>` : ''}</div>`;
    }
    if (st === 6) {
      const rt = route(c); const reachE = Math.round(R.targeted * 0.75);
      const sec = (n, t, rows) => `<div class="cpw-rv"><div class="cpw-rvh"><b>${t}</b><button type="button" class="cc-va" data-act="cwoGo" data-s="${n}">Edit</button></div><div class="cpx-kv">${rows.map(([l, val]) => `<span><span>${l}</span><b>${val}</b></span>`).join('')}</div></div>`;
      body = `${v.err.length ? `<div class="cpx-nt err">${ic('alert', 14)}<span><b>Fix before submitting:</b> ${v.err.map(esc).join(' · ')}</span></div>` : `<div class="cpx-nt ok">${ic('check', 14)}<span>Ready to ${rt.direct ? 'schedule' : 'submit'}.</span></div>`}
        ${v.warn.length ? `<div class="cpx-nt warn">${ic('info', 14)}<span><b>Check before submitting</b><ul class="cpw-wl">${v.warn.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></span></div>` : ''}
        ${sec(1, 'Objective', [['Name', esc(w.name)], ['Objective', esc(o.l)], ['Expected result', esc(w.outcome)], ['Primary metric', esc(o.m)], ['Secondary', w.sec.map((k) => esc((SEC.find((x) => x[0] === k) || [0, k])[1])).join(', ') || '—'], ['SEs are asked to', esc(w.seDo)]])}
        ${sec(2, 'Audience', [['SEs', `${w.team.mode === 'ses' ? esc(geoTxt(c)) : `${plural(R.ses.length, 'SE')} · ${esc(geoTxt(c))}`} · ${w.members === 'dynamic' ? 'dynamic' : 'fixed at launch'}`], ['Eligible customers', `${P.num(R.targeted)}${R.excluded.length ? ` · ${P.num(R.excluded.length)} excluded` : ''}`], ['Estimated reach', `${P.num(reachE)} customers at the usual 75% reach`]])}
        ${sec(3, 'Products', [['Focus products', w.skus.length ? w.skus.map((k) => esc((D.skuById[k] || {}).name || k)).join(', ') : 'None']])}
        ${sec(4, 'Targets & dates', [['Dates', `${esc(c.start)} – ${esc(c.end)} · ${plural(R.T.total, 'working day')}`], ['Target', `${fmtM(c, R.target)} ${esc(mUnit(c))}`], ['Allocation', Object.keys(w.seT).length ? 'Adjusted by you' : 'Recommended split'], ['Beat plans', w.beat ? `Influenced · ${esc(w.prio)} priority` : 'Not influenced']])}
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
    const rail = `<nav class="cpw-rail" aria-label="Steps">${STEPS.map((l, i) => `<button type="button" class="cpw-st ${i + 1 === st ? 'on' : i + 1 < st ? 'done' : ''}" data-act="cwoGo" data-s="${i + 1}"><span class="cpx-sn">${i + 1 < st ? ic('check', 12) : i + 1}</span>${esc(l)}</button>`).join('')}</nav>`;
    const foot = `<div class="cpw-foot">${st > 1 ? `<button type="button" class="btn" data-act="cwoStep" data-d="-1">${ic('left', 14)}Back</button>` : ''}<span class="sp"></span><button type="button" class="btn" data-act="cwoSave" data-st="draft">Save draft</button>${st < 6 ? `<button type="button" class="btn primary" data-act="cwoStep" data-d="1">Next${ic('right', 14)}</button>` : `<button type="button" class="btn primary" data-act="cwoSave" data-st="submit" ${v.err.length ? `disabled title="${esc(v.err[0])}"` : ''}>${ic('send', 14)}${route(c).direct ? 'Schedule campaign' : 'Submit for approval'}</button>`}</div>`;
    return `<div class="cpw cpw-cols">${rail}<section class="cc5 cpw-main"><div class="cpw-h"><h2>${esc(STEPS[st - 1])}</h2></div><div class="form cpw-form">${body}</div>${foot}</section></div>`; void summary; /* 17 Nov comment: Live summary panel removed */
  }

  /* ================= Routes ================= */
  const titleOf = (R) => (R.arg === 'new' ? (R.q.id && find(R.q.id) ? 'Edit · ' + esc(find(R.q.id).name) : 'New campaign') : R.arg ? esc((find(R.arg) || {}).name || 'Campaign') : 'Campaigns (old)');
  const rc = { title: titleOf, filters: ['none'], render: (R) => (R.arg === 'new' ? wizard(R) : R.arg ? detail(R) : overview(R)), fbarEnd: cpFilters,
    crumbs: (R) => (R.arg ? [['Campaigns (old)', '#/campaignsold'], [R.arg === 'new' ? (R.q.id ? 'Edit' : 'New campaign') : (find(R.arg) || {}).name || R.arg]] : []),
    actions: (R) => (R.arg ? '' : `<a class="btn primary sm" href="#/campaignsold/new">${ic('plus', 14)}New campaign</a>`) };
  Object.defineProperty(rc, 'noFilters', { get: () => !!(P.R && P.R.arg === 'new' && /^campaign/.test(P.R.name)) });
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
  P.route('campaignsold', rc);
  P.route('campaignold', Object.assign({}, rc, { render: detail, crumbs: (R) => [['Campaigns (old)', '#/campaignsold'], [(find(R.arg) || {}).name || R.arg]] }));
  // legacy tab links (?tab=active / upcoming / draft / pending / completed) map onto the status filter
  const LEG = { active: 'live', upcoming: 'Upcoming', draft: 'Draft', pending: 'Pending Approval', completed: 'Completed' };
  P.navOwner.campaignold = 'campaignsold';
  (function () { const g = P.NAV.find(([, items]) => items.some((x) => x[0] === 'campaigns')); if (g && !g[1].some((x) => x[0] === 'campaignsold')) { const i = g[1].findIndex((x) => x[0] === 'campaigns'); g[1].splice(i + 1, 0, ['campaignsold', 'Campaigns (old)', 'megaphone']); } })();
})();
