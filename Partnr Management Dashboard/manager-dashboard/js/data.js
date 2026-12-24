/* Partnr Sales — Manager Dashboard · shared mock data model
   ILLUSTRATIVE DATA ONLY. Deterministic (seeded) so the same SE, mechanic, order,
   visit, nudge and campaign keep the same identity across every module.
   Business rules marked CONFIG are illustrative and await client confirmation. */
(function () {
  'use strict';
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = mulberry32(20261110);
  const rnd = () => R();
  const ri = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chance = (p) => rnd() < p;
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, s = 1) => Math.round(v / s) * s;
  const pad = (n, l = 4) => String(n).padStart(l, '0');
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  const D = (window.PD = {});
  D.seeded = (key) => mulberry32(hash(String(key)));
  D.hash = hash;

  /* ---------- Time ---------- */
  D.now = new Date(2026, 10, 10, 15, 50); // Tue 10 Nov 2026, 15:50 (afternoon snapshot)
  D.nowMin = 15 * 60 + 50; D.nowL = '15:50';
  D.monthDays = 25; // working days in Nov (CONFIG: illustrative)
  D.elapsedDays = 8.68; // working days elapsed incl. today's progress
  D.dayProgress = 0.68; // share of today's expected sales by 15:50 (illustrative curve)
  D.freshness = {
    sales: { label: 'Sales & orders', at: '15:30', ageMin: 20, cadence: 'Every 30 min', ok: true },
    field: { label: 'Field activity & GPS', at: '15:49', ageMin: 1, cadence: 'Live (where supported)', ok: true },
    calls: { label: 'Call recordings & AI', at: '09:58', ageMin: 44, cadence: 'Every 15 min', ok: false, note: 'Recording sync delayed' },
    incentives: { label: 'Incentives', at: '06:00', ageMin: 282, cadence: 'Daily, 6:00', ok: true },
    targets: { label: 'Targets', at: '1 Nov', ageMin: 0, cadence: 'On publish', ok: true },
  };

  /* ---------- Organisation & scope ---------- */
  D.hierarchy = [
    { level: 1, role: 'VP of Sales' },
    { level: 2, role: 'VP' },
    { level: 3, role: 'Manager' },
    { level: 4, role: 'Sales Executive (SE)' },
  ];
  D.manager = { id: 'MGR-014', photo: 'amit.jpg', name: 'Amit Joshi', role: 'Manager', level: 3, phone: '98110 22014', email: 'amit.joshi@partnr.in', reportsTo: { id: 'NH-02', name: 'Meera Kapoor', role: 'VP' }, vp: { name: 'Meera Kapoor', role: 'VP of Sales' } };

  D.clusters = [
    { id: 'NC1', name: 'NC1', full: 'NC1 · North', inScope: true }, /* 19 Nov: the CM runs one cluster (client sheet: NC1 and NC2 are two of the 7 clusters, reported together as North) */
    { id: 'NC2', name: 'NC2', full: 'NC2 · North', inScope: false },
    { id: 'WST', name: 'Maharashtra', inScope: false }, { id: 'STH1', name: 'Bangalore (incl. Kerala)', inScope: false },
    { id: 'STH2', name: 'Chennai', inScope: false }, { id: 'EST', name: 'Hyderabad', inScope: false }, { id: 'CEN', name: 'Ahmedabad', inScope: false }, /* names from the client's sheet */
  ];
  D.cities = [
    { id: 'DEL', name: 'Delhi', cluster: 'NC1', x: 46, y: 40 },
    { id: 'NOI', name: 'Noida', cluster: 'NC1', x: 64, y: 50 },
    { id: 'GZB', name: 'Ghaziabad', cluster: 'NC1', x: 68, y: 30 },
    { id: 'GGN', name: 'Gurgaon', cluster: 'NC1', x: 34, y: 62 },
    { id: 'FBD', name: 'Faridabad', cluster: 'NC1', x: 56, y: 72 },
    { id: 'SNP', name: 'Sonipat', cluster: 'NC1', x: 40, y: 12 },
    { id: 'MNS', name: 'Manesar', cluster: 'NC1', x: 20, y: 80 },
  ];
  D.stores = [
    ['DEL-OKH', 'Okhla', 'DEL', 11], ['DEL-ROH', 'Rohini', 'DEL', 10], ['DEL-DWK', 'Dwarka', 'DEL', 10], ['DEL-MYP', 'Mayapuri', 'DEL', 9], ['DEL-SHD', 'Shahdara', 'DEL', 8],
    ['NOI-63', 'Noida Sector 63', 'NOI', 10], ['NOI-18', 'Noida Sector 18', 'NOI', 9], ['GNO', 'Greater Noida', 'NOI', 7],
    ['GZB-SBD', 'Sahibabad', 'GZB', 12], ['GZB-RJN', 'Raj Nagar', 'GZB', 10],
    ['GGN', 'Gurgaon Sector 14', 'GGN', 12], ['GGN-UV', 'Udyog Vihar', 'GGN', 9], ['GGN-SR', 'Sohna Road', 'GGN', 8], ['GGN-PV', 'Palam Vihar', 'GGN', 7],
    ['FBD-NIT', 'Faridabad NIT', 'FBD', 11], ['FBD-BLB', 'Ballabgarh', 'FBD', 9],
    ['SNP', 'Sonipat', 'SNP', 12], ['MNS', 'Manesar IMT', 'MNS', 11],
  ].map(([id, name, city, n], i) => {
    const c = D.cities.find((x) => x.id === city);
    return { id, name: name + ' (' + id + ')', short: name, city, cluster: c.cluster, seCount: n, dstype: ['Franchisee', 'Partnr 8L plan', 'Other'][i % 5 === 0 ? 2 : i % 2], maturity: i % 3 === 0 ? 'Emerging' : 'Mature', x: c.x + (i % 3 - 1) * 5 + (rnd() - 0.5) * 3, y: c.y + ((i >> 1) % 3 - 1) * 5 + (rnd() - 0.5) * 3 };
  });
  D.storeById = Object.fromEntries(D.stores.map((s) => [s.id, s]));
  D.cityById = Object.fromEntries(D.cities.map((c) => [c.id, c]));
  D.clusterById = Object.fromEntries(D.clusters.map((c) => [c.id, c]));

  const AREAS = {
    GGN: ['Sector 14', 'Palam Vihar', 'Sohna Road', 'Sector 31', 'Sushant Lok', 'Sector 56', 'Old Gurgaon', 'Udyog Vihar', 'DLF Phase 3'],
    DEL: ['Okhla Ph 2', 'Rohini Sec 7', 'Dwarka Sec 10', 'Mayapuri', 'Shahdara', 'Karol Bagh', 'Lajpat Nagar', 'Janakpuri', 'Kirti Nagar', 'Mehrauli'],
    NOI: ['Sector 63', 'Sector 18', 'Sector 62', 'Knowledge Park', 'Alpha 1', 'Sector 50'],
    GZB: ['Sahibabad', 'Raj Nagar', 'Vaishali', 'Indirapuram', 'Kavi Nagar'],
    FBD: ['NIT 1', 'NIT 5', 'Ballabgarh', 'Sector 15', 'Old Faridabad'],
    SNP: ['Model Town', 'Murthal Road', 'Sector 14', 'Gohana Road'],
    MNS: ['IMT Sector 8', 'Manesar Village', 'Kasan', 'Sector 1'],
  };

  /* ---------- Cohorts (CONFIG — example rules from SE prototype) ---------- */
  D.cohorts = {
    Blue: { id: 'Blue', color: '#2f6fe4', gate: 'New / reactivated customers (₹1,200+) ≥ 80% of week target' },
    Yellow: { id: 'Yellow', color: '#e8bf1c', gate: 'New / reactivated customers (₹1,200+) ≥ 80% of week target' },
    Orange: { id: 'Orange', color: '#e8833a', gate: 'Partnr sales ≥ 90% of week target' },
    None: { id: 'None', label: 'No target', color: '#a3acc4', gate: 'No incentive target this week' },
  };

  /* ---------- Products ---------- */
  D.categories = [
    { id: 'lub', name: 'Lubricants', sub: ['Engine oil', 'Gear oil', 'Coolant', 'Grease'] },
    { id: 'brk', name: 'Brake parts', sub: ['Brake shoes', 'Disc pads', 'Brake cables'] },
    { id: 'trn', name: 'Transmission', sub: ['Chain kits', 'Clutch plates', 'Sprockets'] },
    { id: 'ele', name: 'Electricals', sub: ['Batteries', 'Spark plugs', 'Bulbs', 'Horns'] },
    { id: 'flt', name: 'Filters', sub: ['Oil filters', 'Air filters'] },
    { id: 'cab', name: 'Cables & accessories', sub: ['Clutch cables', 'Accelerator cables', 'Accessories'] },
  ];
  const SKU_DEF = [
    ['P-OIL-SN5', 'Partnr Synthetic 20W40 (1 L)', 'lub', 'Engine oil', 'Partnr', 420, 'partnr-oil.webp'],
    ['P-OIL-SL', 'Partnr 20W40 Semi-synthetic (900 ml)', 'lub', 'Engine oil', 'Partnr', 340, 'partnr-oil.webp'],
    ['P-OIL-SCT', 'Partnr Scooter Oil 10W30 (800 ml)', 'lub', 'Engine oil', 'Partnr', 310, 'oil10w30.webp'],
    ['P-LUBE', 'Partnr Chain Lube (150 ml)', 'lub', 'Grease', 'Partnr', 180, null],
    ['P-GEAR', 'Partnr Gear Oil 80W90 (1 L)', 'lub', 'Gear oil', 'Partnr', 290, null],
    ['P-COOL', 'Partnr Coolant (1 L)', 'lub', 'Coolant', 'Partnr', 230, null],
    ['P-OF', 'Partnr Oil Filter — Splendor/Passion', 'flt', 'Oil filters', 'Partnr', 95, 'oilFilter.webp'],
    ['P-AF', 'Partnr Air Filter — Activa', 'flt', 'Air filters', 'Partnr', 160, null],
    ['P-BS', 'Partnr Brake Shoe — Universal', 'brk', 'Brake shoes', 'Partnr', 210, 'brake-shoe.webp'],
    ['CAS-ACT', 'Castrol Activ 20W40 (1 L)', 'lub', 'Engine oil', 'Castrol', 460, null],
    ['CAS-ACT-SC', 'Castrol Activ Scooter (800 ml)', 'lub', 'Engine oil', 'Castrol', 360, null],
    ['MOT-3000', 'Motul 3000 20W40 (1 L)', 'lub', 'Engine oil', 'Motul', 450, null],
    ['SRV-PRO', 'Servo Pride 20W40 (1 L)', 'lub', 'Engine oil', 'Servo', 390, null],
    ['HP-RCR', 'HP Racer 4T (1 L)', 'lub', 'Engine oil', 'HP', 380, null],
    ['HERO-CK', 'Hero Genuine Chain Kit — Splendor', 'trn', 'Chain kits', 'Hero', 1150, 'chain-kit.webp'],
    ['ROL-CK', 'Rolon Chain Kit — Pulsar 150', 'trn', 'Chain kits', 'Rolon', 980, 'chain-kit.webp'],
    ['TVS-CK', 'TVS Chain Kit — Apache', 'trn', 'Chain kits', 'TVS', 1240, null],
    ['ASK-BS', 'ASK Brake Shoe — Activa', 'brk', 'Brake shoes', 'ASK', 240, 'brake-shoe.webp'],
    ['ASK-DP', 'ASK Disc Pads — Pulsar', 'brk', 'Disc pads', 'ASK', 320, 'discPads.webp'],
    ['BMB-DP', 'Brembo Disc Pads — Apache', 'brk', 'Disc pads', 'Brembo', 560, 'discPads.webp'],
    ['CL-SPL', 'Clutch Plate Set — Splendor', 'trn', 'Clutch plates', 'Hero', 640, null],
    ['CH-SPB', 'Champion Spark Plug — Bajaj', 'ele', 'Spark plugs', 'Champion', 110, null],
    ['CH-SPS', 'Champion Spark Plug — Scooter', 'ele', 'Spark plugs', 'Champion', 105, null],
    ['BSH-SP', 'Bosch Spark Plug — Universal', 'ele', 'Spark plugs', 'Bosch', 130, null],
    ['EX-5A', 'Exide Xplore 5Ah Battery', 'ele', 'Batteries', 'Exide', 1450, null],
    ['EX-4A', 'Exide Xplore 4Ah Battery', 'ele', 'Batteries', 'Exide', 1280, null],
    ['EV-BP', 'Amaron Pro Bike Battery', 'ele', 'Batteries', 'Amaron', 1520, null],
    ['BULB', 'Minda Headlamp Bulb 12V', 'ele', 'Bulbs', 'Minda', 85, null],
    ['HORN', 'Minda Horn 12V', 'ele', 'Horns', 'Minda', 230, null],
    ['CAB-ACC', 'Accelerator Cable — Splendor', 'cab', 'Accelerator cables', 'Uno Minda', 140, null],
    ['CAB-CLT', 'Clutch Cable — Pulsar', 'cab', 'Clutch cables', 'Uno Minda', 160, null],
    ['ACC-MIR', 'Rear-view Mirror Set', 'cab', 'Accessories', 'Generic', 190, null],
    ['SPR-PUL', 'Sprocket Set — Pulsar', 'trn', 'Sprockets', 'Rolon', 520, null],
    ['GRS-500', 'Servo Grease (500 g)', 'lub', 'Grease', 'Servo', 150, null],
  ];
  D.skus = SKU_DEF.map(([id, name, cat, sub, brand, price, img]) => {
    const isP = brand === 'Partnr';
    const base = price * (isP ? 260 : 190) * (0.6 + rnd() * 1.1);
    const gmv = round(base * (cat === 'lub' ? 1.6 : 1), 100);
    const growth = round((gauss() * 0.14 + (isP ? 0.06 : 0.01)) * 100, 0.1);
    const prev = round(gmv / (1 + growth / 100), 100);
    return { id, name, cat, sub, brand, price, img, partnr: isP, gmv, prevGmv: prev, growth, orders: Math.round(gmv / (price * ri(3, 7))), customers: 0, stockOk: chance(0.9) };
  });
  D.skus.forEach((s) => { s.customers = Math.round(s.orders * (0.55 + rnd() * 0.25)); s.attention = s.growth < -8 || (!s.stockOk) || (s.partnr && s.growth < 2); });
  D.skuById = Object.fromEntries(D.skus.map((s) => [s.id, s]));
  D.brands = [...new Set(D.skus.map((s) => s.brand))];

  /* ---------- People ---------- */
  const FN = ['Karan', 'Rahul', 'Vikas', 'Sandeep', 'Amit', 'Rohit', 'Deepak', 'Manoj', 'Sunil', 'Ankit', 'Gaurav', 'Nitin', 'Ajay', 'Pankaj', 'Vivek', 'Ravi', 'Saurabh', 'Arjun', 'Harsh', 'Mohit', 'Neha', 'Pooja', 'Priya', 'Sonia', 'Kavita', 'Anjali', 'Ritu', 'Shalini', 'Imran', 'Faisal', 'Salman', 'Arif', 'Gurpreet', 'Harpreet', 'Manpreet', 'Jaspreet', 'Yogesh', 'Naveen', 'Tarun', 'Lokesh', 'Rakesh', 'Dinesh', 'Mukesh', 'Sachin', 'Abhishek', 'Varun', 'Kunal', 'Tushar', 'Aakash', 'Himanshu', 'Prateek', 'Shubham', 'Aditya', 'Nikhil', 'Rajat', 'Sumit', 'Jitender', 'Bhupender', 'Sanjay', 'Aarti'];
  const LN = ['Verma', 'Sharma', 'Yadav', 'Singh', 'Gupta', 'Chauhan', 'Rawat', 'Tomar', 'Malik', 'Dahiya', 'Saini', 'Rana', 'Bhatia', 'Arora', 'Khan', 'Qureshi', 'Mehta', 'Kumar', 'Jain', 'Tyagi', 'Bansal', 'Goel', 'Kaushik', 'Negi', 'Bisht', 'Rathi', 'Sehrawat', 'Grewal', 'Sethi', 'Kapoor'];
  const used = new Set();
  const personName = () => { let n; do { n = pick(FN) + ' ' + pick(LN); } while (used.has(n)); used.add(n); return n; };
  const phone = () => '9' + ri(1000, 9999) + ' ' + ri(10000, 99999);

  /* ---------- Sales Executives ---------- */
  const ATT = [['in', 146], ['late', 9], ['nci', 6], ['absent', 2], ['leave', 6], ['off', 4]];
  const attPool = []; ATT.forEach(([k, n]) => { for (let i = 0; i < n; i++) attPool.push(k); });
  // shuffle
  for (let i = attPool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [attPool[i], attPool[j]] = [attPool[j], attPool[i]]; }
  D.ses = [];
  let seN = 201;
  D.stores.forEach((st) => {
    for (let k = 0; k < st.seCount; k++) {
      const isKaran = st.id === 'GGN' && k === 0;
      const id = isKaran ? 'SE-0217' : 'SE-' + pad(seN === 217 ? ++seN : seN);
      if (!isKaran) seN++;
      const name = isKaran ? (used.add('Karan Verma'), 'Karan Verma') : personName();
      const skill = clamp(0.97 + gauss() * 0.16, 0.55, 1.4);
      const cohort = isKaran ? 'Yellow' : (skill > 1.1 ? pick(['Blue', 'Blue', 'Yellow']) : skill < 0.85 ? pick(['Orange', 'Orange', 'Yellow']) : pick(['Yellow', 'Blue', 'Orange', 'Yellow']));
      const tenure = isKaran ? 20 : chance(0.04) ? 1 : ri(2, 48);
      const tenureDays = isKaran ? 610 : Math.max(5, tenure * 30 - ri(0, 25));
      D.ses.push({
        id, name, phone: isKaran ? '98250 41732' : phone(), store: st.id, city: st.city, cluster: st.cluster, cohort: !isKaran && chance(0.05) ? 'None' : cohort, tenure, tenureDays,
        joined: new Date(2026, 10 - tenure, ri(1, 27)).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        lang: pick(['Hindi', 'Hindi', 'Hindi', 'Hindi, Punjabi', 'Hindi, English']), skill,
        photo: (chance(0.12) || isKaran ? ri(1, 8) : 0, null) /* illustrated portrait via P.av — stock photos didn’t match the names; same random draws so the data doesn’t shift */, manager: D.manager.id, isKaran,
      });
    }
  });
  D.seById = Object.fromEntries(D.ses.map((s) => [s.id, s]));

  // attendance + activity
  D.ses.forEach((s, i) => {
    let st = s.isKaran ? 'in' : attPool[i % attPool.length];
    const att = { status: st };
    if (st === 'in') { const m = pick([0, 0, 10, 20, 30, 30, 40, 50, 60, 60, 75, 90, 90, 100, 110, 120, 130]) + ri(0, 9); const t = Math.min(10 * 60 + 30, 9 * 60 + 30 + Math.round(m * 0.45)); /* 24 Nov user: client check-in window 9:30 to 10:30 */ att.time = pad(Math.floor(t / 60), 2) + ':' + pad(t % 60, 2); }
    if (st === 'late') { const t = 11 * 60 + pick([5, 20, 35, 50, 60, 75, 90]) + ri(0, 9); att.time = pad(Math.floor(t / 60), 2) + ':' + pad(t % 60, 2); }
    if (st === 'leave') att.leave = pick(['Full day leave', 'Full day leave', 'First half leave']);
    s.att = att;
    let act = { status: 'offline', since: 0, gpsAgo: null };
    if (st === 'in' || st === 'late') {
      const a = pick(['visit', 'visit', 'visit', 'visit', 'travel', 'travel', 'travel', 'call', 'call', 'idle', 'store', 'store']);
      act = { status: a, since: ri(3, a === 'idle' ? 140 : 45), gpsAgo: chance(0.88) ? ri(0, 6) : ri(18, 75) };
      if (s.isKaran) act = { status: 'visit', since: 12, gpsAgo: 1 };
    }
    s.act = act;
    const stc = D.storeById[s.store];
    s.pos = { x: clamp(stc.x + gauss() * 3.2, 4, 96), y: clamp(stc.y + gauss() * 3.2, 4, 96) };
  });
  // two SEs who started early have already finished their day and checked out
  D.ses.filter((s) => s.att.status === 'in' && !s.isKaran && s.id !== 'SE-0230' && s.att.time < '09:00').slice(3, 5).forEach((s, i) => { s.att.out = ['14:35', '15:20'][i]; s.act = { status: 'done', since: i ? 30 : 75, gpsAgo: 0 }; });

  /* ---------- Performance by period ---------- */
  // Monthly targets (CONFIG: allocation weights not confirmed; values are illustrative)
  const PERIODS = ['today', 'yday', 'lwd', 'week', 'lweek', 'mtd', 'pmtd', 'lm'];
  D.periodDays = { today: D.dayProgress, yday: 1, lwd: D.dayProgress, week: 1 + D.dayProgress, lweek: 1 + D.dayProgress, mtd: D.elapsedDays, pmtd: D.elapsedDays, lm: 25 };
  D.ses.forEach((s) => {
    const tgt = round(clamp(4.6e5 + gauss() * 0.6e5, 3.4e5, 6.2e5), 5000);
    s.target = { gmv: tgt, partnr: round(tgt * 0.18, 1000), orders: Math.round(tgt / 2300), /* 18 Nov: Partnr target = actual Partnr share (~17%) + growth, per the client's 'last month + 10–15%' rule; orders target from the actual avg order (~₹2,370) */ newc: ri(10, 16), react: ri(8, 14), visits: 25 * 11 };
    s.p = {};
    const absentToday = !(s.att.status === 'in' || s.att.status === 'late');
    PERIODS.forEach((pk) => {
      const days = D.periodDays[pk];
      const drift = pk === 'pmtd' || pk === 'lweek' || pk === 'lm' || pk === 'lwd' ? 0.94 + rnd() * 0.08 : 1;
      let f = s.skill * drift * (0.88 + rnd() * 0.24);
      if (f > 0.95) f = 0.95 + (f - 0.95) * 0.25; // 18 Nov user: few over-achievers, and only slightly (top ~110%), as in real field teams
      if (pk === 'today' && absentToday) f = 0;
      if (pk === 'today' && s.att.status === 'late') f *= 0.6;
      if (pk === 'today' && s.act.status === 'idle' && s.act.since > 90) f *= 0.35;
      const dTgt = s.target.gmv / D.monthDays;
      const gmv = round(dTgt * days * f, 10);
      const pShare = clamp(0.17 * (s.cohort === 'Orange' ? 1.06 : 1) * (0.86 + rnd() * 0.3), 0.06, 0.32); // mixed data (18 Nov user): Partnr share close to the 18% target, only weak SEs far behind
      const orders = Math.max(0, Math.round(gmv / (2100 + rnd() * 700)));
      const vPlan = Math.round(11 * days);
      const vDone = pk === 'today' ? (absentToday ? 0 : Math.round(vPlan * clamp(0.6 + gauss() * 0.2, 0.1, 1.2))) : Math.round(vPlan * clamp(0.82 + gauss() * 0.1 * (1 / s.skill), 0.45, 1.05));
      s.p[pk] = {
        gmv, tgt: round(dTgt * days, 10), partnr: round(gmv * pShare, 10), ptgt: round(s.target.partnr / D.monthDays * days, 10),
        orders, qorders: Math.round(orders * (0.55 + rnd() * 0.2)), buyers: Math.round(orders * (0.78 + rnd() * 0.12)),
        newc: Math.round(s.target.newc / D.monthDays * days * f * (0.85 + rnd() * 0.35)), react: Math.round(s.target.react / D.monthDays * days * f * (0.45 + rnd() * 0.65)), /* 1 Dec user: show some targets behind (reactivation runs ~78% of pace) */
        firstTime: Math.round(s.target.newc / D.monthDays * days * f * 0.5 * rnd()),
        visitsP: vPlan, visitsC: Math.min(vDone, Math.round(vPlan * 1.1)), calls: Math.round((absentToday && pk === 'today' ? 0 : 7) * days * (0.6 + rnd() * 0.8)),
      };
      const q = s.p[pk]; q.conv = q.visitsC ? clamp(q.orders / (q.visitsC + q.calls * 0.4), 0, 1) : 0;
    });
    const m = s.p.mtd;
    s.pace = m.tgt ? m.gmv / m.tgt : 0;
    s.ach = m.gmv / s.target.gmv;
    // performance band (CONFIG thresholds — illustrative)
    s.band = s.pace >= 1 ? 'green' : s.pace >= 0.7 ? 'yellow' : 'red'; // provisional — P.recompute() applies config + New rule
    s.lowActivity = (s.act.status === 'idle' && s.act.since > 90) || s.p.week.visitsC < s.p.week.visitsP * 0.6;
    s.quality = { pitchPartnr: clamp(0.55 + gauss() * 0.18 * s.skill, 0.1, 0.98), askOrder: clamp(0.7 + gauss() * 0.15, 0.2, 1), offerMention: clamp(0.6 + gauss() * 0.2, 0.1, 1), avgVisitMin: round(clamp(14 + gauss() * 5, 3, 32), 0.5), shortVisits: Math.max(0, Math.round(gauss() * 2 + (s.skill < 0.85 ? 3 : 0.5))), connectRate: clamp(0.68 + gauss() * 0.12, 0.3, 0.95) };
    s.coaching = s.quality.pitchPartnr < 0.34 || s.quality.shortVisits >= 5 || s.quality.askOrder < 0.45 || (s.band === 'red' && s.tenure < 6);
    // incentives (provisional — not settled)
    const gatePct = s.cohort === 'Orange' ? s.p.mtd.partnr / Math.max(1, s.p.mtd.ptgt) : (s.p.mtd.newc + s.p.mtd.react) / Math.max(1, (s.target.newc + s.target.react) / D.monthDays * D.elapsedDays);
    s.gatePct = clamp(gatePct, 0, 1.6);
    s.gate = s.cohort === 'None' ? 'na' : s.gatePct >= (s.cohort === 'Orange' ? 0.9 : 0.8) ? 'open' : s.gatePct >= 0.55 ? 'atrisk' : 'locked';
    s.provisional = s.gate === 'locked' || s.gate === 'na' ? 0 : round(s.p.week.qorders * 38 + (s.gate === 'open' ? 600 : 0) + s.p.week.newc * 150, 10);
    s.lastPayout = round(clamp(2200 + gauss() * 900 * s.skill, 0, 6400), 10);
  });

  /* ---------- Mechanics ---------- */
  const SHOP_A = ['Nilkanth', 'Jalaram', 'Shiv Shakti', 'Rathod', 'Mahalaxmi', 'Mahadev', 'Ma Durga', 'Krishna', 'Khodiyar', 'Balaji', 'Hanuman', 'Sai', 'Ganesh', 'Shree Ram', 'Royal', 'New Delhi', 'Sharma', 'Guru Kripa', 'Jai Mata Di', 'Bharat', 'Sunrise', 'Star', 'Raja', 'Friends', 'Lucky', 'Patel', 'Yadav', 'Om Sai', 'Shiva', 'Vishwakarma', 'Prince', 'National', 'Singh', 'Ambika', 'Annapurna', 'Laxmi', 'Kalka', 'Bajrang', 'Diamond', 'Classic'];
  const SHOP_B = ['Auto Garage', 'Auto', 'Bike Point', 'Motors', 'Service Station', 'Auto Care', 'Auto Service', 'Two Wheeler Works', 'Bike Care', 'Auto Works', 'Motor Garage', 'Bike Clinic'];
  const LIFE_W = [['active', 46], ['atrisk', 14], ['inactive', 15], ['new', 6], ['firstpending', 9], ['reactivated', 5], ['neverordered', 5]];
  const lifePick = () => { let t = ri(1, 100); for (const [k, w] of LIFE_W) { t -= w; if (t <= 0) return k; } return 'active'; };
  D.mechanics = [];
  let mN = 10001;
  const mkMech = (se, store, openPool) => {
    const life = openPool ? pick(['inactive', 'inactive', 'atrisk', 'neverordered', 'active']) : lifePick();
    const potential = chance(0.22) ? 'High' : chance(0.5) ? 'Medium' : 'Low';
    const potVal = potential === 'High' ? ri(28, 60) * 1000 : potential === 'Medium' ? ri(12, 27) * 1000 : ri(4, 11) * 1000;
    const lastOrderDays = { active: ri(0, 14), atrisk: ri(18, 44), inactive: ri(61, 180), new: ri(0, 10), firstpending: null, reactivated: ri(0, 12), neverordered: null }[life];
    const orders90 = { active: ri(4, 18), atrisk: ri(1, 5), inactive: 0, new: ri(1, 2), firstpending: 0, reactivated: ri(1, 3), neverordered: 0 }[life];
    const aov = 1400 + rnd() * 2600;
    const st = D.storeById[store];
    const m = {
      id: 'M-' + mN++, name: pick(SHOP_A) + ' ' + pick(SHOP_B), owner: pick(FN) + ' ' + pick(LN), phone: phone(),
      store, city: st.city, cluster: st.cluster, area: pick(AREAS[st.city]), se: se ? se.id : null, life, potential, potVal,
      lastOrderDays, orders90, gmv90: round(orders90 * aov, 10), gmvLife: round((orders90 + (life === 'inactive' ? ri(4, 30) : ri(0, 40))) * aov, 100),
      aov: round(aov, 10), lastVisitDays: chance(0.12) ? null : ri(0, 40), partnrShare: clamp(rnd() * 0.45 * (life === 'active' ? 1.2 : 0.7), 0, 0.8),
      otherOilBrand: pick(['Castrol Activ', 'Motul 3000', 'Servo Pride', 'HP Racer', null]),
      vehicles: pick(['Mostly bikes', 'Bikes & scooters', 'Mostly scooters', 'Commuter bikes']), pos: { x: clamp(st.x + gauss() * 3, 3, 97), y: clamp(st.y + gauss() * 3, 3, 97) },
      kyc: life === 'firstpending' ? 'Verified' : life === 'neverordered' ? pick(['KYC pending', 'Registered']) : 'Verified', complaints: 0, openPool: !!openPool,
    };
    // opportunity type (terms from SE app)
    m.opp = life === 'firstpending' || life === 'neverordered' ? 'first_order' : life === 'inactive' || life === 'atrisk' ? 'reactivation' : m.otherOilBrand && m.partnrShare < 0.15 && chance(0.6) ? 'partnr_switch' : chance(0.4) ? 'add_line' : chance(0.6) ? 'repeat' : null;
    m.oppValue = m.opp ? round(m.potVal * (m.opp === 'reactivation' ? 0.6 : 0.35), 100) : 0;
    m.winback = (life === 'inactive' || life === 'atrisk') && m.gmvLife > 30000;
    m.followUp = chance(0.22) ? { due: pick(['Today', 'Tomorrow', 'In 3 days', 'Overdue 2 d']), note: pick(['Wants to try a sample first', 'Call back after stock check', 'Interested in Partnr 20W40 offer', 'Asked about delivery time', 'Price comparison with Castrol']) } : null;
    m.ownership = [];
    if (chance(0.12) && se) m.ownership.push({ from: pick(FN) + ' ' + pick(LN), to: se.name, date: ri(2, 28) + ' Oct', reason: pick(['SE left the company', 'Territory rebalance', 'Long leave', 'Reactivation focus']) });
    D.mechanics.push(m);
    return m;
  };
  D.ses.forEach((se) => { const n = se.isKaran ? 62 : chance(0.08) ? ri(30, 39) : ri(42, 95); se.mechs = []; for (let i = 0; i < n; i++) se.mechs.push(mkMech(se, se.store).id); });
  D.stores.forEach((st) => { for (let i = 0; i < ri(5, 11); i++) mkMech(null, st.id, true); });
  D.mechanics.forEach((m, i) => { if (i % 211 === 7) m.unmapped = true; }); // customers missing from the DS mapping sheet
  D.mechById = Object.fromEntries(D.mechanics.map((m) => [m.id, m]));
  D.lifeLabels = { active: 'Active', atrisk: 'At risk', inactive: 'Inactive', new: 'New', firstpending: 'First order pending', reactivated: 'Reactivated', neverordered: 'Never ordered' };
  D.oppLabels = { first_order: 'First order', reactivation: 'Win back', repeat: 'Repeat purchase', partnr_switch: 'Partnr Switch', add_line: 'Add product line', retention: 'Retention', service_recovery: 'Service recovery', acquisition: 'New customer' };

  /* ---------- Orders ---------- */
  D.orders = [];
  let oN = 584201;
  const statusPick = (daysAgo) => daysAgo === 0 ? pick(['Placed', 'Placed', 'Out for delivery', 'Delivered', 'Cancelled', 'Not delivered']) : chance(0.06) ? 'Cancelled' : chance(0.025) ? 'Returned' : daysAgo <= 2 && chance(0.03) ? 'Returning' : daysAgo <= 2 && chance(0.02) ? 'Not delivered' : 'Delivered';
  D.cancelReasons = ['Price changed', 'Ordered elsewhere', 'Delivery delay', 'Wrong item added', 'Out of stock', 'Duplicate order'];
  D.mechanics.forEach((m) => {
    if (!m.orders90) return;
    const nRecent = Math.min(m.orders90, ri(1, 4));
    for (let k = 0; k < nRecent; k++) {
      const daysAgo = k === 0 && m.lastOrderDays != null ? m.lastOrderDays : (m.lastOrderDays || 0) + ri(2, 26);
      if (daysAgo > 45) continue;
      const lines = [];
      const nl = ri(1, 4);
      for (let j = 0; j < nl; j++) { const sku = pick(D.skus); lines.push({ sku: sku.id, qty: ri(1, sku.price > 900 ? 2 : 12), price: sku.price }); }
      const amount = lines.reduce((a, l) => a + l.qty * l.price, 0);
      const partnr = lines.filter((l) => D.skuById[l.sku].partnr).reduce((a, l) => a + l.qty * l.price, 0);
      const status = statusPick(daysAgo);
      const se = m.se ? D.seById[m.se] : null;
      const o = {
        id: 'ORD-' + oN++, mech: m.id, se: m.se, store: m.store, city: m.city, cluster: m.cluster, daysAgo, time: pad(ri(9, 19), 2) + ':' + pad(ri(0, 59), 2),
        amount, partnr, lines, status, source: chance(0.62) ? 'Assisted' : 'Self-order',
      };
      o.qualifying = amount >= 1500 && !['Cancelled', 'Returned', 'Returning', 'Not delivered'].includes(status);
      if (status === 'Cancelled') o.cancelReason = pick(D.cancelReasons);
      if (m.unmapped) o.unmapped = true;
      o.qualNote = status === 'Cancelled' ? 'Cancelled — not counted' : status === 'Returned' ? 'Returned — removed at week close' : amount < 1500 ? 'Below ₹1,500 — not a qualifying order' : 'Qualifying order';
      o.bonus = !o.qualifying ? 0 : amount >= 5000 ? 100 : amount >= 3000 ? 50 : 20; // CONFIG example tiers
      if (se && se.att.status !== 'in' && se.att.status !== 'late' && daysAgo === 0) o.source = 'Self-order';
      D.orders.push(o);
    }
  });
  // KAM: orders above ₹50K (threshold is a setting; recomputed in core). Kept apart from retail GMV.
  const kamPool = D.mechanics.filter((m) => m.se && m.life === 'active' && m.potential !== 'Low');
  for (let k = 0; k < 42; k++) {
    const m = pick(kamPool); const daysAgo = k < 3 ? 0 : k < 6 ? 1 : ri(2, 40);
    const big = pick(['P-OIL-SN5', 'EX-5A', 'HERO-CK', 'CAS-ACT', 'EV-BP']); const sku = D.skuById[big];
    const qty = Math.round(ri(50000, 300000) / sku.price); const lines = [{ sku: big, qty, price: sku.price }, { sku: 'P-OF', qty: ri(40, 200), price: 95 }];
    const amount = lines.reduce((a, l) => a + l.qty * l.price, 0);
    const o = { id: 'ORD-' + oN++, mech: m.id, se: m.se, store: m.store, city: m.city, cluster: m.cluster, daysAgo, time: pad(ri(10, 17), 2) + ':' + pad(ri(0, 59), 2), amount, partnr: lines.filter((l) => D.skuById[l.sku].partnr).reduce((a, l) => a + l.qty * l.price, 0), lines, status: daysAgo === 0 ? 'Placed' : 'Delivered', source: 'Assisted', kam: true, parent: k % 4 === 0, children: k % 4 === 0 ? ri(2, 5) : 0, qualifying: false, qualNote: 'KAM order — excluded from retail', bonus: 0 };
    D.orders.push(o);
  }
  // Partnr range in Transmission, Electricals and Cables (added without touching the random sequence, so all other numbers stay put):
  // every 3rd line of a matching sub-category switches to the Partnr equivalent at its price.
  [['P-CK', 'Partnr Chain Kit — Splendor', 'trn', 'Chain kits', 1040, 'chain-kit.webp', 'HERO-CK|ROL-CK|TVS-CK'],
   ['P-SP', 'Partnr Spark Plug — Universal', 'ele', 'Spark plugs', 99, null, 'CH-SPB|CH-SPS|BSH-SP'],
   ['P-CAB', 'Partnr Clutch Cable — Splendor', 'cab', 'Clutch cables', 135, null, 'CAB-ACC|CAB-CLT']].forEach(([id, name, cat, sub, price, img, from], i) => {
    const src = from.split('|'); const ref = D.skuById[src[0]];
    const sku = { id, name, cat, sub, brand: 'Partnr', price, img, partnr: true, gmv: Math.round(ref.gmv * 0.45 / 100) * 100, prevGmv: Math.round(ref.gmv * 0.4 / 100) * 100, growth: 12.5 - i * 3, orders: Math.round(ref.orders * 0.45), customers: Math.round(ref.customers * 0.45), stockOk: true, attention: false };
    D.skus.push(sku); D.skuById[id] = sku; let n = 0;
    D.orders.forEach((o) => { if (o.kam) return; let ch = false; o.lines.forEach((l) => { if (src.includes(l.sku) && n++ % 3 === 0) { l.sku = id; l.price = price; ch = true; } });
      if (ch) { o.amount = o.lines.reduce((a, l) => a + l.qty * l.price, 0); o.partnr = o.lines.filter((l) => D.skuById[l.sku].partnr).reduce((a, l) => a + l.qty * l.price, 0); } });
  });
  D.orders.sort((a, b) => a.daysAgo - b.daysAgo || b.time.localeCompare(a.time));
  D.orderById = Object.fromEntries(D.orders.map((o) => [o.id, o]));

  /* ---------- Beat plans (today) ---------- */
  D.visitTypes = { first_order: 'First order', reactivation: 'Win back', repeat: 'Repeat purchase', partnr_switch: 'Partnr Switch', add_line: 'Add product line', intro: 'Intro visit', service_recovery: 'Service recovery', new_mechanic: 'New mechanic' };
  D.beats = {};
  const planStatusPool = [];
  D.ses.forEach((s) => {
    const off = s.att.status === 'leave' || s.att.status === 'off';
    let status = off ? 'unplanned' : chance(0.78) ? 'published' : chance(0.45) ? 'pending' : chance(0.5) ? 'changes' : 'generated';
    if (s.isKaran) status = 'published';
    const ack = status === 'published' ? (s.att.status === 'nci' || s.att.status === 'absent' ? false : chance(0.92)) : false;
    const mechs = s.mechs.map((id) => D.mechById[id]);
    const ranked = mechs.slice().sort((a, b) => (b.oppValue + (b.followUp ? 8000 : 0)) - (a.oppValue + (a.followUp ? 8000 : 0)));
    const n = off ? 0 : ri(10, 13);
    const visits = [];
    let t = 9 * 60 + 30;
    const working = s.att.status === 'in' || s.att.status === 'late';
    for (let i = 0; i < n && i < ranked.length; i++) {
      const m = ranked[i];
      const type = m.opp || (m.ownership.length ? 'intro' : 'repeat');
      const prio = i < 3 && m.oppValue > 9000 ? 'High' : i < 7 ? 'Medium' : 'Low';
      let vs = 'planned';
      if (working) {
        if (t + 25 < D.nowMin - (s.att.status === 'late' ? 60 : 0)) vs = chance(0.84) ? 'done' : chance(0.6) ? 'missed' : 'skipped';
        else if (t < D.nowMin && s.act.status === 'visit') vs = 'inprogress';
      } else if (t < D.nowMin) vs = 'missed';
      const why = {
        first_order: 'KYC verified, no first order yet',
        reactivation: m.lastOrderDays ? 'No order in ' + m.lastOrderDays + ' days; ordered ' + Math.max(2, Math.round(m.gmvLife / m.aov / 6)) + '×/month before' : 'Inactive mechanic',
        repeat: 'Usually orders weekly; due today',
        partnr_switch: 'Buys ' + (m.otherOilBrand || 'other brand') + ' oil; Partnr share ' + Math.round(m.partnrShare * 100) + '%',
        add_line: 'Never bought brake parts; high fit for his bikes',
        intro: 'Transferred from another SE',
      }[type] || 'Routine coverage';
      visits.push({
        id: 'BV-' + s.id.slice(3) + '-' + (i + 1), mech: m.id, type, prio, time: pad(Math.floor(t / 60), 2) + ':' + pad(t % 60, 2), tMin: t,
        objective: { first_order: 'Place first order', reactivation: 'Win back with offer', repeat: 'Take weekly order', partnr_switch: 'Pitch Partnr 20W40 switch', add_line: 'Introduce brake parts', intro: 'Introduce yourself' }[type] || 'Coverage visit',
        products: type === 'partnr_switch' ? ['P-OIL-SN5', 'P-OF'] : type === 'add_line' ? ['P-BS', 'ASK-DP'] : type === 'reactivation' ? ['P-OIL-SL', 'HERO-CK'] : ['P-OIL-SN5', 'CH-SPB', 'P-OF'].slice(0, ri(2, 3)),
        expected: m.oppValue || round(m.aov, 100), status: vs, why, source: chance(0.86) ? 'AI' : 'Manager', rec: 'accepted',
      });
      t += ri(30, 48);
    }
    D.beats[s.id] = { se: s.id, date: '10 Nov', status, ack, version: status === 'changes' ? 2 : 1, visits, history: [{ v: 1, at: '06:10', by: 'System', note: 'Generated from priorities' }].concat(status === 'published' ? [{ v: 1, at: '07:' + pad(ri(0, 50), 2), by: D.manager.name, note: 'Published' }] : []) };
    // an SE who checked out early finished the whole beat first: every visit done, check-out shortly after the last one
    if (s.att.out) { const o = +s.att.out.slice(0, 2) * 60 + +s.att.out.slice(3); for (let k = visits.length - 1; k >= 0; k--) if (visits[k].tMin > o - 30) visits.splice(k, 1); visits.forEach((v) => { v.status = 'done'; }); }
  });

  /* ---------- One area per beat ----------
     An SE works a compact territory (2–3 neighbouring areas around their dark store), and each day’s beat stays inside ONE area,
     so stops are a short walk/ride apart. Book customers are concentrated into the SE’s territory, then today’s visits are re-picked
     from the beat area in the same priority order. Seeded separately so the rest of the sample data does not shift. */
  (function oneAreaBeats() {
    const VT = { first_order: 'Place first order', reactivation: 'Win back with offer', repeat: 'Take weekly order', partnr_switch: 'Pitch Partnr 20W40 switch', add_line: 'Introduce brake parts', intro: 'Introduce yourself' };
    const whyOf = (m, type) => ({ first_order: 'KYC verified, no first order yet', reactivation: m.lastOrderDays ? 'No order in ' + m.lastOrderDays + ' days; ordered ' + Math.max(2, Math.round(m.gmvLife / m.aov / 6)) + '×/month before' : 'Inactive mechanic', repeat: 'Usually orders weekly; due today', partnr_switch: 'Buys ' + (m.otherOilBrand || 'other brand') + ' oil; Partnr share ' + Math.round(m.partnrShare * 100) + '%', add_line: 'Never bought brake parts; high fit for his bikes', intro: 'Transferred from another SE' }[type] || 'Routine coverage');
    D.ses.forEach((s) => {
      const r = D.seeded('terr:' + s.id); const book = s.mechs.map((id) => D.mechById[id]).filter(Boolean); const pool = AREAS[s.city] || []; if (!book.length || pool.length < 2) return;
      // territory: the SE’s 3 strongest areas; ~80% of the book sits inside it (50 / 30 / 20)
      const cnt = {}; book.forEach((m) => { cnt[m.area] = (cnt[m.area] || 0) + 1; });
      const terr = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b)).slice(0, Math.min(3, pool.length));
      book.forEach((m) => { if (terr.includes(m.area) || r() < 0.2) return; const x = r(); m.area = terr[x < 0.5 ? 0 : x < 0.8 ? 1 : terr.length - 1]; });
      s.terr = terr;
      const b = D.beats[s.id]; if (!b || !b.visits.length) return;
      // today’s beat area: the territory area with the most customers due for a visit
      const score = (a) => book.filter((m) => m.area === a).reduce((t, m) => t + m.oppValue + (m.followUp ? 8000 : 0), 0);
      const area = terr.slice().sort((a, c) => score(c) - score(a))[0]; b.area = area;
      const ranked = book.filter((m) => m.area === area).sort((a, c) => (c.oppValue + (c.followUp ? 8000 : 0)) - (a.oppValue + (a.followUp ? 8000 : 0)));
      if (b.visits.length > ranked.length) b.visits.length = ranked.length;
      b.visits.forEach((v, i) => { const m = ranked[i]; const type = m.opp || (m.ownership.length ? 'intro' : 'repeat');
        Object.assign(v, { mech: m.id, type, objective: VT[type] || 'Coverage visit', why: whyOf(m, type), expected: m.oppValue || Math.round(m.aov / 100) * 100,
          prio: i < 3 && m.oppValue > 9000 ? 'High' : i < 7 ? 'Medium' : 'Low' }); });
      // the beat starts after check-in: a late SE’s first stop is ~20 min after they check in, and the day ends by 18:30
      if (s.att.time && (s.att.status === 'late' || s.att.status === 'in')) {
        const ci = +s.att.time.slice(0, 2) * 60 + +s.att.time.slice(3); const off = Math.max(0, ci + 20 - b.visits[0].tMin);
        if (off) { const r2 = D.seeded('shift:' + s.id); let t = b.visits[0].tMin + off;
          b.visits.forEach((v) => { v.tMin = t; v.time = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); t += 32 + Math.floor(r2() * 14); });
          b.visits = b.visits.filter((v) => v.tMin <= 18 * 60 + 30);
          b.visits.forEach((v) => { if (v.tMin + 25 < D.nowMin) { if (v.status === 'planned' || v.status === 'inprogress') v.status = 'done'; } else if (v.tMin < D.nowMin) v.status = s.act.status === 'visit' ? 'inprogress' : 'planned'; else v.status = 'planned'; }); }
      }
    });
  })();

  /* ---------- Interactions (calls & visits) ---------- */
  D.interactions = [];
  const ordByMech = {}; D.orders.forEach((o) => (ordByMech[o.mech] = ordByMech[o.mech] || []).push(o));
  let iN = 77001;
  const OUT_V = ['Order placed', 'Order placed', 'Interested', 'Follow-up', 'Not interested', 'Shop closed'];
  const OUT_C = ['Order placed', 'Interested', 'Follow-up', 'No answer', 'No answer', 'Not interested'];
  const FLAGS = ['No Partnr product pitched', 'Offer not mentioned', 'Order not asked', 'Short visit (< 5 min)', 'Price objection unhandled', 'GPS outside shop radius'];
  const mkInt = (s, type, day, time, m, outcome, beatVisit) => {
    const iid = (type === 'visit' ? 'VIS-' : 'CAL-') + iN++;
    const dur = type === 'visit' ? (chance(0.08) ? ri(2, 4) : ri(8, 32)) : ri(1, 9);
    const flags = [];
    if (chance(0.5 - s.quality.pitchPartnr * 0.4)) flags.push(FLAGS[0]);
    if (chance(0.3 - s.quality.offerMention * 0.25)) flags.push(FLAGS[1]);
    if (outcome !== 'Order placed' && chance(0.35 - s.quality.askOrder * 0.3)) flags.push(FLAGS[2]);
    if (type === 'visit' && dur < 5) flags.push(FLAGS[3]);
    if (type === 'visit' && chance(0.04)) flags.push(FLAGS[5]);
    const o = { id: iid, type, se: s.id, mech: m.id, store: s.store, city: s.city, cluster: s.cluster, day, time, dur, outcome, rec: type === 'call' ? outcome !== 'No answer' : chance(0.7), flags, review: flags.length >= 2 ? 'Pending' : flags.length ? (chance(0.5) ? 'Pending' : 'Reviewed') : 'Not needed', gps: type === 'visit' ? { acc: flags.includes(FLAGS[5]) ? ri(60, 140) : ri(5, 30), inRadius: !flags.includes(FLAGS[5]) } : null, beat: beatVisit || null, order: null, conf: round(0.7 + rnd() * 0.28, 0.01) };
    if (outcome === 'Order placed') { const ord = (ordByMech[m.id] || []).find((x) => x.daysAgo === day); if (ord) o.order = ord.id; }
    D.interactions.push(o);
    return o;
  };
  D.ses.forEach((s) => {
    const b = D.beats[s.id];
    b.visits.forEach((v) => { if (v.status === 'done' || v.status === 'inprogress') { const m = D.mechById[v.mech]; const it = mkInt(s, 'visit', 0, v.time, m, v.status === 'inprogress' ? 'In progress' : pick(OUT_V.slice(0, 5)), v.id); v.interaction = it.id; } });
    if (s.att.status === 'in' || s.att.status === 'late') for (let k = 0; k < ri(2, 6); k++) { const h = ri(9, 15), mm = ri(0, 59); mkInt(s, 'call', 0, pad(h, 2) + ':' + pad(h === 15 ? Math.min(mm, 45) : mm, 2), D.mechById[pick(s.mechs)], pick(OUT_C)); }
    for (let d = 1; d <= 2; d++) {
      for (let k = 0; k < ri(7, 11); k++) mkInt(s, 'visit', d, pad(ri(9, 18), 2) + ':' + pad(ri(0, 59), 2), D.mechById[pick(s.mechs)], pick(OUT_V));
      for (let k = 0; k < ri(4, 8); k++) mkInt(s, 'call', d, pad(ri(9, 18), 2) + ':' + pad(ri(0, 59), 2), D.mechById[pick(s.mechs)], pick(OUT_C));
    }
  });
  D.intById = Object.fromEntries(D.interactions.map((x) => [x.id, x]));

  /* ---------- Complaints ---------- */
  const CTYPES = ['Late delivery', 'Wrong item', 'Damaged item', 'Price changed', 'Out of stock', 'Missing item', 'Return not picked'];
  D.complaints = [];
  for (let i = 0; i < 26; i++) {
    const o = pick(D.orders.filter((x) => x.daysAgo < 12));
    const m = D.mechById[o.mech];
    m.complaints++;
    const ageH = ri(2, 140);
    const sev = ageH > 72 || o.amount > 6000 ? 'High' : ageH > 24 ? 'Medium' : 'Low';
    D.complaints.push({ id: 'CMP-' + (3101 + i), type: pick(CTYPES), order: o.id, mech: m.id, se: m.se, store: m.store, city: m.city, cluster: m.cluster, sev, ageH, owner: pick(['Central', 'Central', D.manager.name, m.se ? D.seById[m.se].name : 'Unassigned']), status: ageH > 100 ? 'Resolved' : pick(['Open', 'Open', 'In progress', 'Awaiting mechanic']), followUp: pick(['SE to visit today', 'Replacement dispatched', 'Refund initiated', 'Call scheduled', '—']), history: [{ at: ageH + 'h ago', by: 'Mechanic', note: 'Raised via Partnr app' }] });
  }

  /* ---------- Campaigns ---------- */
  D.campaigns = [
    { id: 'CMP-PS20', name: 'Partnr 20W40 Switch Drive', objective: 'Switch engine-oil buyers to Partnr Synthetic 20W40', status: 'Active', start: '1 Nov', end: '30 Nov', scope: ['NC1'], skus: ['P-OIL-SN5', 'P-OIL-SL'], kpi: 'Partnr GMV', target: 1800000, achieved: 712000, offer: 'Partnr Switch: 5% off on 2 packs', owner: 'Central', funnel: [1240, 812, 506, 238], ses: 140, budgetBy: 'VP' },
    { id: 'CMP-BRK', name: 'Brake Parts Booster', objective: 'Grow brake parts value per mechanic', status: 'Active', start: '3 Nov', end: '23 Nov', scope: ['NC1'], skus: ['P-BS', 'ASK-BS', 'ASK-DP'], kpi: 'Category GMV', target: 650000, achieved: 241000, offer: '₹150 off on ₹1,500+', owner: 'Central', funnel: [620, 402, 251, 118], ses: 62, budgetBy: 'VP' },
    { id: 'CMP-WB11', name: 'Win-back November', objective: 'Reactivate high-value inactive mechanics', status: 'Active', start: '1 Nov', end: '30 Nov', scope: ['NC1'], skus: [], kpi: 'Reactivations', target: 260, achieved: 74, offer: 'Win-back offer: 7% off, up to ₹300, on ₹1,500+', owner: 'Central', funnel: [690, 455, 238, 74], ses: 174, budgetBy: 'VP' },
    { id: 'CMP-CK', name: 'Chain Kit Season', objective: 'Pre-winter chain kit replacement push', status: 'Upcoming', start: '16 Nov', end: '6 Dec', scope: ['NC1'], skus: ['HERO-CK', 'ROL-CK', 'TVS-CK'], kpi: 'Units', target: 2400, achieved: 0, offer: 'Free chain lube with 2 kits', owner: 'Central', funnel: [0, 0, 0, 0], ses: 0, budgetBy: 'VP' },
    { id: 'CMP-SNP1', name: 'Sonipat First Orders', objective: 'Convert KYC-verified mechanics to first order', status: 'Draft', start: '17 Nov', end: '30 Nov', scope: ['NC1'], skus: [], kpi: 'First-time customers', target: 60, achieved: 0, offer: 'First order: ₹100 off on ₹1,200+ (proposed)', owner: D.manager.name, funnel: [0, 0, 0, 0], ses: 12, budgetBy: 'VP' },
    { id: 'CMP-SPK', name: 'Spark Plug Cross-sell', objective: 'Add spark plugs to every engine-oil order', status: 'Pending Approval', start: '20 Nov', end: '20 Dec', scope: ['NC1'], skus: ['CH-SPB', 'CH-SPS', 'BSH-SP'], kpi: 'Attach rate', target: 0.25, achieved: 0, offer: 'None (no discount)', owner: D.manager.name, funnel: [0, 0, 0, 0], ses: 0, budgetBy: 'VP', approval: { by: 'Meera Kapoor', level: 'VP', submitted: '8 Nov' } },
    { id: 'CMP-DIW', name: 'Diwali Lubes Push', objective: 'Festive lubricant stocking', status: 'Completed', start: '10 Oct', end: '31 Oct', scope: ['NC1'], skus: ['P-OIL-SN5', 'CAS-ACT', 'P-GEAR'], kpi: 'Category GMV', target: 2200000, achieved: 2386000, offer: 'Festive combo', owner: 'Central', funnel: [1580, 1210, 802, 611], ses: 168, budgetBy: 'VP' },
  ];
  D.campaigns.forEach((c) => { c.audience = c.funnel[0]; });

  /* ---------- Alerts (derived from data) ---------- */
  D.alerts = [];
  let aN = 9001;
  const addA = (o) => { const a = Object.assign({ id: 'AL-' + aN++, status: 'New', owner: D.manager.name, history: [{ at: o.ageMin + ' min ago', by: 'System', note: 'Flagged' }] }, o); D.alerts.push(a); return a; };
  D.ses.forEach((s) => {
    const b = D.beats[s.id];
    if (s.att.status === 'nci') addA({ type: 'nci', title: 'Not checked in', sev: 'critical', cat: 'Attendance', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: ri(40, 160), evidence: 'No check-in by 8:00 reporting time · ' + b.visits.length + ' visits planned', impact: b.visits.filter((v) => v.prio === 'High').length + ' priority visits at risk', next: 'Call SE, then replan visits', act: 'replan' });
    if (s.att.status === 'late') addA({ type: 'late', title: 'Late check-in', sev: 'warning', cat: 'Attendance', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: ri(20, 120), evidence: 'Checked in at ' + s.att.time, impact: 'Morning visits shifted', next: 'Review plan', act: 'review' });
    const missedHigh = b.visits.filter((v) => v.status === 'missed' && v.prio !== 'Low').length;
    /* 23 Nov: missed priority visits can't happen (each visit must be completed before the next check-in) */ if (false && missedHigh >= 2) addA({ type: 'missed', title: missedHigh + ' priority visits missed', sev: 'critical', cat: 'Beat execution', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: ri(10, 90), evidence: missedHigh + ' of ' + b.visits.length + ' planned visits missed before ' + D.nowL, impact: '₹' + Math.round(b.visits.filter((v) => v.status === 'missed').reduce((a, v) => a + v.expected, 0) / 1000) + 'k opportunity', next: 'Reassign or reschedule', act: 'replan' });
    if (s.act.status === 'idle' && s.act.since > 90) addA({ type: s.pace >= 1.12 ? 'hpinactive' : 'novisit', title: s.pace >= 1.12 ? 'High performer inactive' : 'No visit for ' + Math.floor(s.act.since / 60) + 'h+', sev: s.pace >= 1.12 ? 'critical' : 'warning', cat: 'Field activity', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: s.act.since - 90, evidence: 'Idle ' + s.act.since + ' min · last GPS ' + (s.act.gpsAgo ?? '—') + ' min ago', impact: 'Day target pace drops', next: 'Call SE', act: 'call' });
    if (s.band === 'red' && s.tenureDays >= 60 && s.mechs.length >= 40 && rnd() < 0.55) addA({ type: 'behind', title: 'Behind target 3 of last 4 weeks', sev: 'warning', cat: 'Performance', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: ri(200, 900), evidence: 'MTD pace ' + Math.round(s.pace * 100) + '% · rule: below 80% in 3 of 4 weeks (illustrative)', impact: 'Gap ₹' + Math.round((s.p.mtd.tgt - s.p.mtd.gmv) / 1000) + 'k to date', next: 'Review SE & coach', act: 'coach' });
    if (s.quality.shortVisits >= 4) addA({ type: 'short', title: s.quality.shortVisits + ' short visits this week', sev: 'info', cat: 'Sales quality', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: ri(60, 600), evidence: 'Visits under 5 min (illustrative threshold)', impact: 'Low conversion risk', next: 'Review calls & coach', act: 'coach' });
    if (b.status === 'published' && !b.ack && (s.att.status === 'in' || s.att.status === 'late')) addA({ type: 'noack', title: 'Beat plan not acknowledged', sev: 'warning', cat: 'Beat execution', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: ri(60, 200), evidence: 'Published 07:30 · not opened', impact: 'Plan adherence risk', next: 'Send nudge', act: 'nudge' });
    /* 23 Nov: GPS is always captured while the app is open, so no stale-GPS alert */ if (false && (s.att.status === 'in' || s.att.status === 'late') && s.act.gpsAgo > 30) addA({ type: 'gps', title: 'GPS update stale', sev: 'info', cat: 'Data', se: s.id, store: s.store, city: s.city, cluster: s.cluster, ageMin: s.act.gpsAgo - 30, evidence: 'Last GPS ' + s.act.gpsAgo + ' min ago · GPS alone is not proof of activity', impact: 'Location unknown', next: 'Message SE', act: 'message' });
  });
  D.mechanics.filter((m) => m.potential === 'High' && m.life === 'atrisk' && m.se).slice(0, 22).forEach((m) => addA({ type: 'hvrisk', title: 'High-value mechanic at risk', sev: 'warning', cat: 'Customers', se: m.se, mech: m.id, store: m.store, city: m.city, cluster: m.cluster, ageMin: ri(100, 1400), evidence: 'No order in ' + m.lastOrderDays + ' days · lifetime ₹' + Math.round(m.gmvLife / 1000) + 'k', impact: '₹' + Math.round(m.potVal / 1000) + 'k monthly potential', next: 'Add to beat plan', act: 'beat' }));
  D.complaints.filter((c) => c.status !== 'Resolved' && c.ageH > 48).forEach((c) => addA({ type: 'complaint', title: 'Unresolved complaint · ' + c.type, sev: 'critical', cat: 'Service', se: c.se, mech: c.mech, order: c.order, complaint: c.id, store: c.store, city: c.city, cluster: c.cluster, ageMin: c.ageH * 60, evidence: 'Open ' + c.ageH + ' h · owner ' + c.owner, impact: 'Mechanic may stop ordering', next: 'Assign follow-up', act: 'task' }));
  D.orders.filter((o) => o.status === 'Cancelled' && o.amount > 4000 && o.daysAgo <= 1).slice(0, 6).forEach((o) => addA({ type: 'cancel', title: 'Large order cancelled', sev: 'warning', cat: 'Orders', se: o.se, mech: o.mech, order: o.id, store: o.store, city: o.city, cluster: o.cluster, ageMin: o.daysAgo * 600 + ri(20, 300), evidence: o.id + ' · ₹' + o.amount.toLocaleString('en-IN'), impact: 'Removed from qualifying orders', next: 'Ask SE to visit', act: 'beat' }));
  D.storeAgg = null; // computed in core

  /* ---------- Nudges ---------- */
  D.nudgeRules = [
    { id: 'NR-01', name: 'No check-in by reporting time', trigger: 'No check-in 15 min after 8:00', type: 'System', recipients: 'SE; Manager if 60 min', pri: 'High', window: '08:15–11:00', freq: 'Max 1 per SE per day', status: 'Active', escalate: 'Manager after 60 min; VP if 3 days in a row', ver: 3, sent7: 41, acted: 0.71, history: [{ v: 1, d: '12 Sep', by: 'Central', note: 'Created' }, { v: 2, d: '3 Oct', by: 'Central', note: 'Window 08:15–10:30' }, { v: 3, d: '28 Oct', by: D.manager.name, note: 'Window extended to 11:00' }] },
    { id: 'NR-02', name: 'Behind day pace at 1 pm', trigger: 'Sales < 40% of day target at 13:00', type: 'System', recipients: 'SE', pri: 'Medium', window: '13:00', freq: 'Max 1 per SE per day', status: 'Active', escalate: 'None', ver: 2, sent7: 214, acted: 0.48, history: [{ v: 1, d: '12 Sep', by: 'Central', note: 'Created' }, { v: 2, d: '20 Oct', by: 'Central', note: 'Threshold 40%' }] },
    { id: 'NR-03', name: 'No visit for 2 hours', trigger: 'No visit check-in for 120 min during work hours', type: 'System', recipients: 'SE', pri: 'Medium', window: '10:00–18:00', freq: 'Max 2 per SE per day', status: 'Active', escalate: 'Manager on 2nd trigger', ver: 1, sent7: 96, acted: 0.62, history: [{ v: 1, d: '12 Sep', by: 'Central', note: 'Created' }] },
    { id: 'NR-04', name: 'Win-back opportunity', trigger: 'High-value mechanic inactive (threshold awaiting confirmation)', type: 'AI', recipients: 'Assigned SE', pri: 'Medium', window: '09:00–12:00', freq: 'Max 3 per SE per week', status: 'Active', escalate: 'None', ver: 2, sent7: 132, acted: 0.39, history: [{ v: 1, d: '1 Oct', by: 'Central', note: 'Created' }, { v: 2, d: '1 Nov', by: 'Central', note: 'Linked to Win-back November' }] },
    { id: 'NR-05', name: 'Beat plan not acknowledged', trigger: 'Plan published, not opened in 60 min', type: 'System', recipients: 'SE', pri: 'High', window: '07:30–10:00', freq: 'Max 1 per SE per day', status: 'Active', escalate: 'Manager after 2nd trigger', ver: 1, sent7: 38, acted: 0.84, history: [{ v: 1, d: '12 Sep', by: 'Central', note: 'Created' }] },
    { id: 'NR-06', name: 'Gate at risk (Friday)', trigger: 'Cohort gate < 60% on Friday 10:00', type: 'System', recipients: 'SE', pri: 'High', window: 'Fri 10:00', freq: 'Weekly', status: 'Active', escalate: 'None', ver: 1, sent7: 22, acted: 0.55, history: [{ v: 1, d: '18 Oct', by: 'Central', note: 'Created' }] },
    { id: 'NR-07', name: 'Partnr Switch shops nearby', trigger: 'Within 1 km of a Partnr Switch shop', type: 'AI', recipients: 'SE', pri: 'Low', window: '10:00–17:00', freq: 'Max 2 per SE per day', status: 'Paused', escalate: 'None', ver: 2, sent7: 0, acted: 0.31, pausedNote: 'Paused by Manager — too frequent', history: [{ v: 1, d: '5 Oct', by: 'Central', note: 'Created' }, { v: 2, d: '30 Oct', by: D.manager.name, note: 'Paused' }] },
    { id: 'NR-08', name: 'Unresolved complaint > 48 h', trigger: 'Complaint open 48 h', type: 'System', recipients: 'SE; Manager', pri: 'High', window: 'Any', freq: 'Once per complaint', status: 'Active', escalate: 'VP after 96 h (proposed)', ver: 1, sent7: 9, acted: 0.67, history: [{ v: 1, d: '12 Sep', by: 'Central', note: 'Created' }] },
  ];
  D.nudges = [];
  const NTEXT = [
    ['Will you finish all {n} visits today?', 'Manual'], ['Start with Krishna Motors — order due today', 'AI'], ['You are 12% behind day pace. 3 Partnr Switch shops are near you.', 'System'],
    ['Please acknowledge today’s beat plan', 'System'], ['Win-back offer live: 7% off, up to ₹300 on ₹1,500+', 'Broadcast'], ['Call me when free — about Sohna Road shops', 'Manual'],
    ['Your gate is at 54%. 2 new customers unlock it.', 'System'], ['Push Brake Parts Booster: ₹150 off on ₹1,500+', 'Broadcast'],
  ];
  const NSTAT = ['Completed', 'Acknowledged', 'Read', 'Delivered', 'Sent', 'Completed', 'Acknowledged', 'Read'];
  for (let i = 0; i < 64; i++) {
    const s = pick(D.ses); const [txt, src] = pick(NTEXT);
    const st = pick(NSTAT);
    D.nudges.push({ id: 'NU-' + (5401 + i), text: txt.replace('{n}', ri(9, 13)), source: src, se: src === 'Broadcast' ? null : s.id, audience: src === 'Broadcast' ? pick(['Faridabad SEs', 'Gurgaon SEs', 'Yellow cohort · NC1', 'All SEs']) : s.name, count: src === 'Broadcast' ? ri(20, 174) : 1, sentAgo: ri(5, 4300), pri: pick(['High', 'Medium', 'Low']), status: st, outcome: st === 'Completed' ? pick(['Visit done', 'Order placed · ₹' + ri(15, 60) * 100, 'Plan acknowledged', 'Checked in']) : null, rule: src === 'System' ? pick(D.nudgeRules).id : null, by: src === 'Manual' || src === 'Broadcast' ? D.manager.name : src === 'AI' ? 'AI recommendation' : 'System rule' });
  }
  D.nudges.sort((a, b) => a.sentAgo - b.sentAgo);

  /* ---------- Tasks ---------- */
  D.tasks = [];
  const TT = ['Visit Mahadev Bike Point with win-back offer', 'Share call recording feedback', 'Collect KYC documents', 'Resolve wrong-item complaint', 'Re-pitch Partnr 20W40 to 5 shops', 'Confirm Saturday beat plan', 'Follow up on brake parts sample'];
  for (let i = 0; i < 28; i++) { const s = pick(D.ses); D.tasks.push({ id: 'TK-' + (2201 + i), title: pick(TT), se: s.id, due: pick(['Today', 'Today', 'Tomorrow', '12 Nov', 'Overdue']), status: pick(['Open', 'Open', 'Acknowledged', 'In progress', 'Done']), from: D.manager.name, created: ri(1, 6) + ' d ago', outcome: null }); }

  /* ---------- Approvals ---------- */
  D.approvals = [
    { id: 'AP-701', kind: 'Short visit reason', se: pick(D.ses).id, detail: '3-min visit at Royal Auto Works — “Owner not at shop, left catalogue”', at: '35 min ago', decision: 'Manager', status: 'Pending' },
    { id: 'AP-702', kind: 'Location fix review', se: 'SE-0217', detail: 'Visit at Nilkanth Auto marked ineligible · GPS ±82 m · SE sent location fix', at: '1 h ago', decision: 'Manager', status: 'Pending' },
    { id: 'AP-703', kind: 'Out-of-sequence visit', se: pick(D.ses).id, detail: 'Visited Balaji Motors before 2 priority shops · reason: mechanic called', at: '1 h ago', decision: 'Manager', status: 'Pending' },
    { id: 'AP-704', kind: 'Mechanic reassignment', se: pick(D.ses).id, detail: '6 mechanics from Udyog Vihar → Sohna Road (cross-store)', at: '3 h ago', decision: 'VP', status: 'Pending', note: 'Cross-store moves need VP approval (assumed)' },
    { id: 'AP-705', kind: 'Visit added by SE', se: pick(D.ses).id, detail: 'New shop “Om Sai Bike Care” added to today’s beat', at: '2 h ago', decision: 'Manager', status: 'Pending' },
    { id: 'AP-706', kind: 'Order cancellation request', se: pick(D.ses).id, detail: 'ORD-' + (584201 + ri(10, 400)) + ' · mechanic asked to cancel ₹4,820', at: '20 min ago', decision: 'Unconfirmed', status: 'Pending', note: 'Owner of this decision not confirmed by client' },
  ];

  /* ---------- Incentives (CONFIG — illustrative, pending scheme documents) ---------- */
  D.programs = [
    { id: 'INC-OPD', name: 'Order incentive', objective: 'Reward larger qualifying orders', eligible: 'All SEs', kpi: 'Qualifying orders', thresholds: '₹20 / ₹50 / ₹100 per order above ₹1,500 / ₹3,000 / ₹5,000', gate: 'Cohort gate must be open', payout: 'Weekly', period: 'Weekly', status: 'Active', version: 'v2.1' },
    { id: 'INC-PBM', name: 'Partnr brand GMV milestones', objective: 'Grow Partnr brand share', eligible: 'All SEs', kpi: 'Partnr GMV', thresholds: '100% and 120% of target', gate: 'Cohort gate must be open', payout: 'Weekly', period: 'Weekly', status: 'Active', version: 'v1.3' },
    { id: 'INC-TSM', name: 'Total sales milestones', objective: 'Hit overall sales targets', eligible: 'All SEs', kpi: 'Retail GMV', thresholds: '80%, 100% and 120% of target', gate: 'Cohort gate must be open', payout: 'Weekly', period: 'Weekly', status: 'Active', version: 'v1.3' },
    { id: 'INC-NCB', name: 'New customer bonus', objective: 'Acquire first-time customers', eligible: 'All SEs', kpi: 'First-time customers', thresholds: '₹150 per first-time customer (₹1,200+)', gate: 'Cohort gate must be open', payout: 'Weekly', period: 'Weekly', status: 'Active', version: 'v1.0' },
    { id: 'INC-FWD', name: 'Fair-workday gate', objective: 'Ensure a full working day before incentives count', eligible: 'All SEs', kpi: 'Workday rules', thresholds: 'Policy values awaited from client', gate: '—', payout: '—', period: 'Daily', status: 'Draft', version: 'v0.1', unconfirmed: true },
  ];
  D.weeks = [
    { id: 'W44', label: '27 Oct – 2 Nov', status: 'Paid', total: 0, ses: 0 },
    { id: 'W45', label: '3 – 9 Nov', status: 'Confirmed · paying 14 Nov', total: 0, ses: 0 },
    { id: 'W46', label: '10 – 16 Nov', status: 'Provisional', total: 0, ses: 0 },
  ];
  D.weeks[0].total = round(D.ses.reduce((a, s) => a + s.lastPayout * 0.96, 0), 10); D.weeks[0].ses = D.ses.filter((s) => s.lastPayout > 0).length;
  D.weeks[1].total = round(D.ses.reduce((a, s) => a + s.lastPayout, 0), 10); D.weeks[1].ses = D.weeks[0].ses - 3;
  D.weeks[2].total = round(D.ses.reduce((a, s) => a + s.provisional, 0), 10); D.weeks[2].ses = D.ses.filter((s) => s.provisional > 0).length;
  const DTYPES = [['Order not counted', 'ORD'], ['Visit marked ineligible', 'VIS'], ['GPS accuracy affected visit', 'VIS'], ['Gate not unlocked', 'GATE'], ['Earnings differ from expected', 'PAY']];
  D.discrepancies = [];
  for (let i = 0; i < 12; i++) {
    const s = pick(D.ses); const [type, kind] = pick(DTYPES);
    const ord = D.orders.find((o) => o.se === s.id && (o.status === 'Cancelled' || o.amount < 1600)) || D.orders.find((o) => o.se === s.id);
    D.discrepancies.push({ id: 'D-' + (301 + i), se: s.id, type, kind, order: kind === 'ORD' && ord ? ord.id : null, claim: kind === 'PAY' ? 'Expected ₹' + (s.lastPayout + ri(2, 9) * 100) + ', received ₹' + s.lastPayout : kind === 'ORD' ? 'Order should count as qualifying' : kind === 'GATE' ? 'Gate should be open: 9 of 10 customers' : 'Visit was completed at the shop', evidence: kind === 'VIS' ? 'GPS ±' + ri(60, 140) + ' m · dwell ' + ri(6, 22) + ' min · photo uploaded' : kind === 'ORD' ? 'Order total split across 2 invoices' : kind === 'GATE' ? 'One reactivation dated 9 Nov 23:58' : 'W45 statement vs SE app', amount: ri(2, 12) * 50, status: pick(['Open', 'Open', 'Under review', 'Escalated', 'Resolved']), owner: D.manager.name /* set from status below: SE > CM > VP */, raised: ((n) => n + (n === 1 ? ' day ago' : ' days ago'))(ri(1, 9)), due: pick(['Today', 'Tomorrow', '13 Nov']), notes: [] });
  }
  /* 22 Dec user: only SE > CM > VP. Open, under review and resolved disputes sit with the CM; escalated ones with the VP */
  D.discrepancies.forEach((x) => { x.owner = x.status === 'Escalated' ? D.manager.reportsTo.name : D.manager.name; });
  /* 22 Dec user: History entries are typed (note · esc · appr · rej) so the side sheet can show the escalation reason and the decision; seeded cases get the entry that explains their status */
  D.discrepancies.forEach((x) => { if (x.status === 'Escalated') { const r = x.amount > 500 ? 'Above my ₹500 limit' : 'Rule is unclear'; x.notes.push({ at: 'Yesterday, 11:36', by: D.manager.name, kind: 'esc', reason: r, text: '', note: 'Escalated to VP · ' + r }); } else if (x.status === 'Resolved') { x.notes.push({ at: 'Yesterday, 15:18', by: D.manager.name, kind: 'appr', text: '', note: 'Approved' }); x.decision = 'Approved by ' + D.manager.name; } });
  D.changeRequests = [
    { id: 'CR-41', area: 'Gurgaon and Faridabad · Orange cohort · 22 SEs', title: 'Lower Orange cohort gate to 85% for Gurgaon and Faridabad in November', reason: 'Partnr stock-outs on P-OIL-SN5 in 3 Gurgaon and Faridabad stores', impact: '+₹38,400 est. weekly payout · 22 SEs', status: 'With VP', by: D.manager.name, at: '7 Nov', history: [{ at: '7 Nov', by: D.manager.name, note: 'Submitted' }, { at: '8 Nov', by: 'Meera Kapoor', note: 'Asked for stock-out evidence' }] },
    { id: 'CR-42', area: 'Sonipat · 12 SEs', title: 'Add Sonipat first-order bonus ₹200', reason: 'Low penetration; 60 KYC-verified shops', impact: '+₹12,000 cap · 12 SEs', status: 'Draft', by: D.manager.name, at: '9 Nov', history: [{ at: '9 Nov', by: D.manager.name, note: 'Draft saved' }] },
    { id: 'CR-39', area: 'All SEs', title: 'Count self-orders from assigned mechanics', reason: 'Mechanics ordering directly after SE visit', impact: '+₹51,000 est. weekly · all SEs', status: 'With VP', by: D.manager.name, at: '1 Nov', history: [{ at: '1 Nov', by: D.manager.name, note: 'Submitted' }] },
    { id: 'CR-36', area: 'All SEs', title: 'Weekly cap ₹6,000 per SE', reason: 'Budget control', impact: '−₹9,200 est. weekly', status: 'Rejected', by: D.manager.name, at: '24 Oct', history: [{ at: '24 Oct', by: D.manager.name, note: 'Submitted' }, { at: '26 Oct', by: 'Meera Kapoor', note: 'Rejected — cap set centrally' }] },
  ];

  /* ---------- Targets ---------- */
  D.targetVersions = [
    { v: 1, date: '1 Nov', by: 'Meera Kapoor (VP)', note: 'November targets published', status: 'Published' },
    { v: 2, date: '8 Nov', by: D.manager.name, note: 'Move ₹4.2L from Sonipat to Gurgaon stores', status: 'Pending approval' },
  ];

  /* ---------- Admin ---------- */
  D.integrations = [
    { name: 'Orders (OMS)', status: 'Healthy', last: '15:30', cadence: '30 min' },
    { name: 'Attendance (selfie app)', status: 'Healthy', last: '15:48', cadence: 'Live' },
    { name: 'GPS / field tracking', status: 'Healthy', last: '15:49', cadence: 'Live' },
    { name: 'Call recordings', status: 'Delayed', last: '09:58', cadence: '15 min', error: '3 batches pending' },
    { name: 'HRMS leave', status: 'Healthy', last: '06:00', cadence: 'Daily' },
    { name: 'Incentive engine', status: 'Healthy', last: '06:00', cadence: 'Daily' },
    { name: 'Catalogue & offers', status: 'Failed', last: 'Yesterday 22:00', cadence: 'Daily', error: 'Offer feed timeout — retrying' },
  ];
  D.audit = [
    { at: 'Today 07:31', by: D.manager.name, what: 'Published 132 beat plans' },
    { at: 'Today 07:02', by: 'System', what: 'Generated 168 beat plans' },
    { at: 'Yesterday 18:20', by: D.manager.name, what: 'Paused nudge rule NR-07' },
    { at: '8 Nov 16:05', by: D.manager.name, what: 'Submitted target revision v2' },
    { at: '7 Nov 11:12', by: D.manager.name, what: 'Raised CR-41 (Orange gate)' },
  ];

  // hourly profile for analytics (share of day by hour 9–20)
  D.hourShare = [0.04, 0.08, 0.11, 0.12, 0.1, 0.09, 0.1, 0.1, 0.09, 0.08, 0.06, 0.03];
  D.hours = ['9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'];
  // last 30 days trend for territory (sum of SE daily ≈ base * seasonality)
  D.dailyTrend = Array.from({ length: 30 }, (_, i) => ({ d: i, v: 0.85 + 0.25 * Math.sin(i / 4.2) + rnd() * 0.12, sunday: (i % 7) === 1 }));

  /* ---------- Phase 1 foundations: weekly targets, KAM, attendance history, tasks, slots ---------- */
  D.week = { no: 46, day: 2, from: '9 Nov', start: new Date(2026, 10, 9) };
  const kamBy = {};
  D.orders.filter((o) => o.kam && o.se).forEach((o) => { (kamBy[o.se] = kamBy[o.se] || []).push(o); });
  const kamSum = (list, f) => list.filter(f).reduce((a, o) => a + o.amount, 0);
  D.ses.forEach((s) => {
    const ko = kamBy[s.id] || [];
    const kv = { today: kamSum(ko, (o) => o.daysAgo === 0), yday: kamSum(ko, (o) => o.daysAgo === 1), week: kamSum(ko, (o) => o.daysAgo <= 1), mtd: kamSum(ko, (o) => o.daysAgo <= 9) };
    kv.lwd = kv.today * 0.8; kv.lweek = kv.week * 0.9; kv.pmtd = kv.mtd * 0.85; kv.lm = kamSum(ko, (o) => o.daysAgo >= 10 && o.daysAgo <= 40);
    Object.keys(s.p).forEach((pk) => { s.p[pk].kam = Math.round(kv[pk] || 0); });
    // weekly targets per KPI (basis shown; formula is a setting)
    const ramp = s.tenureDays < 60;
    const basis = ramp ? 'New-SE ramp-up (60%)' : rnd() < 0.7 ? '110% of best recent month' : 'Floor (last month)';
    const wf = 7 / 30 * (ramp ? 0.6 : 1);
    s.wt = {
      gmv: round(s.target.gmv * wf, 500), partnr: round(s.target.partnr * wf, 100), opd: Math.max(8, Math.round(s.target.orders * wf)),
      opdq: Math.max(5, Math.round(s.target.orders * wf * 0.62)), newreact: Math.max(2, Math.round((s.target.newc + s.target.react) * wf)), firstTime: Math.max(1, Math.round(s.target.newc * wf * 0.45)),
    };
    s.wtBasis = basis; s.wtHistory = [{ week: 'W46', by: 'Target upload (central)', at: '8 Nov 18:00', reason: 'Weekly upload', effective: '9 Nov' }];
    // 30-day attendance strip: P present, L late, A absent, LV leave, WO week-off (today last)
    const a30 = [];
    for (let d = 29; d >= 0; d--) {
      if (d === 0) { a30.push({ in: 'P', late: 'L', nci: 'A', absent: 'A', leave: 'LV', off: 'WO' }[s.att.status]); continue; }
      a30.push((d + s.id.charCodeAt(5)) % 7 === 0 ? 'WO' : chance(0.03) ? 'LV' : chance(0.02 + (s.skill < 0.8 ? 0.04 : 0)) ? 'A' : chance(0.08) ? 'L' : 'P');
    }
    s.att30 = a30; s.attDays = a30.filter((x) => x === 'P' || x === 'L').length; s.lateDays = a30.filter((x) => x === 'L').length;
    // first / last visit today
    const done = D.beats[s.id].visits.filter((v) => v.status === 'done' || v.status === 'inprogress');
    s.firstVisit = done.length ? done[0].time : null; s.lastVisit = done.length ? done[done.length - 1].time : null;
    // customer tasks done / total (week)
    const tot = ri(10, 24); s.tasks = { done: Math.min(tot, Math.round(tot * clamp(0.35 + s.skill * 0.4 + gauss() * 0.1, 0, 1))), total: tot };
    // payout: earned so far (provisional), projected at current pace, on offer (max achievable)
    const onOffer = s.cohort === 'None' ? 0 : round(4200 + s.wt.opdq * 50 + 3200, 10);
    s.payout = { earned: s.provisional, projected: Math.min(onOffer, round(s.provisional / Math.max(0.2, D.week.day / 7) * 0.92, 10)), onOffer };
  });
  // half-hour slots 10:00–20:00 (share of the day's orders)
  const SL = []; for (let h = 10; h < 20; h++) { SL.push(pad(h, 2) + ':00'); SL.push(pad(h, 2) + ':30'); }
  const shapeW = SL.map((t, i) => 0.6 + Math.sin((i + 2) / 20 * Math.PI) * 0.9 + (i === 3 || i === 4 ? 0.3 : 0) + rnd() * 0.15);
  const sw = shapeW.reduce((a, b) => a + b, 0);
  D.slots = { labels: SL, share: shapeW.map((x) => x / sw), lwShare: shapeW.map((x) => x / sw * (0.9 + rnd() * 0.2)), ydShare: shapeW.map((x) => x / sw * (0.92 + rnd() * 0.16)) };

  /* ---------- The Manager’s team: 48 SEs (sample data) ----------
     A Manager oversees about 50 SEs, so the generated region is narrowed to one team of 48 spread across the dark stores
     (same selection Beat Plans used). Their customers, orders, visits, calls, beats and alerts come with them; records of other SEs
     are removed, and a few hand-written work items are re-pointed to a teammate at the same store so the queues keep their content. */
  (function team48() {
    const N = 48; const all = D.ses.slice().sort((a, b) => a.store.localeCompare(b.store) || a.id.localeCompare(b.id)); const n = all.length; if (n <= N) return;
    const keep = new Set(); for (let k = 0; k < N; k++) keep.add(all[Math.floor(((k + 0.5) * n) / N)].id);
    const must = all.filter((s) => s.isKaran || s.id === 'SE-0230' || s.att.out);
    must.forEach((m) => { if (keep.has(m.id)) return; const out = all.find((x) => keep.has(x.id) && x.store === m.store && !must.includes(x)) || all.find((x) => keep.has(x.id) && !must.includes(x)); if (out) keep.delete(out.id); keep.add(m.id); });
    const gone = D.ses.filter((s) => !keep.has(s.id)); const mate = {};
    gone.forEach((s) => { const t = D.ses.find((x) => keep.has(x.id) && x.store === s.store) || D.ses.find((x) => keep.has(x.id) && x.city === s.city) || D.ses.find((x) => keep.has(x.id)); mate[s.id] = t; });
    const swapNames = (o, from, to) => { Object.keys(o).forEach((k) => { if (typeof o[k] === 'string' && o[k].includes(from.name)) o[k] = o[k].split(from.name).join(to.name); }); };
    D.ses = D.ses.filter((s) => keep.has(s.id)); D.seById = Object.fromEntries(D.ses.map((s) => [s.id, s]));
    D.mechanics = D.mechanics.filter((m) => !m.se || keep.has(m.se)); D.mechById = Object.fromEntries(D.mechanics.map((m) => [m.id, m]));
    D.orders = D.orders.filter((o) => (o.se ? keep.has(o.se) : !!D.mechById[o.mech])); D.orderById = Object.fromEntries(D.orders.map((o) => [o.id, o]));
    D.interactions = D.interactions.filter((x) => keep.has(x.se)); D.intById = Object.fromEntries(D.interactions.map((x) => [x.id, x]));
    Object.keys(D.beats).forEach((k) => { if (!keep.has(k)) delete D.beats[k]; });
    D.complaints = D.complaints.filter((c) => (!c.se || keep.has(c.se)) && D.mechById[c.mech]);
    D.alerts = D.alerts.filter((a) => !a.se || keep.has(a.se));
    D.discrepancies = D.discrepancies.filter((x) => keep.has(x.se) || x.kind !== 'ORD').map((x) => { if (!keep.has(x.se)) { const t = mate[x.se]; swapNames(x, D.seById[x.se] || gone.find((g) => g.id === x.se), t); x.se = t.id; } return x; });
    ['tasks', 'approvals', 'nudges'].forEach((k) => (D[k] || []).forEach((x) => { if (x.se && !keep.has(x.se) && mate[x.se]) { swapNames(x, gone.find((g) => g.id === x.se), mate[x.se]); x.se = mate[x.se].id; } }));
    D.stores.forEach((st) => { st.seCount = D.ses.filter((s) => s.store === st.id).length; });
  })();
  /* Every visit or call recorded as “Order placed” carries its order: the customer’s order that day when there is one,
     otherwise the order taken on that visit/call is added to the sample order list (seeded, so it is the same every load). */
  (function linkOrders() {
    const r = D.seeded('int-orders'); const ri2 = (a, b) => a + Math.floor(r() * (b - a + 1)); const pk = (xs) => xs[Math.floor(r() * xs.length)];
    const used = new Set(D.interactions.filter((i) => i.order).map((i) => i.order)); let oN2 = 590001;
    const toM = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); }; const hm2 = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    D.interactions.forEach((i) => {
      if (i.outcome !== 'Order placed' || (i.order && D.orderById[i.order])) return;
      const ex = D.orders.find((o) => o.mech === i.mech && o.daysAgo === i.day && o.status !== 'Cancelled' && !used.has(o.id));
      if (ex) { i.order = ex.id; used.add(ex.id); return; }
      const m = D.mechById[i.mech]; if (!m) return; const lines = []; const nl = ri2(1, 3);
      for (let j = 0; j < nl; j++) { const sku = pk(D.skus); lines.push({ sku: sku.id, qty: ri2(1, sku.price > 900 ? 2 : 10), price: sku.price }); }
      const amount = lines.reduce((s2, l) => s2 + l.qty * l.price, 0); const partnr = lines.filter((l) => D.skuById[l.sku].partnr).reduce((s2, l) => s2 + l.qty * l.price, 0);
      const status = i.day === 0 ? pk(['Placed', 'Placed', 'Out for delivery']) : 'Delivered';
      const o = { id: 'ORD-' + oN2++, mech: m.id, se: i.se, store: m.store, city: m.city, cluster: m.cluster, daysAgo: i.day, time: hm2(Math.min(20 * 60, toM(i.time) + (i.dur || 5))), amount, partnr, lines, status, source: 'Assisted', via: i.id };
      o.qualifying = amount >= 1500; o.qualNote = amount < 1500 ? 'Below ₹1,500 — not a qualifying order' : 'Qualifying order'; o.bonus = !o.qualifying ? 0 : amount >= 5000 ? 100 : amount >= 3000 ? 50 : 20;
      D.orders.push(o); D.orderById[o.id] = o; i.order = o.id; used.add(o.id);
    });
  })();

  /* 24 Nov user ("lets fix the numbers"): ONE source for order numbers.
     The order records (Orders & Service, Order Log, SKU and customer pages) and the per-SE summary (Overview, Sales Analytics,
     My Team, Targets…) were generated separately and disagreed (MTD 1,979 vs 2,724 orders, GMV ₹78.9 L vs ₹64.8 L, Partnr 28% vs 18%).
     Here the records are reshaped, per SE and per day, to the summary's volume, value, qualifying and Partnr mix; then the summary
     takes the exact record sums for Today, Yesterday, Week, Last 7 days and MTD, so every page counts the same orders.
     Comparison periods (last week, last month) stay in the summary; KAM orders (> ₹50K) are untouched. Seeded: same every load. */
  D.alignOrders = function alignOrders() { if (D._aligned) return; D._aligned = true; // runs once, after every module has loaded (see mod-orders2.js), because some modules adjust SE totals at load
    let r = D.seeded('align-orders-24nov'); const rI = (a, b) => a + Math.floor(r() * (b - a + 1)); const rP = (xs) => xs[Math.floor(r() * xs.length)];
    const NOWM = D.now.getHours() * 60 + D.now.getMinutes(); const hm3 = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const sunday = (d) => { const x = new Date(D.now); x.setDate(x.getDate() - d); return x.getDay() === 0; };
    const ED = Math.max(1, D.elapsedDays || 1); const H = 45;
    const PSK = D.skus.filter((k) => k.partnr), NSK = D.skus.filter((k) => !k.partnr);
    // orders other records point at are never removed
    const ref = new Set(); const scan = (xs) => (xs || []).forEach((x) => { if (x && x.order) ref.add(x.order); if (x && x.orderId) ref.add(x.orderId); });
    [D.interactions, D.complaints, D.discrepancies, D.alerts, D.tasks, D.approvals, D.nudges].forEach(scan);
    const BAD = ['Cancelled', 'Returned', 'Returning', 'Not delivered'];
    const status = (d) => (d === 0 ? rP(['Placed', 'Placed', 'Out for delivery', 'Out for delivery', 'Delivered', 'Delivered', 'Delivered', 'Cancelled', 'Not delivered']) : r() < 0.055 ? 'Cancelled' : r() < 0.025 ? 'Returned' : d <= 2 && r() < 0.03 ? 'Returning' : d <= 2 && r() < 0.02 ? 'Not delivered' : 'Delivered');
    /* 9 Dec: seeded Fisher–Yates; sort(() => r() - 0.5) gave different orders between loads (Chrome's sort is not stable with a random comparator), so cluster figures drifted */
    const shuf = (xs) => { const a = xs.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    const finish = (o) => { o.qualifying = o.amount >= 1500 && !BAD.includes(o.status); o.qualNote = o.status === 'Cancelled' ? 'Cancelled — not counted' : o.status === 'Returned' ? 'Returned — removed at week close' : o.amount < 1500 ? 'Below ₹1,500 — not a qualifying order' : 'Qualifying order'; o.bonus = !o.qualifying ? 0 : o.amount >= 5000 ? 100 : o.amount >= 3000 ? 50 : 20; if (o.status === 'Cancelled' && !o.cancelReason) o.cancelReason = rP(D.cancelReasons); if (o.status !== 'Cancelled') delete o.cancelReason; };
    // rebuild an order's lines to a value A with a Partnr part P (unit price may move a little: offers and rounding)
    const fitGroup = (lines, T, pool) => { if (T <= 0) return []; if (!lines.length) { const k = rP(pool); lines = [{ sku: k.id, qty: 1, price: k.price }]; }
      const sum0 = lines.reduce((a, l) => a + l.qty * l.price, 0) || 1; lines = lines.map((l) => ({ sku: l.sku, qty: Math.max(1, Math.round(l.qty * T / sum0)), price: l.price }));
      while (lines.length > 1 && lines.slice(0, -1).reduce((a, l) => a + l.qty * l.price, 0) >= T) lines.pop();
      const last = lines[lines.length - 1]; const rest = lines.slice(0, -1).reduce((a, l) => a + l.qty * l.price, 0);
      if (lines.length === 1) { const k = D.skuById[last.sku]; last.qty = Math.max(1, Math.round(T / Math.max(1, k ? k.price : last.price))); }
      last.price = Math.max(1, Math.round((T - rest) / last.qty)); return lines; };
    const fit = (o, A, Pt) => { const isP = (l) => !!(D.skuById[l.sku] || {}).partnr; const pl = fitGroup(o.lines.filter(isP), Pt, PSK); const nl = fitGroup(o.lines.filter((l) => !isP(l)), A - Pt, NSK);
      o.lines = nl.concat(pl); o.amount = o.lines.reduce((a, l) => a + l.qty * l.price, 0); o.partnr = pl.reduce((a, l) => a + l.qty * l.price, 0); };
    let oN3 = 610001; const keep = []; const byKey = {};
    D.orders.forEach((o) => { if (o.kam || !o.se || !D.seById[o.se] || o.daysAgo > H) { keep.push(o); return; } (byKey[o.se + '|' + o.daysAgo] = byKey[o.se + '|' + o.daysAgo] || []).push(o); });
    D.ses.forEach((s) => {
      r = D.seeded('align-orders-24nov|' + s.id); // one stream per SE, so one SE's data never shifts another's
      const p = s.p; const T0 = p.today.orders, T1 = p.yday.orders, M = Math.max(p.mtd.orders, T0 + T1); const L7 = Math.max(T0 + T1, Math.min(M, Math.round(M / ED * 7)));
      const spread = (days, total) => { const w = days.map((d) => (sunday(d) ? 0.35 : 1) * (0.85 + r() * 0.3)); const sw = w.reduce((a, b) => a + b, 0) || 1; const out = {}; let left = total; days.forEach((d, i) => { const v = i === days.length - 1 ? left : Math.min(left, Math.round(total * w[i] / sw)); out[d] = Math.max(0, v); left -= out[d]; }); return out; };
      void L7; const cnt = Object.assign({ 0: T0, 1: T1 }, spread([2, 3, 4, 5, 6, 7, 8, 9], M - T0 - T1)); // the rest of the month spread over the working days (Sundays light)
      const old = []; for (let d = 10; d <= H; d++) old.push(d); const pm = old.filter((d) => d >= 31 && d <= 40);
      Object.assign(cnt, spread(old.filter((d) => !pm.includes(d)), Math.round((p.lm.orders || 0) / 25 * (old.length - pm.length) * 6 / 7)), spread(pm, Math.round(p.pmtd.orders || 0)));
      // customers: active ones mapped to this SE; whoever orders gets a last-order date no older than this order
      const mechs = (s.mechs || []).map((id) => D.mechById[id]).filter((m) => m && m.lastOrderDays != null && ['active', 'new', 'reactivated'].includes(m.life));
      const pool = mechs.length ? mechs : (s.mechs || []).map((id) => D.mechById[id]).filter(Boolean); let ptr = 0; const order0 = shuf(pool);
      const pickM = () => (r() < 0.16 && ptr > 0 ? order0[Math.floor(r() * Math.min(ptr, order0.length))] : order0[ptr++ % Math.max(1, order0.length)]);
      const src = (d) => (d <= 9 ? p.mtd : p.lm); // this month's mix (average order, ₹1,500+ share, Partnr share) on every day of the month
      for (let d = 0; d <= H; d++) {
        r = D.seeded('align-orders-24nov|' + s.id + '|' + d); // one stream per SE and day: the same result on every load
        let os = (byKey[s.id + '|' + d] || []).slice().sort((x, y) => (x.id < y.id ? -1 : 1)); const want = cnt[d] || 0; // fixed order: same result on every load
        if (os.length > want) { const drop = os.filter((o) => !ref.has(o.id) && !o.via).sort((x, y) => D.hash(x.id + 'drop') - D.hash(y.id + 'drop')).slice(0, os.length - want); const dz = new Set(drop.map((o) => o.id)); os = os.filter((o) => !dz.has(o.id)); }
        while (os.length < want && pool.length) { const m = pickM(); if (!m) break;
          const o = { id: 'ORD-' + oN3++, mech: m.id, se: s.id, store: m.store, city: m.city, cluster: m.cluster, daysAgo: d, time: hm3(d === 0 ? rI(9 * 60, NOWM - 5) : rI(9 * 60, 19 * 60 + 50)), amount: 0, partnr: 0, lines: [], status: status(d), source: r() < 0.62 ? 'Assisted' : 'Self-order' };
          if (d === 0 && !(s.att.status === 'in' || s.att.status === 'late')) o.source = 'Self-order'; if (m.unmapped) o.unmapped = true;
          if (m.lastOrderDays == null || m.lastOrderDays > d) m.lastOrderDays = d; os.push(o); }
        if (d === 0) os.forEach((o) => { const t = parseInt(o.time, 10) * 60 + parseInt(String(o.time).slice(3), 10); if (t > NOWM) o.time = hm3(rI(9 * 60, NOWM - 5)); }); // nothing placed after "now"
        // value: the SE's average live order, the qualifying share (₹1,500+) and the Partnr share from the summary
        const S0 = src(d); const live = os.filter((o) => o.status !== 'Cancelled'); const all = Math.max(1, S0.orders || 1);
        const aov = (S0.gmv || 0) / Math.max(1, all * 0.945); const qs = Math.min(0.95, (S0.qorders || 0) / all / 0.945); const ps = Math.min(0.6, (S0.partnr || 0) / Math.max(1, S0.gmv || 1));
        const nq = Math.round(live.length * qs); const small = live.length - nq; const sm = live.map(() => rI(350, 1450));
        const smallSum = sm.slice(0, small).reduce((a, b) => a + b, 0); const bigTot = Math.max(nq * 1550, aov * live.length - smallSum); const bw = Array.from({ length: nq }, () => 0.4 + r() * r() * 3); const bws = bw.reduce((a, b) => a + b, 0) || 1;
        shuf(live).forEach((o, i) => { const A = i < small ? sm[i] : Math.max(1500, Math.round(bigTot * bw[i - small] / bws)); const Pt = r() < 0.55 ? Math.round(Math.min(0.9, ps / 0.55 * (0.7 + r() * 0.6)) * A) : 0; fit(o, A, Pt); finish(o); });
        os.filter((o) => o.status === 'Cancelled').forEach((o) => { if (!o.amount || o.amount > aov * 4) fit(o, rI(700, Math.max(1500, Math.round(aov * 1.6))), 0); finish(o); });
        os.forEach((o) => keep.push(o));
      }
    });
    // 24 Nov user: placement channel three ways, as the client's reference prototype: on the SE's phone (SE app), on the mechanic's app
    // with the SE at the shop, or the mechanic alone (self-order). `source` stays Assisted / Self-order for the other pages.
    keep.forEach((o) => { if (o.kam || o.channel) return; o.channel = o.source === 'Assisted' ? 'se' : D.hash(o.id + 'ch') % 100 < 65 ? 'withse' : 'self'; }); // 24 Nov user: orders placed by the mechanic alone are the smaller share
    // order bursts (client alert: "10–20 orders within 5 minutes"): two SEs split orders into many small ones today, just over ₹1,500 each
    { const bs = D.ses.filter((x) => (x.att.status === 'in') && !x.isKaran && x.id !== 'SE-0217' && x.id !== 'SE-0230').sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 2);
      bs.forEach((x, k) => { r = D.seeded('align-burst|' + x.id); const ms = (x.mechs || []).map((id) => D.mechById[id]).filter((m) => m && m.life === 'active').slice(0, 3); if (!ms.length) return;
        const n = k ? 11 : 14; const t0 = k ? 11 * 60 + 2 : 12 * 60 + 41;
        for (let i = 0; i < n; i++) { const m = ms[i % ms.length]; const o = { id: 'ORD-' + oN3++, mech: m.id, se: x.id, store: m.store, city: m.city, cluster: m.cluster, daysAgo: 0, time: hm3(t0 + Math.floor(i * 5 / n)), amount: 0, partnr: 0, lines: [], status: 'Placed', source: 'Assisted', channel: 'se', burst: 'B' + x.id };
          fit(o, rI(1505, 1590), 0); finish(o); keep.push(o); if (m.lastOrderDays == null || m.lastOrderDays > 0) m.lastOrderDays = 0; } }); }
    D.orders = keep; D.orderById = Object.fromEntries(D.orders.map((o) => [o.id, o]));
    // the summary now takes the record sums, so every page shows the same orders, value, qualifying orders, Partnr and buyers
    const recs = {}; D.orders.forEach((o) => { if (o.kam || !o.se) return; (recs[o.se] = recs[o.se] || []).push(o); });
    const sumUp = (os) => { const live = os.filter((o) => o.status !== 'Cancelled'); return { orders: os.length, gmv: live.reduce((a, o) => a + o.amount, 0), partnr: live.reduce((a, o) => a + o.partnr, 0), qorders: os.filter((o) => o.qualifying).length, buyers: new Set(live.map((o) => o.mech)).size }; };
    D.ses.forEach((s) => { const os = recs[s.id] || []; const W = (a, b) => sumUp(os.filter((o) => o.daysAgo >= a && o.daysAgo <= b));
      const b0 = { mtd: s.p.mtd.buyers || 0, today: s.p.today.buyers || 0, week: s.p.week.buyers || 0 }; // buyers are now unique customers in the records: scale each comparison period by its own period's change, so a change compares like with like
      Object.assign(s.p.today, W(0, 0)); Object.assign(s.p.yday, W(1, 1)); Object.assign(s.p.mtd, W(0, 9));
      void b0; // comparison periods: buyers per order as in the period they compare with, so a change compares like with like
      const bpo = (c) => (s.p[c].orders ? s.p[c].buyers / s.p[c].orders : 0.85); [['pmtd', 'mtd'], ['lm', 'mtd'], ['lmprev', 'mtd'], ['lwd', 'today']].forEach(([k, c]) => { if (s.p[k] && typeof s.p[k].orders === 'number') s.p[k].buyers = Math.round(s.p[k].orders * bpo(c)); });
      /* 7 Dec audit: a full month's unique customers do not grow in step with orders (customers reorder), and never pass the SE's book; this also sets the Unique customers target (P.buyT = last month × 1.08) */
      const book = (s.mechs || []).length || 60; ['lm', 'lmprev'].forEach((k) => { const q = s.p[k]; if (!q || typeof q.orders !== 'number') return; const grow = Math.pow(Math.max(1, q.orders / Math.max(1, s.p.mtd.orders)), 0.4); q.buyers = Math.min(Math.round(book * 0.8), Math.max(s.p.mtd.buyers || 0, Math.round((s.p.mtd.buyers || 0) * grow))); });
      const wk = {}; Object.keys(s.p.today).forEach((k) => { if (typeof s.p.today[k] === 'number') wk[k] = (s.p.today[k] || 0) + (s.p.yday[k] || 0); }); Object.assign(s.p.week, wk, W(0, 1)); // Week = Monday + today
      if (s.p.lweek && s.p.week.orders) s.p.lweek.buyers = Math.round((s.p.lweek.orders || 0) * s.p.week.buyers / s.p.week.orders);
      const isT = (k) => /^(tgt|ptgt|target)/.test(k); const a = {}, b = {}; Object.entries(s.p.mtd).forEach(([k, v]) => { if (typeof v !== 'number') { a[k] = v; b[k] = v; return; } a[k] = v / ED * 7; b[k] = isT(k) ? a[k] : a[k] * (0.93 + (D.hash(s.id + k) % 8) / 100); });
      s.p.l7 = Object.assign(a, W(0, 6)); s.p.l7prev = b;
      ['today', 'yday', 'week', 'mtd', 'l7'].forEach((k) => { const q = s.p[k]; q.conv = q.visitsC ? clamp(q.orders / (q.visitsC + q.calls * 0.4), 0, 1) : 0; });
      s.pace = s.p.mtd.tgt ? s.p.mtd.gmv / s.p.mtd.tgt : 0; s.ach = s.p.mtd.gmv / s.target.gmv; });
    if (D.periodDays) { D.periodDays.l7 = 7; D.periodDays.l7prev = 7; }
  };
})();
