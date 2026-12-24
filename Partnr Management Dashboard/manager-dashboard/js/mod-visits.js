/* Visits & Calls (17 Nov user, PM sheet CM-30/31/32/33/41/42/69/71/72/82/84/86).
   One place for every SE ↔ mec\u2060hanic visit and call. The AI reviews all of them and shows the CM only what went wrong:
   orders not placed, mec\u2060hanic complaints, promises due or missed, pitch gaps, checklist / SOP misses and suspicious visits.
   Every flag carries its evidence (a quote + timestamp from the recording, or the data rule). CM actions: Call SE · Send nudge
   (18 Nov audit: no review actions — reviewing isn't the CM's job). Replaces the screen of the old hidden "Calls & Visits" page (#/interactions); the
   old single-interaction page (#/interaction/:id) stays for deep links. */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  const S = (P.S.vc = P.S.vc || { pf: 'all', fl: {} }); S.fl = S.fl || {};
  const ic = (n, s) => P.ic(n).replace('<svg ', `<svg style="width:${s || 14}px;height:${s || 14}px;flex:none" `);
  const fst = (s) => String((s && s.name) || '').split(' ')[0];
  const shortSt = (id) => P.storeName(id).replace(/ \(.*\)/, '');

  /* ---------- sidebar: "Visits & Calls" under Field Operations, right after Beat Plans & Field ---------- */
  P.NAV.forEach(([, items]) => { const k = items.findIndex((x) => x[0] === 'interactions'); if (k < 0) return; const it = items.splice(k, 1)[0];
    it[1] = 'Visits & Calls'; it[2] = 'phone'; it[3] = () => { try { return queue(inPeriod(scoped())).length; } catch (e) { return 0; } }; // 18 Nov audit: badge = the same Needs action queue as the tab, tiles and AI strip
    const b = items.findIndex((x) => x[0] === 'beat'); items.splice(b + 1, 0, it); });
  P.NAV_HIDE.delete('interactions');

  /* ---------- scope & period (the prototype holds 3 days of interactions: today, yesterday, 2 days ago) ---------- */
  const scoped = () => { const ok = new Set(P.ses().map((s) => s.id)); return D.interactions.filter((i) => ok.has(i.se)); };
  /* 18 Nov audit: period follows the app's period helpers (P.periodDaysAgo) — no silent 3-day fallback. The prototype only holds
     3 days of interactions, so This week / Month to date show every day held that falls in the period. */
  const daysOf = () => { const p = P.S.f.period; const maxD = P.periodDaysAgo ? P.periodDaysAgo() : 0; const minD = p === 'yday' ? 1 : p === 'lm' ? 10 : 0; return [0, 1, 2].filter((d) => d >= minD && d <= maxD); };
  const inPeriod = (xs) => { const d = new Set(daysOf()); return xs.filter((i) => d.has(i.day)); };
  // 18 Nov audit 2: promises are judged at the selected period's end (Yesterday → as of yesterday); dueIn is stored relative to today
  const endAgo = () => { const p = P.S.f.period; return p === 'yday' ? 1 : p === 'lm' ? 10 : 0; };
  const relDue = (x) => x.dueIn + endAgo();
  const existed = (x) => { const i = D.intById && D.intById[x.int]; return !i || i.day >= endAgo(); };
  const dayW = () => (endAgo() === 0 ? 'today' : endAgo() === 1 ? 'yesterday' : 'on the last day');
  const perL = () => ({ today: 'today', yday: 'yesterday', l7: 'in the last 7 days', week: 'this week', mtd: 'this month', lm: 'last month', custom: 'in this period' })[P.S.f.period] || 'in this period';
  const whenL = (i) => `${i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : '2 days ago'} ${i.time}`;
  const live = (i) => !['No answer', 'Shop closed'].includes(i.outcome);
  const rnd = (i, k) => D.seeded('vc' + k + i.id)();
  const mm = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const at = (i, k) => mm(Math.max(20, Math.floor(rnd(i, 'ts' + k) * Math.max(60, i.dur * 60 - 30)))); // a moment inside the recording

  /* ---------- recommended → pitched → ordered (CM-71) ---------- */
  const PSK = () => D.skus.filter((x) => x.partnr); const OSK = () => D.skus.filter((x) => !x.partnr);
  const recoMemo = {};
  const WHY_P = ['Switch from the brand they buy today', 'Due for reorder this week', 'Fits the bikes they service most', 'Current Partnr offer applies'];
  const WHY_O = ['Bought in the last 60 days, not this month', 'Often ordered with engine oil', 'Fast-moving in this dark store'];
  const NOT_ORD = ['Still has stock', 'Will order next week', 'Owner to decide', 'Wants a sample first'];
  function reco(i) {
    if (recoMemo[i.id]) return recoMemo[i.id];
    const ps = PSK(), os = OSK(); const r = D.seeded('vcr' + i.mech);
    const pick = (arr, n) => { const a = arr.slice(); const out = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
    const rec = pick(ps, 2).concat(pick(os, 1));
    const noPartnr = i.flags.includes('No Partnr product pitched');
    const pitched = !live(i) ? [] : rec.filter((x) => (x.partnr ? !noPartnr : rnd(i, 'po' + x.id) < 0.75));
    const o = i.order && D.orderById[i.order]; const lines = o ? o.lines : [];
    const price = (i.issues || []).includes('price');
    const items = rec.map((x, k) => { const p = pitched.includes(x); const ln = lines.find((l) => l.sku === x.id);
      const got = !!o && p && (ln || rnd(i, 'od' + x.id) < 0.55); const qty = ln ? ln.qty : 1 + Math.floor(rnd(i, 'q' + x.id) * 4);
      return { x, why: x.partnr ? WHY_P[Math.floor(rnd(i, 'w' + x.id) * WHY_P.length)] : WHY_O[Math.floor(rnd(i, 'w' + x.id) * WHY_O.length)], p, pts: p ? at(i, 'pp' + k) : '', got, qty, val: qty * (ln ? ln.price : x.price),
        no: !p ? 'Not mentioned in the recording' : got ? '' : price && x.partnr ? 'Price objection' : !o && ['Interested', 'Follow-up'].includes(i.outcome) ? 'Said they would order later' : NOT_ORD[Math.floor(rnd(i, 'n' + x.id) * NOT_ORD.length)] }; });
    const also = lines.filter((l) => !items.some((it) => it.got && it.x.id === l.sku)).map((l) => ({ name: (D.skuById[l.sku] || { name: l.sku }).name, qty: l.qty, val: l.qty * l.price }));
    return (recoMemo[i.id] = { rec, pitched, ordered: items.filter((t) => t.got).map((t) => t.x), items, also });
  }

  /* ---------- visit checklist (CM-32) and call SOP (CM-84) ---------- */
  function checklist(i) {
    if (!live(i)) return [];
    const has = (f) => i.flags.includes(f); const steps = (D.nextSteps || []).some((x) => x.int === i.id);
    if (i.type === 'visit') return [
      { k: 'greet', l: 'Greeted and checked the last order', ok: rnd(i, 'g') > 0.08 },
      { k: 'pitch', l: 'Pitched the recommended Partnr products', ok: !has('No Partnr product pitched') },
      { k: 'offer', l: 'Mentioned the current offer', ok: !has('Offer not mentioned') },
      { k: 'obj', l: 'Handled objections', ok: !has('Price objection unhandled') && !((i.issues || []).includes('price') && rnd(i, 'ob') < 0.5) },
      { k: 'ask', l: 'Asked for the order', ok: i.outcome === 'Order placed' || !has('Order not asked') },
      { k: 'next', l: 'Agreed a next step', ok: i.outcome === 'Order placed' || steps || rnd(i, 'nx') > 0.45 },
    ];
    return [
      { k: 'intro', l: 'Introduced self and purpose', ok: rnd(i, 'in') > 0.06 },
      { k: 'need', l: 'Asked about needs or stock', ok: rnd(i, 'nd') > 0.2 },
      { k: 'offer', l: 'Mentioned the current offer', ok: !has('Offer not mentioned') },
      { k: 'ask', l: 'Asked for the order', ok: i.outcome === 'Order placed' || !has('Order not asked') },
      { k: 'next', l: 'Closed with a clear next step', ok: i.outcome === 'Order placed' || steps || rnd(i, 'cx') > 0.4 },
    ];
  }
  // pre-visit brief is opened before check-in (required in the SE app); live prompts are optional on calls (CM-86)
  // workshop photo, taken in the SE app at check-in (17 Nov user: shown for every visit). Prototype uses one sample photo, cropped differently per visit.
  // 20 Nov user: every visit has a photo — the SE app does not allow checking out without one
  const photo = (i) => (i.type !== 'visit' ? null : { at: i.time, pos: `${Math.floor(rnd(i, 'px') * 100)}% ${Math.floor(rnd(i, 'py') * 100)}%`, m: i.gps ? i.gps.acc : 12 });
  const prompts = (i) => i.type === 'call' && live(i) ? rnd(i, 'lp') < 0.58 : null;

  /* ---------- what the mechanic said (illustrative transcript lines, Hinglish as recorded) ---------- */
  const INTENT = ['Price list WhatsApp kar do, kal order kar dunga.', 'Theek hai, agle hafte do pack rakh lena.', 'Offer achha hai, owner se baat karke batata hoon.', 'Stock khatam hone wala hai, shaam tak confirm karta hoon.', 'Sample chhod do, try karke order denge.'];
  const COMPL = { delivery: 'Pichli baar delivery teen din late aayi, customer wapas chala gaya.', price: 'Market mein yahi cheez 20 rupaye sasti mil rahi hai.', inventory: 'Brake shoe out of stock tha, do baar order cancel hua.', other: 'App mein order cancel ho gaya, kisi ne bataya bhi nahi.' };
  const CMPL_L = { delivery: 'Late delivery', price: 'Price', inventory: 'Out of stock', other: 'Order problem' };
  const pickQ = (arr, i, k) => arr[Math.floor(rnd(i, k) * arr.length)];

  /* ---------- the flag engine: every interaction reviewed, only exceptions surfaced ---------- */
  const SEV = { high: ['High', 'p-high', 0], med: ['Medium', 'p-medium', 1], low: ['Low', 'p-low', 2] };
  /* 19 Nov user: four groups only. "Orders not placed" → Goals not met (each visit/call has a goal; pitch gaps fold into it);
     Visit & call quality removed (checklist misses stay on the Visits / Calls tabs and the detail page). */
  const GRP = [
    ['goal', 'Goals not met', 'target'], ['complaint', 'Mec\u2060hanic complaints', 'alert'], ['promise', 'Follow-ups & promises', 'clock'], ['susp', 'Suspicious visits', 'shield'],
  ];
  /* 18 Nov user: a tile with high-severity items gets a soft red tint */
  P.css(`.vc-gt.vc-gt-alert{background:linear-gradient(180deg,#fff5f4 0%,#fff 100%);border-color:#f6d3cf}.vc-gt.vc-gt-alert .vc-gb b{color:#b42318}`);
  P.css(`.vc .ds-ai.vc-kept-ai{margin:0 0 12px!important;padding:10px 12px!important;font-size:13px!important}`); /* 18 Nov user: kept-rate line as an AI strip */
  const GL = Object.fromEntries(GRP.map((g) => [g[0], g[1]]));
  const fm = {};
  /* 17 Nov user: "orders likely missed" = the customer's usual order — the average of their last 3 orders; no order history → the customer record's
     median first order at their dark store. No random factor, so every rupee can be traced. */
  const UO = {};
  function usualOrder(m) {
    if (!m || !m.id) return 0; if (UO[m.id] != null) return UO[m.id];
    const os = (D.orders || []).filter((o) => o.mech === m.id && o.status !== 'Cancelled').sort((a, b) => a.daysAgo - b.daysAgo).slice(0, 3);
    let v = os.length ? P.sum(os, 'amount') / os.length : 0;
    if (!v) { const first = {}; (D.orders || []).filter((o) => o.store === m.store && o.status !== 'Cancelled').forEach((o) => { const f = first[o.mech]; if (!f || o.daysAgo > f.daysAgo) first[o.mech] = o; }); // 18 Nov audit: no history → median first order in their dark store
      const st = Object.values(first).map((o) => o.amount).sort((a, b) => a - b); v = st.length ? st[Math.floor(st.length / 2)] : 1500; }
    return (UO[m.id] = Math.round(v / 10) * 10);
  }
  P.vcUsualOrder = usualOrder;
  // 18 Nov audit 2: an order from the same customer within 24 h after the visit/call clears "likely missed"
  const tMin = (t) => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const laterOrder = (i) => { const a = i.day * 1440 - tMin(i.time); return (D.orders || []).some((o) => o.mech === i.mech && o.status !== 'Cancelled' && (() => { const b = o.daysAgo * 1440 - tMin(o.time); return b < a && a - b <= 1440; })()); };
  /* 19 Nov user: the goal of a visit or call comes from the beat plan (planned visit type); unplanned ones from the mechanic:
     no order in 60+ days → win back, never ordered → first order, else take the reorder. */
  const GOALL = { reactivation: 'Win back', repeat: 'Take the reorder', partnr_switch: 'Switch to Partnr', intro: 'Introduce yourself', add_line: 'Add a product line', first_order: 'First order' };
  const goalOf = (i) => { const bv = i.beat && ((D.beats[i.se] || {}).visits || []).find((v) => v.id === i.beat); if (bv && GOALL[bv.type]) return bv.type;
    const m = D.mechById[i.mech] || {}; return (m.lastOrderDays || 0) >= 60 ? 'reactivation' : !(m.orders90 || 0) && (m.lastOrderDays == null || m.lastOrderDays > 900) ? 'first_order' : 'repeat'; };
  P.vcGoalOf = goalOf; P.vcGoalL = GOALL;
  function flags(i) {
    if (fm[i.id]) return fm[i.id]; if (i.hist) return (fm[i.id] = []); /* 24 Nov user: older history only fills totals; it raises no issues */
    const m = D.mechById[i.mech] || {}; const val = usualOrder(m); const out = [];
    const rc = reco(i);
    /* 19 Nov user: "Goals not met" — the visit/call's goal (not "an order") wasn't achieved; the reason comes from the recording */
    const g0 = goalOf(i); const ordered = !!i.order || i.outcome === 'Order placed' || laterOrder(i);
    if (live(i) && g0 !== 'intro' && !ordered && i.outcome !== 'In progress' && val >= 3600 /* 24 Nov user: only misses worth the CM's time (usual order ₹3,600+), about 20 a day */) {
      const prt = ['partnr_switch', 'add_line'].includes(g0) && rc.rec.length && !rc.pitched.some((x) => x.partnr);
      const why = prt ? 'not pitched' : i.flags.includes('Order not asked') ? 'not asked' : (i.issues || []).includes('price') ? 'price' : (i.issues || []).includes('inventory') ? 'stock' : (i.issues || []).includes('competitor') ? 'competitor' : ['Interested', 'Follow-up'].includes(i.outcome) ? 'will order later' : 'not interested';
      const Q = { 'not pitched': '', 'not asked': 'Theek hai bhai, phir milte hain.', price: COMPL.price, stock: COMPL.inventory, competitor: 'Dusri company wala zyada margin de raha hai.', 'will order later': pickQ(INTENT, i, 'iq'), 'not interested': 'Abhi zaroorat nahi hai, baad mein dekhenge.' }[why];
      out.push({ g: 'goal', goal: g0, why, sev: ['first_order', 'reactivation'].includes(g0) || val >= 4000 ? 'high' : 'med', t: `${GOALL[g0]}: not done`, w: WHYL[why], q: Q, ts: Q ? at(i, 'iq') : '', val,
        nudge: `Hi ${fst(D.seById[i.se])}, the goal on your ${i.type} with ${m.name} was “${GOALL[g0].toLowerCase()}” and it didn't happen (${WHYL[why]}). Please call them today and close it.` });
    }
    (i.iss && i.iss.status !== 'Resolved' ? i.issues : []).forEach((k) => { const logged = rnd(i, 'lg' + k) < 0.88; if (logged) return;
      out.push({ g: 'complaint', sev: logged ? 'med' : 'high', t: `${CMPL_L[k]}${logged ? '' : ' · not logged'}`, w: logged ? 'Raised in the conversation and logged in Orders' : 'Raised in the conversation but no complaint was logged in Orders', q: COMPL[k], ts: at(i, 'c' + k), val: 0, nudge: `Hi ${fst(D.seById[i.se])}, ${m.name} raised a ${CMPL_L[k].toLowerCase()} issue on your ${i.type}. ${logged ? 'Please update them on the complaint today.' : 'Please log the complaint in the app today so support can act.'}` }); });
    promFlags(i).forEach((f) => out.push(f));
    if (false && live(i) && rc.rec.length && !rc.pitched.some((x) => x.partnr)) // 19 Nov user: pitch gaps fold into Goals not met
      out.push({ g: 'pitch', sev: 'low', t: 'Recommended Partnr products not pitched', w: `${rc.rec.filter((x) => x.partnr).map((x) => x.name).join(', ')} were recommended; not mentioned in the recording`, q: '', ts: '', val: 0, nudge: `Hi ${fst(D.seById[i.se])}, ${m.name} was recommended ${rc.rec.filter((x) => x.partnr).map((x) => x.name).join(' and ')} but they weren't pitched. Please pitch them on your next visit.` });
    const ck = checklist(i); const miss = ck.filter((c) => !c.ok);
    if (miss.length >= 2) out.push({ g: 'quality', sev: 'low', t: `${i.type === 'visit' ? 'Visit checklist' : 'Call SOP'}: ${miss.length} of ${ck.length} missed`, w: miss.map((c) => c.l).join(' · '), q: '', ts: '', val: 0, nudge: `Hi ${fst(D.seById[i.se])}, on your ${i.type} with ${m.name} you missed: ${miss.map((c) => c.l.toLowerCase()).join(', ')}. Please cover these on every ${i.type}.` });
    if (i.type === 'visit' && live(i) && photo(i) === false) out.push({ g: 'quality', sev: 'low', t: 'No workshop photo', w: 'No workshop photo', q: '', ts: '', val: 0, nudge: `Hi ${fst(D.seById[i.se])}, your visit to ${m.name} has no workshop photo. Please take one at every visit.` });
    if (i.type === 'visit' && P.isShortVisit && P.isShortVisit(i)) out.push({ g: 'susp', sev: 'med', t: 'Drive-by visit', w: `Checked in for ${i.dur} min`, q: '', ts: '', val: 0, nudge: `Hi ${fst(D.seById[i.se])}, your visit to ${m.name} lasted ${i.dur} min. Please spend proper time with each mec\u2060hanic.` });
    if (i.gps && !i.gps.inRadius && i.gps.acc >= 100) out.push({ g: 'susp', sev: 'med', t: 'Checked in away from the shop', w: `Location was ${i.gps.acc} m from the shop`, q: '', ts: '', val: 0, nudge: `Hi ${fst(D.seById[i.se])}, your check-in at ${m.name} was ${i.gps.acc} m from the shop. Please check in at the shop.` });
    out.forEach((f, k) => { if (f.g === 'promise') return; f.id = i.id + ':' + k; f.i = i; f.conf = Math.min(0.98, (i.conf || 0.8) + (f.q ? 0.05 : 0)); });
    return (fm[i.id] = out);
  }
  // the Needs action queue: flags, one per SE + mechanic + flag group, most money at risk and most severe first
  // Pitch gaps, checklist / SOP misses and drive-bys only reach the queue as a repeated pattern for one SE (3+ in the period),
  // never one row per interaction — one slip is noise, a habit needs the CM.
  const PATTERN = { pitch: 3, quality: 3, susp: 3 };
  // 18 Nov audit 2: promise flags are not cached (they depend on the period end) and are not limited to interactions in the period —
  // an overdue promise from an older visit still reaches Needs action
  function promFlags(i) { const m = D.mechById[i.mech] || {};
    return (D.nextSteps || []).filter((x) => x.int === i.id && x.status === 'Open' && existed(x) && relDue(x) <= 0).map((x) => { const d = relDue(x);
      const f = { g: 'promise', sev: d < 0 ? 'high' : 'med', t: d < 0 ? `Promise missed · ${-d} d overdue` : `Promise due ${dayW()}`, w: x.text, q: `Main ${d < 0 ? 'kal' : 'aaj'} aake ${x.text.toLowerCase()}.`, ts: at(i, 'p' + x.id), val: 0, ns: x.id, nudge: `Hi ${fst(D.seById[i.se])}, you promised ${m.name}: “${x.text}”. ${d < 0 ? 'It is overdue' : 'It is due'} — please do it today.` };
      f.id = i.id + ':p' + x.id; f.i = i; f.conf = Math.min(0.98, (i.conf || 0.8) + 0.05); return f; }); }
  const scopeSes = (xs) => { const R = P.R; const sid = R && R.q && R.q.se; return new Set(P.ses().map((s) => s.id).filter((id) => !sid || id === sid)); };
  function queue(xs) {
    const seen = new Map(); const pat = {}; const inX = new Set(xs.map((i) => i.id)); const ses = scopeSes(xs);
    const extra = P.uniq((D.nextSteps || []).filter((x) => ses.has(x.se) && !inX.has(x.int) && x.status === 'Open' && existed(x) && relDue(x) <= 0).map((x) => x.int)).map((id) => D.intById[id]).filter(Boolean);
    extra.forEach((i) => promFlags(i).forEach((f) => { const k = i.se + '|' + i.mech + '|promise'; const p = seen.get(k); if (!p || SEV[f.sev][2] < SEV[p.sev][2]) seen.set(k, f); }));
    xs.forEach((i) => { flags(i).forEach((f) => {
      if (f.g === 'quality' || f.g === 'pitch') return; // 19 Nov user: these stay on the tabs and the detail page
      if (PATTERN[f.g] && f.t !== 'Checked in away from the shop') { const k = i.se + '|' + f.g; (pat[k] = pat[k] || []).push(f); return; }
      const k = i.se + '|' + i.mech + '|' + f.g; const p = seen.get(k);
      if (!p || SEV[f.sev][2] < SEV[p.sev][2] || (SEV[f.sev][2] === SEV[p.sev][2] && i.day < p.i.day)) seen.set(k, f); }); });
    Object.entries(pat).forEach(([k, fs]) => { const g = k.split('|')[1]; const tot = xs.filter((i) => i.se === k.split('|')[0] && live(i) && (g !== 'susp' || i.type === 'visit')).length; if (fs.length < PATTERN[g]) return;
      const last = fs.slice().sort((a, b) => a.i.day - b.i.day || b.i.time.localeCompare(a.i.time))[0]; const se = D.seById[last.i.se];
      const T = { pitch: `Recommended Partnr not pitched in ${fs.length} of ${tot}`, quality: `Checklist misses in ${fs.length} of ${tot}`, susp: `${fs.length} drive-by visits` }[g];
      const W = { pitch: `${se.name} skips the recommended Partnr products; latest: ${(D.mechById[last.i.mech] || {}).name}`, quality: `Most missed: ${(() => { const c = {}; fs.forEach((f) => f.w.split(' · ').forEach((x) => (c[x] = (c[x] || 0) + 1))); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0].toLowerCase()).join(', '); })()}`, susp: `Visits under the minimum time; latest ${last.i.dur} min at ${(D.mechById[last.i.mech] || {}).name}` }[g];
      seen.set(k, Object.assign({}, last, { id: k, t: T, w: W, sev: g === 'susp' || fs.length / Math.max(1, tot) >= 0.6 ? 'med' : 'low', pattern: fs.length, nudge: last.nudge })); });
    return [...seen.values()].sort((a, b) => SEV[a.sev][2] - SEV[b.sev][2] || b.val - a.val || a.i.day - b.i.day);
  }
  P.VC = { flags, queue, scoped, inPeriod };
  // 17 Nov comment ("make 12 due today") · 18 Nov audit: sample seed applied once at load (not on first render) — 12 open promises
  // fall due today; the rest of today's move to the next 1–3 days.
  if (!D._vcDue) { D._vcDue = 1; (D.nextSteps || []).filter((x) => x.status === 'Open' && x.dueIn === 0).sort((a, b) => String(a.id).localeCompare(String(b.id))).forEach((x, k) => { if (k >= 12) x.dueIn = 1 + (k % 3); }); }
  // why an expected order didn't come in — from the flag and the customer's objections
  const lostWhy = (f) => f.why || (f.t === 'Order never asked for' ? 'not asked' : (f.i.issues || []).includes('price') ? 'price' : (f.i.issues || []).includes('inventory') ? 'stock' : (f.i.issues || []).includes('competitor') ? 'competitor' : 'will order later');
  const WHYL = { 'not asked': 'the order was never asked for', price: 'a price objection', stock: 'stock problems', competitor: 'a competitor', 'will order later': 'the mec\u2060hanic said they would order later', 'not pitched': 'the recommended Partnr products were not pitched', 'not interested': 'the mec\u2060hanic was not interested' };
  const WHYS = { 'not asked': "doesn't ask for the order", price: 'loses on price', stock: 'hits stock problems', competitor: 'loses to a competitor', 'will order later': "hears 'will order later' and doesn't follow up", 'not pitched': "doesn't pitch the recommended Partnr products", 'not interested': 'mec\u2060hanics say they are not interested' };
  const WHYA = { 'not asked': 'Call and coach the close: always ask “kitna rakh doon?”.', price: 'Share the current offer and margin story.', stock: 'Check stock with the dark store before the visit.', competitor: 'Pitch the Partnr margin and offer.', 'will order later': 'Call those mec\u2060hanics back within 24 h.', 'not pitched': 'Nudge to pitch the recommended Partnr products first.', 'not interested': 'Coach on the opening and the offer.' };
  const nudgeBtn = (ids, label, text) => { const u = P.uniq ? P.uniq(ids) : [...new Set(ids)]; return u.length ? `<button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${u.join(',')}" data-text="${esc(text || '')}">${ic('send', 13)}${label || `Nudge ${P.num(u.length)} SE${u.length === 1 ? '' : 's'}`}</button>` : ''; };
  // 18 Nov audit: one colour threshold set for quality (≥90 green, ≥80 amber, else red); conversion uses the 40% goal (≥40 green, ≥30 amber)
  const CONV_GOAL = 0.4, CONV_WARN = 0.3; // one set for the KPI, pop-ups and Quality card
  const QT = (r) => (r >= 0.9 ? 'pos' : r >= 0.8 ? 'warn' : 'crit');
  const CT = (r) => (r >= CONV_GOAL ? 'pos' : r >= CONV_WARN ? 'warn' : 'crit');
  // 17 Nov comment: every visit and call is recorded — the transcript is a file the CM can download (prototype: toast only)
  P.A.vcTr = () => { P.toast('Transcript downloaded', { icon: 'download' }); return false; };

  /* ---------- page ---------- */
  P.route('interactions', { title: 'Visits & Calls', crumbs: () => [['Field Operations'], ['Visits & Calls']], render });
  const TABS = [['review', 'Needs your attention'], ['visits', 'Visits'], ['calls', 'Calls']];
  const ALIAS = { overview: 'review', issues: 'review', directory: 'visits', all: 'visits', nextsteps: 'visits', promises: 'visits', quality: 'visits', coaching: 'review' };

  function render(R) {
    const tab0 = R.q.tab || 'review'; const tab = TABS.some((t) => t[0] === tab0) ? tab0 : ALIAS[tab0] || 'review';
    let xs = inPeriod(scoped()); const se = R.q.se && D.seById[R.q.se]; if (se) xs = xs.filter((i) => i.se === se.id);
    const Q = queue(xs);
    const live0 = xs.filter(live); const ordL = live0.filter((i) => i.outcome === 'Order placed').length;
    const lost = Q.filter((f) => f.g === 'goal'); const lostV = P.sum(lost, (f) => f.val);
    // 18 Nov audit: every open promise (any creation date) for the SEs in scope; overdue = dueIn < 0
    const seIds = new Set((se ? [se] : P.ses()).map((s) => s.id)); const steps = (D.nextSteps || []).filter((x) => seIds.has(x.se) && existed(x)); // 18 Nov audit 2: as of the period's end
    const openS = steps.filter((x) => x.status === 'Open'); const due = openS.filter((x) => relDue(x) <= 0); const od = due.filter((x) => relDue(x) < 0); const dueT = due.length - od.length;
    const keptN = steps.filter((x) => x.status === 'Done').length; const keptR = keptN + od.length ? keptN / (keptN + od.length) : 1;
    const B = (x) => `<b>${x}</b>`;
    // 18 Nov audit: the AI line gives a reason and one action, per tab
    const why = P.groupBy(lost, lostWhy); const topW = Object.entries(why).sort((a, b) => b[1].length - a[1].length)[0];
    const unlogged = Q.filter((f) => f.g === 'complaint' && /not logged/.test(f.t));
    const V2 = xs.filter((i) => i.type === 'visit' && live(i)).map(checklist), C2 = xs.filter((i) => i.type === 'call' && live(i)).map(checklist);
    const itemR = [['v', VITEMS, V2], ['c', CITEMS, C2]].flatMap(([t, IT, arr]) => ckRates(IT, arr).filter((x) => x[2] != null).map(([k, l, r]) => [t + ':' + k, l, r]));
    const weak = itemR.slice().sort((a, b) => a[2] - b[2])[0];
    const weakSes = weak ? seRates(weak[0], xs).filter((x) => QT(x.r) === 'crit') : [];
    let aiTxt, aiAct = '';
    const tyT = tab === 'visits' ? 'visit' : tab === 'calls' ? 'call' : null;
    if (tyT) {
      const arrT = tyT === 'visit' ? V2 : C2; const rT = (tyT === 'visit' ? VITEMS : CITEMS).map(([k, l]) => { const c = arrT.map((ck) => ck.find((x) => x.k === k)).filter(Boolean); return c.length ? [(tyT === 'visit' ? 'v' : 'c') + ':' + k, l, c.filter((x) => x.ok).length / c.length] : null; }).filter(Boolean);
      const wk = rT.slice().sort((a, b) => a[2] - b[2])[0]; const wkS = wk ? seRates(wk[0], xs).filter((x) => QT(x.r) === 'crit') : []; const odT = od.filter((x) => ((D.intById[x.int] || {}).type || 'visit') === tyT);
      aiTxt = (wk ? `Weakest ${tyT} step is ${B(esc(wk[1].toLowerCase()))} at ${B(P.pct(wk[2]))} ${perL()}${wkS.length ? `, mostly because ${B(P.num(wkS.length))} SEs are under 80% on it` : ''}.` : `No ${tyT}s ${perL()}.`) + (odT.length ? ` ${B(P.num(odT.length))} ${tyT} promise${odT.length === 1 ? ' is' : 's are'} overdue.` : '');
      aiAct = nudgeBtn(wkS.map((x) => x.s.id), wkS.length ? `Nudge the ${P.num(wkS.length)} under 80%` : '', wk ? `Please make “${wk[1].toLowerCase()}” part of every ${tyT}.` : '');
    } else if (tab === 'quality') {
      aiTxt = weak ? `Weakest step is ${B(esc(weak[1].toLowerCase()))} at ${B(P.pct(weak[2]))} ${perL()}${weakSes.length ? `, because ${B(P.num(weakSes.length))} SEs are under 80% on it` : ''}.` : `No visits or calls ${perL()}.`;
      aiAct = nudgeBtn(weakSes.map((x) => x.s.id), weakSes.length ? `Nudge the ${P.num(weakSes.length)} under 80%` : '', weak ? `Please make “${weak[1].toLowerCase()}” part of every visit and call.` : '');
    } else if (tab === 'promises') {
      aiTxt = od.length ? `${B(P.num(od.length))} promises are overdue across ${B(P.num(new Set(od.map((x) => x.se)).size))} SEs, because they were not followed up on the day; ${P.num(dueT)} more are due ${dayW()}. Promises kept: ${B(P.pct(keptR))}.` : `No promises overdue; ${B(P.num(dueT))} due ${dayW()}.`;
      aiAct = nudgeBtn((od.length ? od : due).map((x) => x.se), '', 'You have a mec\u2060hanic promise that is due or overdue. Please complete it today and update the app.');
    } else {
      /* 19 Nov user: one line — what needs attention most and why; few numbers */
      const tw = topW && topW[1]; const tSes = tw ? Object.entries(P.groupBy(tw, (f) => f.i.se)).sort((a, b) => b[1].length - a[1].length).slice(0, 2).map(([id]) => fst(D.seById[id])) : [];
      aiTxt = lost.length ? `Most missed goals ${perL()}: ${B(esc(WHYL[topW[0]]))}, mostly with ${B(esc(tSes.join(' and ')))}. ${esc(WHYA[topW[0]] || '')}`
        : !xs.length && !Q.length ? `No visits or calls recorded ${perL()}.` : Q.length ? `Visit and call goals are on track ${perL()}; ${B(P.num(Q.length))} other items need action.` : `Nothing went wrong in ${P.num(xs.length)} visits and calls ${perL()}.`;
      aiAct = lost.length ? nudgeBtn(tw.map((f) => f.i.se), '', WHYA[topW[0]] ? 'On your recent visits and calls: ' + WHYA[topW[0]] : 'Please follow up today.') : '';
    }
    const ai = `<div class="ds-ai ai-sum vc-ai" role="note">${ic('sparkle', 15)}<span>${aiTxt}</span>${aiAct}${Q.length && tab !== 'review' && tab !== 'quality' ? `<a class="btn xs" href="${P.href({ tab: null })}">See ${P.num(Q.length)}</a>` : ''}</div>`;
    const h = (t) => P.href({ tab: t === 'review' ? null : t, pg: null });
    // 17 Nov user: same KPI style as Customers. 18 Nov audit: the card's ✦ insight (why + "See full breakdown") is the only CTA; the dead cta code was removed.
    const bySe = Object.entries(P.groupBy(lost, (f) => f.i.se)).sort((a, b) => P.sum(b[1], (f) => f.val) - P.sum(a[1], (f) => f.val));
    const top = (() => { const t2 = bySe.slice(0, 2).map(([id]) => D.seById[id]); return t2.length === 2 && fst(t2[0]) === fst(t2[1]) ? t2.map((x) => x.name) : t2.map(fst); })(); const notAsked = lost.filter((f) => f.t === 'Order never asked for').length;
    /* 19 Nov user: four consistent KPIs — x / total, one subtext in status colour (green / amber / red), AI on click names who and why */
    const vk = (o) => `<div role="button" tabindex="0" class="cc5 c5-kpi s3 kpi-ai vc-k" ${o.act ? o.act : o.why && P.kaiKey ? `data-act="kaiOpen" data-k="${P.kaiKey(o.why, o.more)}"` : ''} title="${esc(o.t || '')}"><div class="c5-kh"><span>${o.l}</span><span class="c5-ic">${P.ic(o.icon)}</span></div>
        <div class="c5-hero"><b class="num">${o.val}</b></div><div class="c5-pace vc-kf"><span class="${o.st}">${o.foot}</span></div></div>`;
    const stOf = (r, goal, warn) => (r >= goal ? 'st-g' : r >= warn ? 'st-a' : 'st-r');
    const ptsL = (r, goal) => `${r >= goal ? 'On pace' : 'Behind pace'} · ${P.pct(goal ? r / goal : 0)} of goal`; /* 3 Dec user: the same words as Overview (On pace / Behind pace), and how much of the goal is done */ /* 24 Nov user: no "pts"; the rate and its goal in plain words */ // 23 Nov comment: no percentage in the sub text (goal stays in the tooltip)
    // who is lowest and why (the most common reason in their own visits / calls, from the recordings) + the action
    const whyFor = (rows, ty) => rows.slice(0, 2).map((x) => { const fl = lost.filter((f) => f.i.se === x.s.id && f.i.type === ty); const c = Object.entries(P.groupBy(fl, lostWhy)).sort((a, b) => b[1].length - a[1].length)[0];
      return `<b>${esc(x.s.name)}</b> ${P.pct(x.r)}${c ? `: ${esc(WHYS[c[0]])} (${P.num(c[1].length)} of their ${ty}s). ${esc(WHYA[c[0]])}` : '.'}`; }).join('<br>');
    const visits = live0.filter((i) => i.type === 'visit'); const ordV = visits.filter((i) => i.outcome === 'Order placed').length;
    const vor = visits.length ? ordV / visits.length : 0; const VO = seRates('vo', xs);
    const k1 = { icon: 'cart', more: h('visits'), l: 'Visits that got an order', val: `${P.num(ordV)}<small>/ ${P.num(visits.length)}</small>`, st: visits.length ? stOf(vor, CONV_GOAL, CONV_WARN) : '', foot: visits.length ? ptsL(vor, CONV_GOAL) : 'No visits yet',
      why: VO.length ? `Lowest:<br>${whyFor(VO, 'visit')}` : '', t: 'Visits with the outcome “Order placed” (shop-closed and no-answer visits excluded). Goal 40% is a working assumption.' };
    const calls = live0.filter((i) => i.type === 'call'); const ordC = calls.filter((i) => i.outcome === 'Order placed').length; const cor = calls.length ? ordC / calls.length : 0; const CG = 0.3;
    const CO = seRates('co', xs);
    const k2 = { icon: 'phone', more: h('calls'), l: 'Calls that got an order', val: `${P.num(ordC)}<small>/ ${P.num(calls.length)}</small>`, st: calls.length ? stOf(cor, CG, CG - 0.08) : '', foot: calls.length ? ptsL(cor, CG) : 'No calls yet',
      why: CO.length ? `Lowest:<br>${whyFor(CO, 'call')}` : '', t: 'Connected calls with the outcome “Order placed” (unanswered calls excluded). Goal 30% is a working assumption.' };
    // Beat adherence: planned visits done (today's beat plans of the SEs in scope)
    const bsv = (se ? [se] : P.ses()).flatMap((s) => ((D.beats[s.id] || {}).visits || []).map((v) => ({ s, v })));
    const bDone = bsv.filter((x) => x.v.status === 'done').length; const bDue = bsv.filter((x) => x.v.status === 'done' || x.v.tMin <= (D.nowMin || 0)).length; const bar0 = bDue ? bDone / bDue : 1;
    const skip = Object.entries(P.groupBy(bsv.filter((x) => x.v.status !== 'done' && x.v.tMin <= (D.nowMin || 0)), (x) => x.s.id)).sort((a, b) => b[1].length - a[1].length).slice(0, 2);
    const k3 = { icon: 'route', more: '#/beat', l: 'Beat adherence', val: `${P.num(bDone)}<small>/ ${P.num(bDue)}</small>`, st: stOf(bar0, 0.9, 0.8), foot: bDue ? ptsL(bar0, 0.9) : 'No visits due yet',
      why: skip.length ? `Planned visits done out of those due by now. Most skipped:<br>${skip.map(([id, v]) => `<b>${esc(D.seById[id].name)}</b>: ${P.num(v.length)} planned visits not done. Call to find out why.`).join('<br>')}` : 'Every planned visit due by now is done.', t: 'Planned visits done ÷ planned visits due by now (today’s beat plans). Goal 90% is a working assumption.' };
    // Follow-ups planned: open follow-ups, due today / overdue; click → every follow-up by mechanic
    const fuM = new Set(openS.map((x) => x.mech)).size;
    const k4 = { icon: 'clock', l: 'Follow-ups planned', val: P.num(openS.length), st: od.length ? 'st-r' : dueT ? 'st-a' : 'st-g', foot: od.length ? `Overdue · ${P.num(od.length)} · Due ${dayW()} · ${P.num(dueT)}` : `Due ${dayW()} · ${P.num(dueT)}`,
      act: 'data-act="modal" data-n="vcFu"', t: `Open follow-ups SEs agreed with ${P.num(fuM)} mec\u2060hanics (callbacks, revisits, price lists, samples). Click to see them all.` };
    // 2 Dec user (CM-90): Orders likely missed · visits and calls where the customer showed interest and no order followed, with the ₹ at risk
    const lmV = Q.map((f) => f.val || 0).filter((v) => v > 0);
    const k5 = { icon: 'alert', l: 'Orders likely missed', val: P.num(lmV.length), st: lmV.length ? 'st-a' : 'st-g', foot: lmV.length ? `At risk · ${P.inr(P.sum(lmV, (v) => v))}` : 'Nothing at risk', act: `data-act="go" data-href="${h('review')}"`, t: 'Visits and calls where the customer showed interest but no order followed within 24 hours. ₹ at risk is estimated from the customer’s usual order. Click to open the list.' };
    const kpis = `<div class="c5-row vc-kpis vc-kpis5">${[k1, k2, k3, k5].map(vk).join('')}</div>`;
    const tabs = P.tabs(TABS.map(([id, l]) => ({ id, l, c: id === 'review' ? (Q.length || '') : id === 'promises' ? (od.length || '') : '', tone: id === 'review' || id === 'promises' ? 'crit' : '' })), tab, h);
    const chip = se ? `<div class="vc-fchip">${P.av(se.name, se.photo, 'sm')}<span>Showing <b>${esc(se.name)}</b></span><a href="${P.href({ se: null })}" aria-label="Show all SEs">${ic('x', 13)}</a></div>` : '';
    const body = { review: () => tReview(Q, xs.length, xs), visits: () => tType(xs, steps, 'visit'), calls: () => tType(xs, steps, 'call') }[tab]();
    return `<div class="c5 vc">${chip}${kpis}${ai}${tabs}${body}</div>`; // 19 Nov user: the AI line sits under the KPIs, as on My Team / Beat Plans / Campaigns
  }

  /* ---------- A · Needs action ---------- */
  const TAGL = (f) => ({ lost: f.t === 'Order never asked for' ? 'Not asked' : 'No order', complaint: /not logged/.test(f.t) ? 'Complaint' : 'Complaint', promise: /missed/i.test(f.t) ? 'Promise missed' : 'Promise due', pitch: 'Not pitched', quality: f.t === 'No workshop photo' ? 'No photo' : 'Checklist', susp: f.t === 'Drive-by visit' ? 'Drive-by' : 'Away from shop', goal: 'Goal not met' })[f.g] || f.g;
  const tags = (fs) => { const seen = new Map(); fs.forEach((f) => { const l = TAGL(f); const p = seen.get(l); if (!p || SEV[f.sev][2] < SEV[p][2]) seen.set(l, f.sev); }); return [...seen.entries()].sort((a, b) => SEV[a[1]][2] - SEV[b[1]][2]).map(([l, sv]) => `<span class="vc-tag ${sv === 'high' ? 'crit' : sv === 'med' ? 'warn' : 'mute'}">${esc(l)}</span>`).join(''); };
  const sevTag = (s) => `<span class="vc-tag ${s === 'high' ? 'crit' : s === 'med' ? 'warn' : 'mute'}">${SEV[s][0]}</span>`; // 18 Nov audit: one status-pill style
  const who = (i) => { const s = D.seById[i.se], m = D.mechById[i.mech] || {}; return `<span class="vc-who">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(m.name || '')} · ${esc(shortSt(i.store))}</small></span></span>`; };
  const acts = (f) => `<span class="vc-acts" data-stop="1"><button type="button" class="btn sm icon" data-act="call" data-se="${f.i.se}" title="Call ${esc(fst(D.seById[f.i.se]))}" aria-label="Call SE">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${f.i.se}" data-text="${esc(f.nudge || '')}" title="Send nudge (AI-drafted, you can edit it)" aria-label="Send nudge">${P.ic('send')}</button></span>`; // 17 Nov user: no Review button — the whole row opens the detail
  // 18 Nov audit: no <small> sub-text in table cells — SE and customer are separate columns; store and detail go in tooltips
  const seC = (id) => { const s = D.seById[id]; return `<span class="vc-who" title="${esc(shortSt(s.store))}">${P.av(s.name, s.photo, 'sm')}<b>${esc(s.name)}</b></span>`; };
  const muC = (i) => { const m = D.mechById[i.mech] || {}; return `<span title="${esc(shortSt(i.store))}">${esc(m.name || '—')}</span>`; };
  const whoP = (f) => { const s = D.seById[f.i.se]; return `<span class="vc-who">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><small>Pattern · ${esc(shortSt(f.i.store))}</small></span></span>`; };
  const fRow = (f) => `<div class="vc-r" role="button" tabindex="0" data-act="vcOpen" data-id="${f.i.id}">
      ${f.pattern ? whoP(f) : who(f.i)}
      <span class="vc-w">${f.g === 'goal' ? `<b>Goal: ${esc(GOALL[f.goal])} · not done</b><small>${esc(f.w)}</small>${f.q ? `<q>${esc(f.q)}</q>` : ''}` : `<b>${esc(f.t)}</b>${f.q ? `<q>${esc(f.q)}</q>` : f.w ? `<small>${esc(f.w)}</small>` : ''}`}</span>
      <span class="vc-v">${f.val ? `<b class="num">${P.inr(f.val)}</b>` : '<span class="faint">—</span>'}</span>
      <span class="vc-when">${esc(f.i.type === 'visit' ? 'Visit' : 'Call')} · ${esc(whenL(f.i))}</span>
      ${acts(f)}</div>`;
  /* 17 Nov user: Needs review = the six tiles act as filters over ONE list (no repeated group blocks). Default shows everything,
     most severe and most money at risk first; each row carries a short tag for its issue type. */
  P.A.vcRg = (d) => { S.rg = S.rg === d.v ? 'all' : d.v; const t = P.S.t['vc-rev']; if (t) t.p = 0; };
  /* 19 Nov user: "said they would order later" — one promise-tracker bar (ordered · not due yet · due today · overdue) + the top
     mechanics by value as cards. A promised day comes from the follow-up when one was created, else 1–3 days after the visit/call. */
  function laterRows(xs) {
    return xs.filter((i) => live(i) && ['Interested', 'Follow-up'].includes(i.outcome) && !i.order).map((i) => {
      const ns = (D.nextSteps || []).find((x) => x.int === i.id); const dueIn = ns ? relDue(ns) : Math.floor(rnd(i, 'pd') * 3) - i.day; // promised for the same day or the next 1–2 days
      const st = laterOrder(i) ? 'ord' : dueIn > 0 ? 'nd' : dueIn === 0 ? 'td' : 'od'; return { i, m: D.mechById[i.mech] || {}, s: D.seById[i.se], dueIn, st, val: usualOrder(D.mechById[i.mech]) }; }); }
  const LST = { ord: ['ordered', 'Ordered', 'pos'], nd: ['not due yet', 'Not due yet', 'info'], td: ['due today', 'Due today', 'warn'], od: ['overdue', 'Overdue', 'crit'] };
  P.A.vcLs = (d) => { S.ls = S.ls === d.v ? '' : d.v; };
  /* 20 Nov user: "still not clear about this section". It now answers one question: which promised orders need a push today?
     Three numbers (turned into orders · due today or overdue · coming up), then the promises due now as a short list,
     biggest usual order first, each with the SE who heard the promise and Call / Nudge on that SE. */
  function laterCard(xs) {
    const L = laterRows(xs); if (!L.length) return ''; const c = P.groupBy(L, (x) => x.st); const n = (k) => (c[k] || []).length;
    const now = (c.od || []).concat(c.td || []).sort((a, b) => (a.st === 'od' ? 0 : 1) - (b.st === 'od' ? 0 : 1) || b.val - a.val);
    { const seen = {}; const u = []; now.forEach((x) => { const key = x.i.mech; if (!seen[key]) { seen[key] = 1; u.push(x); } }); now.length = 0; u.forEach((x) => now.push(x)); } // one row per customer
    const ord = c.ord || []; const conv = L.length ? ord.length / L.length : 0; const all = !!S.lsAll;
    const stat = (l, v, sub, cls) => `<div class="vc-ps"><span class="l">${l}</span><b class="num">${v}</b><small class="${cls || ''}">${sub}</small></div>`;
    const dueTxt = (x) => (x.dueIn < 0 ? `${-x.dueIn} day${x.dueIn === -1 ? '' : 's'} overdue` : 'Due today');
    const msg = (x) => `${x.m.name || 'This customer'} said they would order. Please call or visit them today and close the order.`;
    const row = (x) => `<div class="vc-pr"><button type="button" class="vc-prm" data-act="vcOpen" data-id="${x.i.id}"><b>${esc(x.m.name || '—')}</b><small>Told ${esc(x.s.name.split(' ')[0])} on a ${x.i.type === 'visit' ? 'visit' : 'call'} · ${esc(whenL(x.i))}</small></button>
      <span class="vc-prv"><b class="num">${P.inr(x.val)}</b><small>usual order</small></span>
      <span class="vc-pill ${x.st === 'od' ? 'crit' : 'warn'}"><i></i>${esc(dueTxt(x))}</span>
      <span class="vc-prs">${P.av(x.s.name, x.s.photo, 'xs')}<span>${esc(x.s.name)}</span></span>
      <span class="vc-pra" data-stop="1"><button type="button" class="btn xs" data-act="call" data-se="${x.s.id}" title="Call ${esc(x.s.name)}">${ic('phone', 13)}Call SE</button><button type="button" class="btn xs" data-act="modal" data-n="nudge" data-ses="${x.s.id}" data-text="${esc(msg(x))}" title="Nudge ${esc(x.s.name)}">${ic('send', 13)}Nudge SE</button></span></div>`;
    return `<section class="cc5 vc-later vc-later2"><div class="vc-lh"><div><h3>Promised Orders</h3><p>Customers who told an SE on a visit or call that they would order later.</p></div></div>
      <div class="vc-pss">${stat('Turned into orders', `${P.num(ord.length)}<small> / ${P.num(L.length)}</small>`, `${P.pct(conv)} of promises · ${P.inr(P.sum(ord, (x) => x.val))}`, conv >= 0.3 ? 'st-g' : conv >= 0.15 ? 'st-a' : 'st-r')}
        ${stat('Due today or overdue', P.num(now.length), `${P.inr(P.sum(now, (x) => x.val))} in usual orders${n('od') ? ` · ${P.num(n('od'))} overdue` : ''}`, now.length ? 'st-r' : 'st-g')}
        ${stat('Coming up', P.num(n('nd')), 'promised for the next 1–2 days')}</div>
      ${now.length ? `<div class="vc-plh"><b>Push these today</b><span>Biggest usual order first</span></div><div class="vc-pl">${(all ? now : now.slice(0, 5)).map(row).join('')}</div>${now.length > 5 ? `<button type="button" class="cc-va vc-pall" data-act="vcLsAll">${all ? 'Show fewer' : `View all ${P.num(now.length)}`}</button>` : ''}` : `<p class="vc-pnone">Nothing is due today. ${P.num(n('nd'))} promises come due in the next 1–2 days.</p>`}</section>`;
  }
  P.A.vcLsAll = () => { S.lsAll = !S.lsAll; };
  /* 19 Nov user: Needs action table — Activity · SE · Mechanic · Issue · What went wrong · When (date, time under it); filters for
     Issue and Activity next to search; the first page mixes the issue types; no red numbers; the whole row opens the detail. */
  P.C.vcQi = (v) => { S.qi = v; const t = P.S.t['vc-rev']; if (t) t.p = 0; };
  P.C.vcQa = (v) => { S.qa = v; const t = P.S.t['vc-rev']; if (t) t.p = 0; };
  const mix = (L) => { const by = GRP.map(([g]) => L.filter((f) => f.g === g)); const out = []; let k = 0; while (out.length < L.length) { by.forEach((a) => { if (a[k]) out.push(a[k]); }); k++; } return out; };
  function tReview(Q, n, xs) {
    if (!Q.length && !n) return `<section class="cc5 vc-card">${P.empty('No data for this period', 'No visits or calls were recorded ' + perL() + '.', 'calendar')}</section>`;
    const by = P.groupBy(Q, (f) => f.g);
    const strip = `<div class="vc-gs">${GRP.map(([g, l, icn]) => { const L = by[g] || []; const hi = L.some((f) => f.sev === 'high');
      return `<button type="button" class="vc-gt${hi ? ' vc-gt-alert' : ''}" data-act="modal" data-n="vcGroup" data-g="${g}"><span class="vc-gtop"><span class="vc-gl">${esc(l)}</span><span class="vc-gi">${ic(icn, 16)}</span></span><span class="vc-gb"><b class="num">${P.num(L.length)}</b></span></button>`; }).join('')}</div>`;
    if (!Q.length) return `${strip}<section class="cc5 vc-card">${P.empty('Nothing needs action', 'Every visit and call in this period looks fine.', 'check')}</section>`;
    const qi = GRP.some(([g]) => g === S.qi) ? S.qi : 'all', qa = ['visit', 'call'].includes(S.qa) ? S.qa : 'all';
    const rows = mix(Q.filter((f) => (qi === 'all' || f.g === qi) && (qa === 'all' || f.i.type === qa)));
    const GTAG = { goal: 'Goal not met', complaint: 'Complaint', promise: 'Follow-up', susp: 'Suspicious' };
    const GTN = { goal: 'warn', complaint: 'crit', promise: 'info', susp: 'mute' };
    const sel = (ch, v, opts, l) => P.ddF('vc-' + ch, l, opts.map(([k, t]) => [k, t, '']), v, ch, { on: v !== 'all' }); // 20 Nov user: system filter dropdowns
    const tools = sel('vcQi', qi, [['all', 'All issues']].concat(GRP.map(([g, l]) => [g, l])), 'Issue') + sel('vcQa', qa, [['all', 'Visits and calls'], ['visit', 'Visits'], ['call', 'Calls']], 'Activity');
    const dayL = (i) => (i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : '2 days ago');
    const tbl = P.table({ id: 'vc-rev', rows, select: false, noCols: true, noun: 'items', pageSize: 10, export: false, tools, search: (f) => [D.seById[f.i.se].name, (D.mechById[f.i.mech] || {}).name, f.t, f.w, f.q].join(' '), ph: 'Search SE, mec⁠hanic or issue',
      rowAct: { act: 'vcOpen', args: (f) => ({ id: f.i.id }) },
      cols: [
        { k: 'ty', l: 'Activity', w: '96px', v: (f) => f.i.type, r: (f) => `<span class="vc-act ${f.i.type}">${ic(f.i.type === 'visit' ? 'pin' : 'phone', 13)}${f.i.type === 'visit' ? 'Visit' : 'Call'}</span>` },
        { k: 'who', l: 'SE', w: '16%', v: (f) => D.seById[f.i.se].name, r: (f) => seC(f.i.se) },
        { k: 'mu', l: 'Mec⁠hanic', w: '15%', v: (f) => (f.pattern ? '' : (D.mechById[f.i.mech] || {}).name || ''), r: (f) => (f.pattern ? `<span class="faint" title="A repeated pattern across this SE's visits and calls">Several</span>` : muC(f.i)) },
        { k: 'iss', l: 'Issue', w: '128px', v: (f) => f.g, r: (f) => `<span class="vc-pill ${GTN[f.g]}"><i></i>${GTAG[f.g]}</span>` },
        { k: 'what', l: 'What went wrong', v: (f) => SEV[f.sev][2], r: (f) => `<div class="vc-w" title="${esc(f.w || '')}"><b>${esc(f.g === 'goal' ? `${GOALL[f.goal]}: ${f.w}` : f.t)}</b>${f.q ? `<q>${esc(f.q)}</q>` : ''}</div>` },
        { k: 'val', l: 'At risk', num: 1, w: '96px', v: (f) => f.val, r: (f) => (f.val ? `<b class="num">${P.inr(f.val)}</b>` : '<span class="faint">—</span>') },
        { k: 'when', l: 'When', w: '104px', v: (f) => f.i.day * 1e4 - +f.i.time.replace(':', ''), r: (f) => `<span class="vc-when2"><b>${dayL(f.i)}</b><small>${esc(f.i.time)}</small></span>` },
        { k: 'a', l: '', w: '96px', nosort: 1, r: acts },
      ] });
    return `${strip}<section class="cc5 vc-card vc-rev"><div class="vc-ch"><h3>Needs your attention</h3></div>${tbl}</section>`;
  }
  P.modals.vcGroup = (m) => { const R = P.R; let xs = inPeriod(scoped()); if (R.q.se) xs = xs.filter((i) => i.se === R.q.se);
    const L = queue(xs).filter((f) => f.g === m.g); const g = GRP.find((x) => x[0] === m.g) || GRP[0];
    const bySe = Object.entries(P.groupBy(L, (f) => f.i.se)).sort((a, b) => b[1].length - a[1].length)[0]; const v = P.sum(L, (f) => f.val);
    const cz = (() => { if (!L.length) return ''; const c = Object.entries(P.groupBy(L, (f) => (m.g === 'goal' ? WHYL[lostWhy(f)] : f.t.replace(/ · .*/, '').replace(/ in \d+ of \d+$/, '').toLowerCase()))).sort((a, b) => b[1].length - a[1].length)[0]; return `Main cause: <b>${esc(c[0])}</b> (${P.num(c[1].length)} of ${P.num(L.length)}). `; })();
    const red = P.uniq(L.filter((f) => f.sev !== 'low').map((f) => f.i.se));
    const line = L.length ? `${cz}${v ? `<b>${P.inr(v)}</b> at risk · ` : ''}<b>${P.num(L.filter((f) => f.sev === 'high').length)}</b> high${bySe && bySe[1].length >= 2 ? ` · <b>${esc(D.seById[bySe[0]].name)}</b> has ${P.num(bySe[1].length)}` : ''}.` : '';
    const act = nudgeBtn(red.length ? red : L.map((f) => f.i.se), 'Nudge all', (L[0] || {}).nudge ? 'Please act on the mec\u2060hanic issue flagged on your visit or call today.' : '');
    // 24 Nov user: a table (SE · customer · issue · reason · at risk · when), the AI line says the main cause and the action only
    const cz2 = (() => { if (!L.length) return ''; const c = Object.entries(P.groupBy(L, (f) => (m.g === 'goal' ? WHYL[lostWhy(f)] : f.t.replace(/ · .*/, '').replace(/ in \d+ of \d+$/, '').toLowerCase()))).sort((a, b) => b[1].length - a[1].length)[0]; return c[0]; })();
    const line2 = L.length ? (m.g === 'goal' ? `Most were missed because <b>${esc(cz2)}</b>. Start with the SEs at the top.` : `Most common: <b>${esc(cz2)}</b>. Start with the SEs at the top.`) : ''; void line;
    const rows = L.map((f) => `<tr class="click" data-act="vcOpen" data-id="${f.i.id}"><td><span class="vc-who">${P.av(D.seById[f.i.se].name, D.seById[f.i.se].photo, 'sm')}<b>${esc(D.seById[f.i.se].name)}</b></span></td><td>${esc((D.mechById[f.i.mech] || {}).name || '')}</td><td><b>${esc(f.g === 'goal' ? GOALL[f.goal] : f.t.replace(/ · .*/, ''))}</b></td><td>${esc(f.g === 'goal' ? f.w : (f.w || ''))}</td><td class="num">${f.val ? `<b>${P.inr(f.val)}</b>` : '<span class="faint">—</span>'}</td><td>${esc(f.i.type === 'visit' ? 'Visit' : 'Call')}<small class="vc-ago">${f.i.day === 0 ? 'Today' : `${f.i.day} day${f.i.day === 1 ? '' : 's'} ago`}</small></td><td class="act">${acts(f)}</td></tr>`).join('');
    return { wide: 1, title: g[1],
      body: `<div class="vc-pop vc-pop2">${line2 ? `<div class="ds-ai ai-sum" role="note">${ic('sparkle', 15)}<span>${line2}</span>${act}</div>` : ''}${L.length ? `<div class="vc-ptw"><table class="vc-ptb"><thead><tr><th>SE</th><th>Customer</th><th>${m.g === 'goal' ? 'Goal' : 'Issue'}</th><th>Reason</th><th class="num">At risk</th><th>When</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : P.empty('Nothing here', '', 'check')}</div>` }; };

  /* 19 Nov user: Follow-ups planned → every open follow-up, by mechanic: SE, what was agreed, due, status; Call / Nudge */
  P.modals.vcFu = () => { const R = P.R; const seIds = new Set((R.q.se ? [D.seById[R.q.se]] : P.ses()).map((s) => s.id));
    const L = (D.nextSteps || []).filter((x) => seIds.has(x.se) && existed(x) && x.status === 'Open').sort((a, b) => relDue(a) - relDue(b));
    const st = (x) => { const d = relDue(x); return d < 0 ? ['crit', `${-d} day${d === -1 ? '' : 's'} overdue`] : d === 0 ? ['warn', `Due ${dayW()}`] : ['info', d === 1 ? 'Tomorrow' : `In ${d} days`]; };
    // 1 Dec user: not all 257 · only what needs the CM (overdue and due today), at most 20, the rest on the Visits tab
    const ALL = L.length; const due = L.filter((x) => relDue(x) <= 0); const od = due.filter((x) => relDue(x) < 0).length; const L20 = due.slice(0, 20);
    const rows = L20.map((x) => { const s = D.seById[x.se], m = D.mechById[x.mech] || {}; const [tn, tl] = st(x);
      return `<tr class="click" data-act="vcOpen" data-id="${x.int}"><td><b>${esc(m.name || '—')}</b></td><td><span class="vc-who">${P.av(s.name, s.photo, 'sm')}<b>${esc(s.name)}</b></span></td><td>${esc(x.text)}</td><td><span class="vc-pill ${tn}"><i></i>${esc(tl)}</span></td>
        <td data-stop="1"><span class="vc-acts"><button type="button" class="btn sm icon" data-act="call" data-se="${s.id}" title="Call ${esc(fst(s))}" aria-label="Call SE">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(`Hi ${fst(s)}, your follow-up with ${m.name}: “${x.text}”. Please do it ${relDue(x) <= 0 ? 'today' : 'on time'}.`)}" aria-label="Send nudge">${P.ic('send')}</button></span></td></tr>`; }).join('');
    return { wide: 1, title: `Follow-ups due · ${P.num(due.length)}`, sub: `${P.num(od)} overdue · ${P.num(due.length - od)} due ${dayW().toLowerCase()} · ${P.num(ALL)} planned in all`,
      body: due.length ? `<div class="tscroll vc-fu"><table class="t"><thead><tr><th>Mec\u2060hanic</th><th>SE</th><th>Follow-up</th><th>When</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : P.empty('Nothing overdue or due today', `${P.num(ALL)} follow-ups are planned for later days.`, 'check'),
      foot: due.length > 20 || ALL > due.length ? `<span class="sp"></span><a class="btn" href="#/interactions?tab=visits">View All</a>` : '' }; };

  /* ---------- B · All visits & calls ---------- */
  // 17 Nov comment: a visit with a workshop photo has been done — show it as Completed, never "In progress"
  const outL = (i) => (i.outcome === 'In progress' && i.type === 'visit' && photo(i) ? 'Completed' : i.outcome);
  const OUTT = { 'Order placed': 'pos', Interested: 'info', 'Follow-up': 'info', 'In progress': 'info', Completed: 'pos', 'Not interested': 'crit', 'No answer': '', 'Shop closed': '' };
  P.A.vcTy = (d) => { S.ty = d.v; };
  // 18 Nov audit: simple filters on All visits & calls — SE, dark store, outcome, flagged only (select → P.C change handler)
  ['out', 'fg', 'se', 'st'].forEach((k) => { P.C['vcF_' + k] = (v) => P.C.vcF(v, { dataset: { k } }); });
  P.C.vcF = (v, el) => { S.fl[el.dataset.k] = el.type === 'checkbox' ? (v ? 1 : '') : v; ['vc-all', 'vc-visit', 'vc-call'].forEach((id) => { const t = P.S.t[id]; if (t) t.p = 0; }); };
  function tAll(xs0) {
    const ty = ['visit', 'call'].includes(S.ty) ? S.ty : 'all'; const fl = S.fl;
    const xs = xs0.filter((i) => (ty === 'all' || i.type === ty) && (!fl.se || i.se === fl.se) && (!fl.st || i.store === fl.st) && (!fl.out || outL(i) === fl.out) && (!fl.fg || flags(i).length));
    const sel = (k, l, opts) => P.ddF('vc-f' + k, l, [['', 'All', '']].concat(opts.map(([v, x]) => [v, x, ''])), fl[k] || '', 'vcF_' + k, { on: !!fl[k] }); // 20 Nov user: system filter dropdowns
    const seO = P.uniq(xs0.map((i) => i.se)).map((id) => [id, D.seById[id].name]).sort((a, b) => a[1].localeCompare(b[1]));
    const stO = P.uniq(xs0.map((i) => i.store)).map((id) => [id, shortSt(id)]).sort((a, b) => a[1].localeCompare(b[1]));
    const ouO = P.uniq(xs0.map(outL)).map((o) => [o, o]);
    const fbar = `<div class="vc-flt">${sel('se', 'SE', seO)}${sel('st', 'Dark store', stO)}${sel('out', 'Outcome', ouO)}<label class="vc-fc"><input type="checkbox" data-ch="vcF" data-k="fg" ${fl.fg ? 'checked' : ''}> Flagged only</label></div>`;
    const rows = xs.slice().sort((a, b) => (a.outcome === 'In progress') - (b.outcome === 'In progress') || a.day - b.day || b.time.localeCompare(a.time)); // 17 Nov user: finished visits and calls (with outcomes and orders) first; in-progress ones last
    const tbl = P.table({ id: 'vc-all', rows, select: false, noCols: true, noun: 'visits and calls', pageSize: 25, export: false,
      search: (i) => [D.seById[i.se].name, (D.mechById[i.mech] || {}).name, i.outcome, i.id].join(' '), ph: 'Search SE, mec\u2060hanic or outcome',
      rowAct: { act: 'vcOpen', args: (i) => ({ id: i.id }) },
      cols: [
        { k: 'when', l: 'When', w: '130px', v: (i) => i.day * 1e4 - +i.time.replace(':', ''), r: (i) => `<span class="num">${esc(whenL(i))}</span>` },
        { k: 'se', l: 'SE', v: (i) => D.seById[i.se].name, r: (i) => seC(i.se) },
        { k: 'mu', l: 'Mec\u2060hanic', v: (i) => (D.mechById[i.mech] || {}).name || '', r: muC },
        ...(ty === 'call' ? [] : [{ k: 'ph', l: 'Photo', w: '84px', nosort: 1, r: (i) => { if (i.type === 'call') return '<span class="vc-nn" title="Calls don’t need a workshop photo">Not needed</span>'; const ph = photo(i); return ph ? `<img class="vc-th" src="assets/workshop-1.jpg" alt="" style="object-position:${ph.pos}">` : ph === false ? '<span class="vc-thn" title="No photo taken">' + ic('x', 12) + '</span>' : '<span class="faint">—</span>'; } }]),
        { k: 'type', l: 'Type', w: '110px', v: (i) => i.type, r: (i) => `${i.type === 'visit' ? 'Visit' : 'Call'} · <span class="num">${i.dur} min</span>` },
        { k: 'out', l: 'Outcome', w: '18%', v: (i) => outL(i), r: (i) => `<span class="pill ${OUTT[outL(i)] || ''}">${esc(outL(i))}</span>` },
        { k: 'ord', l: 'Order', num: 1, w: '110px', v: (i) => (i.order && D.orderById[i.order] ? D.orderById[i.order].amount : 0), r: (i) => (i.order && D.orderById[i.order] ? P.inr(D.orderById[i.order].amount) : '<span class="faint">—</span>') },
        { k: 'fl', l: ty === 'call' ? 'AI flags on this call' : ty === 'visit' ? 'AI flags on this visit' : 'AI flags', w: '240px', v: (i) => flags(i).length, r: (i) => { const f = flags(i); if (!f.length) return '<span class="vc-tag ok">Fine</span>'; return `<span class="vc-tags">${tags(f)}</span>`; } },
      ] });
    P.css('.app .vc .vc-flt{justify-content:flex-end!important;gap:8px!important}.app .vc .vc-flt>.vc-fs{display:inline-flex!important;flex:none!important;width:auto!important;min-width:0!important;margin:0!important}.app .vc .vc-flt>.vc-fs select{field-sizing:content;width:auto!important;min-width:0!important;max-width:240px;padding-right:32px!important}.app .vc .vc-flt>.vc-fc{flex:none!important;margin:0!important}.vc-nn{font-size:12px;color:#8a93a8;white-space:nowrap}');
    return `<section class="cc5 vc-card"><div class="vc-ch"><h3>All visits & calls</h3><div class="vc-chr">${P.pills([['all', 'All'], ['visit', 'Visits'], ['call', 'Calls']], ty, (id) => `data-act="vcTy" data-v="${id}"`)}</div></div>${fbar}${tbl}</section>`;
  }

  /* ---------- C · Promises & follow-ups (CM-72) ---------- */
  const pst = (x) => (x.status === 'Done' ? ['Kept', 'pos', 3] : x.dueIn < 0 ? [`Missed · ${-x.dueIn} d`, 'crit', 0] : x.dueIn === 0 ? ['Due today', 'warn', 1] : [x.dueIn === 1 ? 'Due tomorrow' : `Due in ${x.dueIn} d`, 'info', 2]);
  const dueL = (n) => (n < 0 ? (n === -1 ? '1 d overdue' : -n + ' d overdue') : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days');
  P.A.vcPf = (d) => { S.pf = d.v; };
  function tPromises(steps) {
    const PF = [['all', 'All open'], ['missed', 'Missed'], ['today', 'Due today']]; // 17 Nov user: no Kept filter — the CM only acts on open promises
    const fn = { all: () => true, missed: (x) => x.dueIn < 0, today: (x) => x.dueIn === 0 }[S.pf] || (() => true);
    const rows = steps.filter((x) => x.status !== 'Done').filter(fn).sort((a, b) => pst(a)[2] - pst(b)[2] || a.dueIn - b.dueIn);
    const kept = steps.filter((x) => x.status === 'Done').length, closed = steps.filter((x) => x.status === 'Done' || x.dueIn < 0).length;
    const tbl = P.table({ id: 'vc-prom', rows, select: false, noCols: true, noun: 'promises', pageSize: 25, export: false, search: (x) => [x.text, D.seById[x.se].name, (D.mechById[x.mech] || {}).name].join(' '), ph: 'Search promise, SE or mec\u2060hanic',
      rowAct: { act: 'vcOpen', args: (x) => ({ id: x.int }) },
      cols: [
        { k: 't', l: 'Promise', v: (x) => x.text, r: (x) => `<b title="${x.source === 'AI' ? 'Picked up by AI from the recording' : 'Logged by the SE'}">${esc(x.text)}</b>` },
        { k: 'se', l: 'SE', v: (x) => D.seById[x.se].name, r: (x) => seC(x.se) },
        { k: 'mu', l: 'Mec\u2060hanic', v: (x) => (D.mechById[x.mech] || {}).name || '', r: (x) => muC(D.intById[x.int] || { mech: x.mech, store: x.store }) },
        { k: 'st', l: 'Status', w: '150px', v: (x) => x.dueIn, r: (x) => `<span class="vc-tag ${pst(x)[1]}">${esc(pst(x)[0])}</span>` },
        { k: 'a', l: '', w: '96px', nosort: 1, r: (x) => (x.status === 'Done' ? '' : `<span class="vc-acts" data-stop="1"><button type="button" class="btn sm icon" data-act="call" data-se="${x.se}" title="Call SE" aria-label="Call SE">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${x.se}" data-text="${esc(`Hi ${fst(D.seById[x.se])}, you promised ${(D.mechById[x.mech] || {}).name || 'the mec\u2060hanic'}: “${x.text}”. ${x.dueIn < 0 ? 'It is overdue' : 'It is due'} — please do it today.`)}" title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button></span>`) },
      ] });
    return `<section class="cc5 vc-card"><div class="vc-ch"><h3>Promises & follow-ups</h3><div class="vc-chr">${P.pills(PF, S.pf, (id) => `data-act="vcPf" data-v="${id}"`)}</div></div>
      ${closed ? `<div class="ds-ai ai-sum vc-kept vc-kept-ai" role="note">${ic('sparkle', 15)}<span><b class="num">${P.pct(kept / closed)}</b> of promises that fell due were kept${closed - kept ? `; <b class="num">${P.num(closed - kept)}</b> were missed because the SEs did not follow up in time, so nudge them to close them today` : ''}</span></div>` : ''}${tbl}</section>`;
  }

  /* ---------- D · Quality & conversion (CM-32, 84, 71, 82) ----------
     17 Nov user: every metric row opens a centred pop-up of SEs grouped into doing it / partly / not doing it; lists show the bottom 4
     with "View all". The live-prompt and drive-by mini tiles were removed (drive-bys live in Needs review › Suspicious visits). */
  const bar = (v) => (P.ccx && P.ccx.simpleBar ? P.ccx.simpleBar({ v, title: P.pct(v) }) : '');
  const VITEMS = [['greet', 'Greeted, checked last order'], ['pitch', 'Pitched recommended Partnr'], ['offer', 'Mentioned the offer'], ['obj', 'Handled objections'], ['ask', 'Asked for the order'], ['next', 'Agreed a next step']];
  const CITEMS = [['intro', 'Introduced self and purpose'], ['need', 'Asked about needs or stock'], ['offer', 'Mentioned the offer'], ['ask', 'Asked for the order'], ['next', 'Clear next step']];
  const qxs = () => { let xs = inPeriod(scoped()); const R = P.R; if (R && R.q.se) xs = xs.filter((i) => i.se === R.q.se); return xs; };
  // per-SE rate for one metric: k = 'v:<item>' | 'c:<item>' | 'vo' | 'rp' | 'ro'
  function seRates(k, xs) {
    const live2 = xs.filter(live); const by = P.groupBy(live2, (i) => i.se);
    return Object.entries(by).map(([id, is]) => {
      if (k === 'co') { const cs = is.filter((i) => i.type === 'call'); return cs.length ? { s: D.seById[id], r: cs.filter((i) => i.outcome === 'Order placed').length / cs.length, n: cs.length, unit: 'calls' } : null; }
      if (k === 'vo') { const vs = is.filter((i) => i.type === 'visit'); return vs.length ? { s: D.seById[id], r: vs.filter((i) => i.outcome === 'Order placed').length / vs.length, n: vs.length, unit: 'visits' } : null; } // 18 Nov audit 2: visits only, same as the KPI
      if (k === 'rp' || k === 'ro') { const r = is.map(reco); const a = P.sum(r, (x) => x.items.length), p = P.sum(r, (x) => x.items.filter((t) => t.p).length), o = P.sum(r, (x) => x.items.filter((t) => t.got).length);
        return k === 'rp' ? (a ? { s: D.seById[id], r: p / a, n: a, unit: 'recommendations' } : null) : (p ? { s: D.seById[id], r: o / p, n: p, unit: 'pitched' } : null); }
      const [t, item] = k.split(':'); const c = is.filter((i) => i.type === (t === 'v' ? 'visit' : 'call')).map((i) => checklist(i).find((x) => x.k === item)).filter(Boolean);
      return c.length ? { s: D.seById[id], r: c.filter((x) => x.ok).length / c.length, n: c.length, unit: t === 'v' ? 'visits' : 'calls', off: item === 'offer' ? missOff(is.filter((i) => i.type === (t === 'v' ? 'visit' : 'call'))) : null } : null;
    }).filter(Boolean).sort((a, b) => a.r - b.r);
  }
  const MLAB = (k) => { if (k === 'co') return 'Calls that got an order'; if (k === 'vo') return 'Visits that got an order'; if (k === 'rp') return 'Pitch the recommended products'; if (k === 'ro') return 'Get orders from recommended products'; const [t, it] = k.split(':'); return ((t === 'v' ? VITEMS : CITEMS).find((x) => x[0] === it) || [0, it])[1]; };
  const bands = (k) => (k === 'vo' || k === 'co' || k === 'ro' ? [['40% or more', (r) => CT(r) === 'pos', 'pos'], ['30–39%', (r) => CT(r) === 'warn', 'warn'], ['Under 30%', (r) => CT(r) === 'crit', 'crit']] : [['Doing it (90%+)', (r) => QT(r) === 'pos', 'pos'], ['Partly (80–89%)', (r) => QT(r) === 'warn', 'warn'], ['Not doing it (under 80%)', (r) => QT(r) === 'crit', 'crit']]); // 18 Nov audit: absolute thresholds
  /* 21 Dec user: "mention which offer they did not mention" · each customer has one live offer to hear: win-back if they stopped
     ordering, first order if they never bought, Partnr Switch if they buy another brand's oil, else brakes or reorder reward by city (sample rule; names from Campaigns › offers) */
  const OFFN = { wb: 'Win-back: 7% off', first: 'First order: ₹100 off on ₹1,200+', psw: 'Partnr Switch: 5% off on 2 packs', brk: 'Brakes: ₹150 off on ₹1,500+', rpt: 'Reorder reward: 2% back on ₹2,000+' };
  const offerOf = (i) => { const m = D.mechById[i.mech] || {}; return OFFN[m.lastOrderDays == null ? 'first' : m.winback || m.lastOrderDays > 30 ? 'wb' : m.opp === 'partnr_switch' ? 'psw' : ['GGN', 'FBD'].includes(m.city) ? 'brk' : 'rpt']; };
  const isOff = (k) => /:offer$/.test(k);
  const missOff = (is) => Object.entries(P.groupBy(is.filter((i) => checklist(i).some((c) => c.k === 'offer' && !c.ok)), offerOf)).map(([o, xs]) => [o, xs.length]).sort((a, b) => b[1] - a[1]);
  const offLine = (x) => (x.off && x.off.length ? `<div class="vc-ofl"><span>Not mentioned:</span>${x.off.map(([o, n]) => `<span class="o"><b>${esc(o)}</b> in ${P.num(n)} ${n === 1 ? x.unit.replace(/s$/, '') : x.unit}</span>`).join('')}</div>` : '');
  const offTxt = (x) => `Hi ${fst(x.s)}, you skipped the “${x.off[0][0]}” offer in ${x.off[0][1]} ${x.off[0][1] === 1 ? x.unit.replace(/s$/, '') : x.unit}. Please mention it every time.`;
  const seRow = (x, tone, k) => `<div class="vc-ser"><span class="vc-who">${P.av(x.s.name, x.s.photo, 'sm')}<span><b>${esc(x.s.name)}</b><small>${esc(shortSt(x.s.store))} · ${P.num(x.n)} ${x.unit}</small></span></span><span class="b">${bar(x.r)}</span><b class="num ${tone === 'crit' ? 'neg' : tone === 'pos' ? 'pos' : ''}">${P.pct(x.r)}</b>
      <span class="vc-acts" data-stop="1">${tone === 'pos' ? '' : `<button type="button" class="btn sm icon" data-act="call" data-se="${x.s.id}" title="Call ${esc(fst(x.s))}" aria-label="Call">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${x.s.id}" data-text="${esc(x.off && x.off.length ? offTxt(x) : `Hi ${fst(x.s)}, “${MLAB(k).toLowerCase()}” is at ${P.pct(x.r)} for you. Please make it part of every ${x.unit === 'calls' ? 'call' : 'visit'}.`)}" title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button>`}</span>${offLine(x)}</div>`;
  P.modals.vcSes = (m) => {
    const xs = qxs().filter((i) => !m.t || i.type === m.t); const L = seRates(m.k, xs); const all = xs.filter(live);
    const allV = all.filter((i) => i.type === (m.k === 'co' ? 'call' : 'visit')); const team = m.k === 'vo' || m.k === 'co' ? (allV.length ? allV.filter((i) => i.outcome === 'Order placed').length / allV.length : 0) : L.length ? P.sum(L, (x) => x.r * x.n) / Math.max(1, P.sum(L, (x) => x.n)) : 0;
    const B = bands(m.k); const groups = B.map(([l, f, tone]) => [l, L.filter((x) => f(x.r)), tone]);
    const bad = groups[2][1], mid = groups[1][1];
    const conv = m.k === 'vo' || m.k === 'co' || m.k === 'ro';
    const OT = isOff(m.k) ? missOff(xs.filter((i) => live(i) && bad.some((x) => x.s.id === i.se) && i.type === (m.k[0] === 'v' ? 'visit' : 'call')))[0] : null;
    const line = `<b>${P.num(groups[0][1].length)}</b> of ${P.num(L.length)} SEs ${conv ? 'convert at 40% or more' : 'do this 90%+ of the time'}${bad.length ? ` · <b>${P.num(bad.length)}</b> ${conv ? 'are under 30%' : 'are under 80%'}, lowest <b>${esc(bad[0].s.name)}</b> at ${P.pct(bad[0].r)} — ${conv ? 'most often the order isn’t asked for or a price objection goes unhandled' : OT ? `the offer they skip most is <b>${esc(OT[0])}</b>` : 'usually the step is skipped when the visit is short'}` : ''}.`;
    const act = nudgeBtn(bad.map((x) => x.s.id), `Nudge the ${P.num(bad.length)} in the red band`, OT ? `The “${OT[0]}” offer is being missed. Please mention it to every customer it applies to.` : `“${MLAB(m.k)}” is below where it should be for you. Please make it part of every visit and call.`);
    return { wide: 1, title: esc(MLAB(m.k)), sub: `Team ${P.pct(team)} · ${perL()}`,
      body: `<div class="vc-pop"><div class="ds-ai ai-sum" role="note">${ic('sparkle', 15)}<span>${line}</span>${act}</div>${groups.filter((g) => g[1].length).sort((a, b) => ({ crit: 0, warn: 1, pos: 2 })[a[2]] - ({ crit: 0, warn: 1, pos: 2 })[b[2]]).map(([l, xs2, tone]) => `<div class="vc-g"><div class="vc-gh"><b><span class="vc-tag ${tone}">${esc(l)}</span></b><span>${P.num(xs2.length)} SEs</span></div>${xs2.map((x) => seRow(x, tone, m.k)).join('')}</div>`).join('')}</div>` };
  };
  // 18 Nov audit 2: one checklist % everywhere — share done per step, then the plain average of the steps
  const ckRates = (items, arr) => items.map(([k, l]) => { const c = arr.map((ck) => ck.find((x) => x.k === k)).filter(Boolean); return [k, l, c.length ? c.filter((x) => x.ok).length / c.length : null]; });
  const ckAvg = (rs) => { const v = rs.filter((x) => x[2] != null); return v.length ? P.sum(v, (x) => x[2]) / v.length : 1; };
  function rateRows(items, arr, t) {
    return ckRates(items, arr).map(([k, l, r0]) => { const r = r0 == null ? 0 : r0;
      const tn = QT(r); return `<div class="vc-qr" role="button" tabindex="0" data-act="modal" data-n="vcSes" data-k="${t}:${k}" title="See which SEs do this · green 90%+, amber 80–89%, red under 80%"><span class="l">${esc(l)}</span><span class="b vc-b-${tn}">${bar(r)}</span>${TP(r, 0.9)}${ic('right', 14)}</div>`; }).join('');
  }
  const bottom = (L, k, fmt, tone) => `<div class="vc-sl"><div class="vc-slh"><span>Bottom 4</span><button type="button" class="vc-all" data-act="modal" data-n="vcSes" data-k="${k}">View all ${P.num(L.length)}</button></div>${L.slice(0, 4).map((x) => { const tn = tone(x.r); return `<div class="vc-slr" role="button" tabindex="0" data-act="modal" data-n="vcSes" data-k="${k}"><span>${P.av(x.s.name, x.s.photo, 'sm')}<b>${esc(x.s.name)}</b></span><span class="b vc-b-${tn}">${bar(x.r)}</span><span class="num vc-n-${tn}">${fmt(x)}</span></div>`; }).join('')}</div>`;
  const tnR = QT; // 18 Nov audit: same ≥90 / ≥80 set everywhere
  function tQuality(xs) {
    const V = xs.filter((i) => i.type === 'visit' && live(i)), C = xs.filter((i) => i.type === 'call' && live(i));
    const visitQ = `<section class="cc5 s6 vc-card"><div class="vc-ch"><h3>Visit checklist</h3><span class="muted small">Visits · ${P.num(V.length)}</span></div>${V.length ? rateRows(VITEMS, V.map(checklist), 'v') : P.empty('No visits', '', 'pin')}</section>`;
    const callQ = `<section class="cc5 s6 vc-card"><div class="vc-ch"><h3>Call SOP</h3><span class="muted small">Calls · ${P.num(C.length)}</span></div>${C.length ? rateRows(CITEMS, C.map(checklist), 'c') : P.empty('No calls', '', 'phone')}</section>`;
    // recommended products: who pitches them, who turns them into orders
    const RP = seRates('rp', xs), RO = seRates('ro', xs);
    const items = xs.filter(live).map(reco); const nR = P.sum(items, (r) => r.items.length), nP = P.sum(items, (r) => r.items.filter((t) => t.p).length), nO = P.sum(items, (r) => r.items.filter((t) => t.got).length);
    const pitchers = RP.filter((x) => x.r >= 0.9).length, sellers = RO.filter((x) => CT(x.r) === 'pos').length; // 18 Nov audit: absolute — 40%+ of pitched recommendations turn into an order
    const reco2 = `<section class="cc5 s6 vc-card"><div class="vc-ch"><h3>Recommended products</h3><span class="muted small">${P.num(nR)} recommended · ${P.num(nP)} pitched · ${P.num(nO)} ordered</span></div>
      <div class="vc-qr" role="button" tabindex="0" data-act="modal" data-n="vcSes" data-k="rp"><span class="l">SEs who pitch the recommended products</span><span class="b vc-b-${tnR(RP.length ? pitchers / RP.length : 0)}">${bar(RP.length ? pitchers / RP.length : 0)}</span><b class="num vc-n-${tnR(RP.length ? pitchers / RP.length : 0)}">${P.num(pitchers)}<small>/${P.num(RP.length)}</small></b>${ic('right', 14)}</div>
      <div class="vc-qr" role="button" tabindex="0" data-act="modal" data-n="vcSes" data-k="ro"><span class="l">SEs who get orders from them</span><span class="b vc-b-${tnR(RO.length ? sellers / RO.length : 0)}">${bar(RO.length ? sellers / RO.length : 0)}</span><b class="num vc-n-${tnR(RO.length ? sellers / RO.length : 0)}">${P.num(sellers)}<small>/${P.num(RO.length)}</small></b>${ic('right', 14)}</div>
      ${bottom(RP, 'rp', (x) => `${P.pct(x.r)} pitched`, QT)}</section>`;
    const VO = seRates('vo', xs); const LV = xs.filter((i) => live(i) && i.type === 'visit'); const team = LV.length ? LV.filter((i) => i.outcome === 'Order placed').length / LV.length : 0;
    const conv = `<section class="cc5 s6 vc-card"><div class="vc-ch"><h3>Conversion (visits)</h3><span class="muted small">Team ${P.pct(team)}</span></div>${bottom(VO, 'vo', (x) => P.pct(x.r), CT)}</section>`;
    return `<div class="c5-row vc-two">${visitQ}${callQ}</div><div class="c5-row vc-two">${reco2}${conv}</div>`;
  }


  /* ---------- 18 Nov user: three tabs — Needs action · Visits · Calls ----------
     Visits and Calls each hold: the list (only that type) with its promises & follow-ups beside it, then the same three
     quality sections (checklist / SOP, recommended products, conversion) filled with that type's data only. */
  const tyOf = (x) => ((D.intById[x.int] || {}).type || 'visit');
  function tList(xs0, ty) {
    const fl = S.fl; const base = xs0.filter((i) => i.type === ty);
    const tid = 'vc-' + ty; const tq = String((P.S.t[tid] || {}).q || '').toLowerCase();
    const xs = base.filter((i) => (!fl.out || outL(i) === fl.out) && (!fl.fg || flags(i).some((f) => f.g === fl.fg))
      && (!tq || [D.seById[i.se].name, (D.mechById[i.mech] || {}).name, i.outcome, i.id].join(' ').toLowerCase().includes(tq)));
    if (!P.S.t[tid]) P.S.t[tid] = { s: null, d: -1, p: 0, q: '', sel: [], hid: null, ps: 10, g: null, open: {} };
    const sel = (k, l, opts) => P.ddF('vc-f' + k, l, [['', 'All', '']].concat(opts.map(([v, x]) => [v, x, ''])), fl[k] || '', 'vcF_' + k, { on: !!fl[k] }); // 20 Nov user: system filter dropdowns
    const seO = P.uniq(base.map((i) => i.se)).map((id) => [id, D.seById[id].name]).sort((a, b) => a[1].localeCompare(b[1]));
    const stO = P.uniq(base.map((i) => i.store)).map((id) => [id, shortSt(id)]).sort((a, b) => a[1].localeCompare(b[1]));
    const ouO = P.uniq(base.map(outL)).map((o) => [o, o]);
    // 19 Nov user: search, Outcome and Flag only (city / dark store / cohort are the page filters); Flag is a drop-down by kind
    const FLG = [['goal', 'Goal not met'], ['complaint', 'Complaint'], ['promise', 'Follow-up due'], ['susp', 'Suspicious'], ['quality', 'Checklist miss']].filter(([k]) => base.some((i) => flags(i).some((f) => f.g === k)));
    const fbar = `<div class="vc-flt">${sel('out', 'Outcome', ouO)}${sel('fg', 'Flag', FLG)}</div>`;
    const rows = xs.slice().sort((a, b) => (a.outcome === 'In progress') - (b.outcome === 'In progress') || a.day - b.day || b.time.localeCompare(a.time));
    const srch = `<label class="tsearch vc-q">${P.ic('search')}<span class="sr">Search</span><input id="tq-${tid}" data-in="tq" data-t="${tid}" value="${esc((P.S.t[tid] || {}).q || '')}" placeholder="Search SE, mec\u2060hanic or outcome"></label>`;
    const multiDay = new Set(rows.map((i) => i.day)).size > 1; /* 8 Dec user: columns spread over the full width (were fixed px, leaving a third empty) */
    const tbl = P.table({ id: tid, rows, select: false, noCols: true, noun: ty === 'call' ? 'calls' : 'visits', pageSize: 10, export: false,
      rowAct: { act: 'vcOpen', args: (i) => ({ id: i.id }) },
      cols: [
        { k: 'when', l: 'When', w: '10%', v: (i) => i.day * 1e4 - +i.time.replace(':', ''), r: (i) => `<span class="vc-w"><b class="num">${esc(i.time)}</b>${multiDay ? `<small>${i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : '2 days ago'}</small>` : ''}</span>` }, /* 8 Dec user: no 'Today' on every row when the list is one day */
        { k: 'se', l: 'SE · mec\u2060hanic', w: '28%', v: (i) => D.seById[i.se].name, r: (i) => { const s = D.seById[i.se], m = D.mechById[i.mech] || {}; return `<span class="vc-who">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(m.name || '—')}</small></span></span>`; } },
        { k: 'out', l: 'Outcome', w: '18%', v: (i) => outL(i), r: (i) => `<span class="vc-w"><span class="pill ${OUTT[outL(i)] || ''}">${esc(outL(i))}</span><small>${i.dur} min</small></span>` },
        { k: 'ord', l: 'Order', num: 1, w: '12%', v: (i) => (i.order && D.orderById[i.order] ? D.orderById[i.order].amount : 0), r: (i) => (i.order && D.orderById[i.order] ? P.inr(D.orderById[i.order].amount) : '<span class="faint">—</span>') },
        ...(ty === 'visit' ? [{ k: 'ph', l: 'Photo', w: '12%', nosort: 1, r: (i) => { const ph = photo(i); return ph ? `<img class="vc-th" src="assets/workshop-1.jpg" alt="" style="object-position:${ph.pos}">` : ph === false ? '<span class="vc-thn" title="No photo taken">' + ic('x', 12) + '</span>' : '<span class="faint">—</span>'; } }] : []),
        { k: 'fl', l: 'AI flags', w: '20%', v: (i) => flags(i).length, r: (i) => { const f = flags(i); if (!f.length) return '<span class="vc-tag ok">Fine</span>'; return `<span class="vc-tags">${tags(f)}</span>`; } },
      ] });
    return `<section class="cc5 vc-card vc-list"><div class="vc-lh"><h3>${ty === 'call' ? 'All calls' : 'All visits'}</h3><div class="vc-lr">${srch}${fbar}</div></div>${tbl}</section>`;
  }
  // promises & follow-ups made on this type of contact, as a compact list beside the table
  S.pmAll = S.pmAll || {};
  P.C.vcPfC = (v) => { S.pf = v; };
  P.A.vcPmAll = (d) => { S.pmAll[d.t] = !S.pmAll[d.t]; };
  // 18 Nov user: status in plain words, small and grey, with only a coloured dot
  const stTxt = (x) => (x.status === 'Done' ? 'Kept' : x.dueIn < 0 ? `${-x.dueIn} day${x.dueIn === -1 ? '' : 's'} overdue` : x.dueIn === 0 ? 'Due today' : x.dueIn === 1 ? 'Due tomorrow' : `Due in ${x.dueIn} days`);
  function promPanel(steps, ty) {
    const mine = steps.filter((x) => tyOf(x) === ty);
    const PF = [['all', 'All open'], ['missed', 'Missed'], ['today', 'Due today']];
    const fn = { all: () => true, missed: (x) => x.dueIn < 0, today: (x) => x.dueIn === 0 }[S.pf] || (() => true);
    const rows = mine.filter((x) => x.status !== 'Done').filter(fn).sort((a, b) => pst(a)[2] - pst(b)[2] || a.dueIn - b.dueIn);
    const kept = mine.filter((x) => x.status === 'Done').length, closed = mine.filter((x) => x.status === 'Done' || x.dueIn < 0).length;
    const N = S.pmAll[ty] ? rows.length : 7;
    const item = (x) => { const s = D.seById[x.se]; const m = D.mechById[x.mech] || {}; const st = pst(x);
      // 18 Nov user: status as quiet coloured text in the meta line, not a pill; actions sit on the title row
      return `<div class="vc-pm vc-pm2" role="button" tabindex="0" data-act="vcOpen" data-id="${x.int}"><div class="vc-pm-t"><b title="${x.source === 'AI' ? 'Picked up by AI from the recording' : 'Logged by the SE'}">${esc(x.text)}</b><span class="vc-acts" data-stop="1"><button type="button" class="btn sm icon" data-act="call" data-se="${x.se}" title="Call ${esc(fst(s))}" aria-label="Call SE">${P.ic('phone')}</button><button type="button" class="btn sm icon" data-act="modal" data-n="nudge" data-ses="${x.se}" data-text="${esc(`Hi ${fst(s)}, you promised ${m.name || 'the mec\u2060hanic'}: “${x.text}”. ${x.dueIn < 0 ? 'It is overdue' : 'It is due'} — please do it today.`)}" title="Send nudge" aria-label="Send nudge">${P.ic('send')}</button></span></div>
        <div class="vc-pm-m">${P.av(s.name, s.photo, 'sm')}<span class="vc-pm-who">${esc(s.name)} · ${esc(m.name || '—')}</span><span class="vc-pm-st t-${st[1]}"><i></i>${esc(stTxt(x))}</span></div></div>`; };
    // 19 Nov user: the AI line sits under the title; the list scrolls inside the card (no Show all)
    return `<section class="cc5 vc-card vc-prom2"><div class="vc-ch"><h3>Promises & follow-ups</h3><span class="sp"></span><label class="vc-dd"><span>Show</span><select class="inp" data-ch="vcPfC" aria-label="Show promises">${PF.map(([v, l]) => `<option value="${v}" ${S.pf === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
      ${closed ? `<div class="ds-ai ai-sum vc-kept vc-kept-ai" role="note">${ic('sparkle', 15)}<span><b class="num">${P.pct(kept / closed)}</b> of ${ty} promises that fell due were kept${closed - kept ? `; <b class="num">${P.num(closed - kept)}</b> were missed because the SEs did not follow up in time. Nudge them to close them today.` : '.'}</span></div>` : ''}
      <div class="vc-pm-l vc-scr">${rows.map(item).join('') || P.empty('Nothing open', `No open promises from ${ty}s.`, 'check')}</div></section>`;
  }
  const bottomT = (L, k, fmt, tone, ty) => `<div class="vc-sl"><div class="vc-slh"><span>Bottom 4</span><button type="button" class="vc-all" data-act="modal" data-n="vcSes" data-k="${k}" data-t="${ty}">View all ${P.num(L.length)}</button></div>${L.slice(0, 4).map((x) => { const tn = tone(x.r); return `<div class="vc-slr" role="button" tabindex="0" data-act="modal" data-n="vcSes" data-k="${k}" data-t="${ty}"><span>${P.av(x.s.name, x.s.photo, 'sm')}<b>${esc(x.s.name)}</b></span><span class="b vc-b-${tn}">${bar(x.r)}</span><span class="num vc-n-${tn}">${fmt(x)}</span></div>`; }).join('') || '<div class="muted small">No data yet</div>'}</div>`;
  const catNm = (id) => ((D.categories || []).find((c) => c.id === id) || {}).name || id;
  function ckCard(xs, ty) { const L = xs.filter((i) => i.type === ty && live(i)); const IT = ty === 'visit' ? VITEMS : CITEMS; const nm = ty === 'visit' ? 'visits' : 'calls';
    const t = ty === 'visit' ? 'v' : 'c'; const R0 = L.length ? ckRates(IT, L.map(checklist)).filter((x) => x[2] != null).sort((a, b) => a[2] - b[2]) : []; const wk = R0[0];
    const low = wk ? seRates(t + ':' + wk[0], xs.filter((i) => i.type === ty)).filter((x) => x.n >= 2).slice(0, 3) : [];
    // 18 Nov user: coach-first rows show who only (no numbers or trend arrow)
    // 18 Nov user: fill the card with who to coach on the weakest step, instead of empty space
    // 19 Nov user: the coaching tip is an AI section inside the checklist card (no divider, no separate list)
    const coach = wk ? `<div class="ds-ai ai-sum vc-coach2" role="note">${ic('sparkle', 15)}<span>Weakest step: <b>${esc(wk[1].toLowerCase())}</b>, done on only <b>${P.pct(wk[2])}</b> of ${nm}${low.length ? `, mostly because <b>${P.num(low.length)} SEs</b> skip it` : ''}.</span>${low.length ? nudgeBtn(low.map((x) => x.s.id), `Nudge ${P.num(low.length)}`, `Please make “${wk[1].toLowerCase()}” part of every ${ty}.`) : ''}</div>` : '';
    return `<section class="cc5 vc-card vc-ck"><div class="vc-ch"><h3>${ty === 'visit' ? 'Visit checklist' : 'Call checklist'}</h3><span class="muted small">${ty === 'visit' ? 'Visits' : 'Calls'} · ${P.num(L.length)}</span></div>${L.length ? rateRows(IT, L.map(checklist), t) : P.empty('No ' + nm, '', ty === 'visit' ? 'pin' : 'phone')}${coach}</section>`; }
  // 18 Nov user: no arrows — a percentage is red only when it is clearly too low, otherwise plain ink
  //   goal-based (checklist 90%, visit conversion 40%, call conversion 30%): red under goal − 10 pts
  //   average-based (product categories, Partnr vs other brands): red under 75% of the comparison
  const TP = (r, goal, tip) => { const avg = /average|other brands/i.test(tip || ''); const low = avg ? goal * 0.75 : goal - 0.1; const bad = r < low; return `<b class="num vc-tp ${bad ? 'dn' : ''}" title="${esc(tip || 'Goal ' + P.pct(goal))}${bad ? ' · too low' : ''}">${P.pct(r)}</b>`; };
  // pitched items by product category (engine oil, brake shoes …), most pitched first
  const NCAT = 8;
  const catStats = (pit) => { const cv = (a) => (a.length ? a.filter((x) => x.got).length / a.length : 0);
    return Object.entries(P.groupBy(pit, (x) => x.x.sub || catNm(x.x.cat))).map(([c, a]) => ({ c, g: catNm((a[0].x || {}).cat), n: a.length, p: a.filter((x) => x.x.partnr).length, o: cv(a) })).sort((p, q) => q.n - p.n); };
  function tQualT(xs, ty) {
    const T = xs.filter((i) => i.type === ty); const L = T.filter(live); const nm = ty === 'visit' ? 'visits' : 'calls';
    // what was pitched: Partnr vs other brands, and by category
    const its = L.flatMap((i) => reco(i).items); const pit = its.filter((x) => x.p); const ord = pit.filter((x) => x.got);
    const pP = pit.filter((x) => x.x.partnr), pO = pit.filter((x) => !x.x.partnr); const sh = pit.length ? pP.length / pit.length : 0;
    const conv = (xs2) => (xs2.length ? xs2.filter((x) => x.got).length / xs2.length : 0);
    const allC = catStats(pit); const cats = allC.slice(0, NCAT); const cmax = Math.max(1, ...cats.map((c) => c.n));
    // 19 Nov user: the bar first with the % inside it, the legend under it; no extra lines (ordered-after-pitch is on hover); no "By category" header; the list scrolls
    const rc = `<section class="cc5 vc-card vc-pp"><div class="vc-ch"><h3>Products Pitched</h3></div>
      <div class="vc-pb" title="Ordered after pitch: Partnr ${P.pct(conv(pP))} · other brands ${P.pct(conv(pO))}">${P.shareBar({ label: 'Products pitched by brand', key: true, parts: [{ l: 'Partnr', v: pP.length, c: P.PAL.ramp[0] }, { l: 'Other brands', v: pO.length, c: P.PAL.ramp[3] }] })}</div>
      <div class="vc-pc-h"><span>Category</span><span></span><span>Pitched</span><span>Ordered</span></div><div class="vc-scr">
      ${allC.map((c) => `<div class="vc-pc"><span class="l">${esc(c.c)}</span><span class="b"><i style="width:${(c.n / cmax * 100).toFixed(1)}%"></i></span><b class="num">${P.num(c.n)}</b>${TP(c.o, conv(pit), `${c.o >= conv(pit) ? 'At or above' : 'Below'} the ${P.pct(conv(pit))} average for all pitched products`)}</div>`).join('') || '<div class="muted small">Nothing pitched yet</div>'}</div></section>`;
    const ck2 = ty === 'call' ? 'co' : 'vo'; const VO = seRates(ck2, T); const team = L.length ? L.filter((i) => i.outcome === 'Order placed').length / L.length : 0;
    const rowsC = VO.map((x) => { const tn = CT(x.r); return `<div class="vc-cr" role="button" tabindex="0" data-act="modal" data-n="vcSes" data-k="${ck2}" data-t="${ty}">${P.av(x.s.name, x.s.photo, 'sm')}<span class="n"><b>${esc(x.s.name)}</b><small>${P.num(x.n)} ${nm} · ${esc(shortSt(x.s.store))}</small></span><span class="b vc-b-${tn}">${bar(x.r)}</span>${TP(x.r, ty === 'call' ? 0.3 : CONV_GOAL)}</div>`; }).join('');
    // 19 Nov user: a title that says what it means; no team line, no "Lowest first" header, no View all — the list scrolls
    const cv = `<section class="cc5 vc-card vc-cv"><div class="vc-ch"><h3>${ty === 'call' ? 'Call' : 'Visit'} to order conversion by SE</h3></div><div class="vc-scr">${rowsC || '<div class="muted small">No data yet</div>'}</div></section>`;
    return { rc, cv };
  }
  // 18 Nov user: checklist / SOP beside the table; promises, products pitched and conversion in the row below
  // 19 Nov user: row 1 checklist + products pitched · row 2 promises & follow-ups + conversion · row 3 the list
  function tType(xs, steps, ty) { const q = tQualT(xs, ty); return `<div class="vc-two">${ckCard(xs, ty)}${q.rc}</div><div class="vc-two">${promPanel(steps, ty)}${q.cv}</div>${tList(xs, ty)}`; }
  P.css(`.app .vc .vc-flt{justify-content:flex-end!important;gap:8px!important}.app .vc .vc-flt>.vc-fs{display:inline-flex!important;flex:none!important;width:auto!important;min-width:0!important;margin:0!important}.app .vc .vc-flt>.vc-fs select{field-sizing:content;width:auto!important;min-width:0!important;max-width:240px;padding-right:32px!important}.app .vc .vc-flt>.vc-fc{flex:none!important;margin:0!important}
  .vc-lh{display:flex;align-items:center;gap:12px;flex-wrap:nowrap;margin:0 0 14px}.vc-lh h3{margin:0;font-size:16px;font-weight:600;color:#111a33;flex:none}.vc-lr{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;min-width:0;margin-left:auto;justify-content:flex-end}
  .vc-lr .vc-q{position:relative;display:inline-flex;align-items:center}.vc-lr .vc-q input{height:36px;width:170px;padding:0 10px 0 32px;border:1px solid #e3e7ef;border-radius:10px;font:13px Inter,system-ui,sans-serif;background:#fff}.vc-lr .vc-q svg{position:absolute;left:10px;width:15px;height:15px;color:#8a93a8}
  .app .vc .vc-lr .vc-flt{margin:0!important;flex-wrap:nowrap!important;gap:6px!important}.app .vc .vc-lr .vc-flt>*{white-space:nowrap;flex:none}.vc-list .tbl-wrap>.tbar{display:none!important}
  .vc-dd{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 4px 0 12px;border:1px solid #e3e7ef;border-radius:10px;background:#fff;font-size:12.5px;color:#5b6478}.vc-dd select.inp{border:0!important;background-color:transparent!important;box-shadow:none!important;font:600 12.5px Inter,system-ui,sans-serif;color:#111a33;height:32px!important;padding:0 26px 0 0!important;field-sizing:content;width:auto!important}
  .vc-pb{padding:4px 0 14px;border-bottom:1px solid #eef0f4;margin-bottom:10px}.vc-pb-h{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#4a5470;margin-bottom:8px;flex-wrap:wrap}.vc-pb-h span{display:inline-flex;align-items:center;gap:6px}.vc-pb-h b{color:#111a33}.vc-pb-h i,.vc-pb-b i{display:inline-block}
  .vc-pb-h i{width:10px;height:10px;border-radius:3px}.vc-pb-b{display:flex;height:10px;border-radius:99px;overflow:hidden;background:#eef1f6}.vc-pb-b i{height:100%}
  .vc-pb .p{background:#3d63b8}.vc-pb .o{background:#b9c6e3}.vc-pb-s{font-size:12px;color:#6d7794;margin-top:8px}.vc-pb-s b{color:#111a33}
  .vc-pc-h,.vc-pc{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 58px 62px;gap:10px;align-items:center}.vc-pc-h{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8a93a8;padding:2px 0 6px}.vc-pc-h span:nth-child(n+3){text-align:right}
  .vc-pc{padding:9px 0;border-top:1px solid #f1f3f7;font-size:13px}.vc-pc .l{color:#111a33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vc-pc .b{height:8px;border-radius:99px;background:#eef1f6;overflow:hidden}.vc-pc .b i{display:block;height:100%;background:#9db7ec;border-radius:99px}.vc-pc .num{text-align:right}
  .vc-cr{display:grid;grid-template-columns:32px minmax(0,1.2fr) minmax(0,1fr) 48px;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #f1f3f7;cursor:pointer}.vc-cr .av{width:32px!important;height:32px!important}.vc-cr .n{display:flex;flex-direction:column;min-width:0}.vc-cr .n b{font-size:13px;font-weight:600;color:#111a33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vc-cr .n small{font-size:11.5px;color:#6d7794;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vc-cr .num{text-align:right;font-weight:600}.vc-cr:hover .n b{color:#163a7f}
  .vc .vc-tt{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}.vc .vc-tt-m,.vc .vc-tt-s{min-width:0}
  .vc .vc-tt-s .vc-card{margin:0}.vc-w{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.vc-w small{font-size:12px;color:#6d7794;white-space:nowrap}.vc-w b{font-weight:600;color:#111a33}
  .vc-pm-f{margin:0 0 10px}.vc-pm-l{display:flex;flex-direction:column}.vc-pm{padding:10px 0;border-top:1px solid #eef0f4;cursor:pointer;display:flex;flex-direction:column;gap:6px}.vc-pm:first-child{border-top:0}.vc-pm:hover .vc-pm-t b{color:#163a7f}
  .vc-pm-t{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.vc-pm-t b{font-size:13px;font-weight:600;color:#111a33;line-height:1.4}.vc-pm-t .vc-tag{flex:none;white-space:nowrap}
  .vc-pm-m{display:flex;align-items:center;gap:8px;font-size:12px;color:#6d7794;min-width:0}.vc-pm-m>span:not(.vc-acts){flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vc-pm-m .av{width:22px!important;height:22px!important}.vc-pm-m .vc-acts .btn{width:28px;height:28px}
  .vc-pm-more{margin-top:8px;font-weight:600;font-size:12.5px}
  .vc .vc-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px;align-items:stretch}.vc .vc-three>.vc-card{margin:0}
  .vc-pc-t{margin-top:2px}.vc-pc-h.vc-pc-m,.vc-pc.vc-pc-m{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.2fr) 60px 60px 60px}.vc-ppm .vc-pc-h span:nth-child(n+4){text-align:right}.vc-ppm .vc-pc{padding:10px 0}
  .vc-tp{display:inline-flex;align-items:center;justify-content:flex-end;gap:4px;font-weight:600;white-space:nowrap}.vc-tp svg{width:14px;height:14px;flex:none;stroke-width:2.2}.vc-tp{color:#111a33}.vc-tp.dn{color:#c0322a}.vc-pb-s .vc-tp{display:inline;vertical-align:baseline}
  .vc-pm2 .vc-pm-t{align-items:center}.vc-pm2 .vc-pm-t b{flex:1;min-width:0}.vc-pm2 .vc-acts{flex:none;display:inline-flex;gap:6px}.vc-pm2 .vc-acts .btn.icon{width:30px;height:30px;min-width:30px;padding:0}.vc-pm2 .vc-acts .btn.icon svg{width:14px;height:14px}
  .vc-pm2 .vc-pm-m{display:flex;align-items:center;gap:6px;font-size:12px;color:#6d7794;min-width:0}.vc-pm2 .vc-pm-who{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vc-pm-st{flex:none;display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:400;color:#8a93a8;white-space:nowrap}.vc-pm-st i{width:6px;height:6px;border-radius:50%;background:#c4cad6}.vc-pm-st.t-crit i{background:#e0573f}.vc-pm-st.t-warn i{background:#e2a400}
  .vc .vc-pm.vc-pm2{padding:14px 0;gap:8px}.vc .vc-pm2 .vc-pm-t b{font-weight:500;font-size:13px;line-height:1.45}.vc .vc-pm2 .vc-acts .btn.icon{width:28px;height:28px;min-width:28px;border-color:#eceff4;color:#6d7794}.vc .vc-pm2 .vc-pm-m{gap:8px;color:#8a93a8}.vc .vc-pm2 .vc-pm-m .av{width:20px!important;height:20px!important}
  .vc .ds-ai.vc-kept-ai{align-items:flex-start!important;flex-wrap:wrap}.vc .ds-ai.vc-kept-ai>span{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;flex:1;min-width:0;line-height:1.45}.vc .ds-ai.vc-kept-ai>svg{margin-top:2px}
  .vc-coach{margin-top:14px;padding-top:12px;border-top:1px solid #eef0f4;display:flex;flex-direction:column;gap:2px}.vc-coach .vc-slh span{text-transform:none;letter-spacing:0;font-size:12.5px;font-weight:600;color:#111a33}
  .vc-cr2{display:grid;grid-template-columns:minmax(0,1fr) auto 30px;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #f4f5f8}.vc-cr2:first-of-type{border-top:0}.vc-cr2 .n{display:flex;align-items:center;gap:8px;min-width:0}.vc-cr2 .n>span{display:flex;flex-direction:column;min-width:0}.vc-cr2 b{font-size:13px;color:#111a33}.vc-cr2 small{font-size:11.5px;color:#7a8296;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vc-cr2 .btn.icon{width:30px;height:30px;min-width:30px;padding:0}.vc-cr2 .btn.icon svg{width:14px;height:14px}
  @media (max-width:1279px){.vc .vc-tt{grid-template-columns:minmax(0,1fr)}}@media (max-width:1100px){.vc .vc-three{grid-template-columns:minmax(0,1fr)}}`);

  /* ---------- interaction detail (centred pop-up) ---------- */
  P.vcX = { flags, outL, live, OUTT, SEV, lostWhy, WHYL, checklist, reco, VITEMS, CITEMS, ckRates, bar, TP, catNm, QT }; // 7 Dec: read-only helpers for the VP Visits & calls page (mod-vpfield.js)
  P.A.vcOpen = (d) => { P.S.pop = null; P.S.drawer = null; P.S.modal = { n: 'vcInt', id: d.id }; };
  P.modals.vcInt = (m) => {
    const i = D.intById[m.id]; if (!i) return { title: 'Not found', body: P.empty('This visit or call is no longer available', '', 'phone') };
    const s = D.seById[i.se], mc = D.mechById[i.mech] || {}; const F = flags(i).slice().sort((a, b) => SEV[a.sev][2] - SEV[b.sev][2]); const ck = checklist(i); const rc = reco(i);
    const o = i.order && D.orderById[i.order]; const st = (D.nextSteps || []).filter((x) => x.int === i.id);
    const ph0 = photo(i); const phH = i.type !== 'visit' ? '' : ph0 ? `<figure class="vc-hph"><img src="assets/workshop-1.jpg" alt="Workshop photo" style="object-position:${ph0.pos}"><figcaption>${ic('clock', 11)}${esc(ph0.at)} · ${i.gps && !i.gps.inRadius ? `${ph0.m} m away` : 'at the shop'}</figcaption></figure>` : `<div class="vc-hph none">${ic('x', 14)}<span>No photo</span></div>`;
    const card = (t, body, cls) => `<section class="vc-c ${cls || ''}">${t ? `<h4>${t}</h4>` : ''}${body}</section>`;
    const fact = (icn, t, tone) => `<span class="vc-fact ${tone || ''}">${t}</span>`; // design system: plain meta text, status colour only in small text
    /* 19 Nov user: profile-style header — SE, then mechanic (label above each name), one meta line (duration · place · when), the outcome tag in the middle of the row */
    const dayW2 = i.day === 0 ? 'Today' : i.day === 1 ? 'Yesterday' : '2 days ago';
    /* 30 Nov user: a structured profile header · customer name and outcome tag, then tiles (SE, when, time, dark store, order), actions on the right */
    const tile = (l, v) => `<span class="vc-ht"><em>${l}</em><b>${v}</b></span>`;
    const head = `<section class="vc-c vc-hd vc-hd5"><div class="vc-h5t"><div class="vc-h5n"><b><a href="${P.L.mech(mc.id)}">${esc(mc.name || '')}</a></b><span class="vc-tag ${OUTT[outL(i)] || 'mute'}">${esc(outL(i))}</span></div><!--VCACT--></div>
        <div class="vc-h5g">${tile('SE', `<a class="vc-h3se" href="${P.L.se(s.id)}">${P.av(s.name, s.photo, 'xs')}${esc(s.name)}</a>`)}${tile(i.type === 'visit' ? 'Visit' : 'Call', `${dayW2}, ${esc(i.time)}`)}${tile(i.type === 'visit' ? 'Time at the shop' : 'Call length', `${i.dur} min`)}${tile('Dark store', `${esc(shortSt(i.store))}${i.gps && !i.gps.inRadius ? ` · <span class="neg">${i.gps.acc} m away</span>` : ''}`)}${tile('Order', o ? P.inr(o.amount) : 'No order')}</div></section>`;
    // 17 Nov user: workshop photo as its own section, with an AI check of whether the place looks right
    const phSec = (() => { if (i.type !== 'visit') return ''; const ph = ph0;
      if (!ph) return card('Workshop photo', `<div class="vc-phs"><div class="vc-noph">${ic('x', 14)}No photo taken</div><div class="vc-pv"><span class="vc-tag crit">Not verified</span><p>${ic('sparkle', 13)}<span>The visit can't be verified by photo. ${i.gps ? (i.gps.inRadius ? `Location was ${i.gps.acc} m from the shop, so the SE was probably there.` : `Location was <b>${i.gps.acc} m</b> from the shop too.`) : ''}</span></p></div></div>`);
      const away = i.gps && !i.gps.inRadius; const sameShop = rnd(i, 'sf') > 0.08; const clear = rnd(i, 'cl') > 0.06; /* 17 Nov user: a few minutes after check-in is normal — only 10+ min counts as late, and the note says the same thing as the check */
      const lag = rnd(i, 'lg') < 0.12 ? 18 + Math.floor(rnd(i, 'lg2') * 30) : Math.floor(rnd(i, 'lg') * 5); const late = lag > 10;
      const pt = (() => { const [h, m] = String(i.time).split(':').map(Number); const t = h * 60 + m + lag; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); })();
      const checks = [[!away, away ? `Taken ${ph.m} m from the shop` : `At the shop · ${ph.m} m`], [sameShop, sameShop ? 'Same shopfront as earlier visits' : 'Shopfront differs from earlier visits'], [clear, clear ? 'Clear photo, signboard readable' : 'Blurry, signboard not readable']];
      const bad = checks.filter((c) => !c[0]).length; /* 19 Nov user: photo time after check-in is no longer a check */ const v = bad === 0 ? ['Verified', 'pos'] : bad === 1 && clear && sameShop ? ['Check', 'warn'] : ['Not verified', 'crit'];
      const note = bad === 0 ? 'Time, location and shopfront all match: this visit looks genuine.' : !sameShop ? 'The shopfront doesn’t match earlier visits to this mec\u2060hanic: the SE may have visited a different shop.' : away ? `The photo was taken ${ph.m} m away: possibly from outside or on the way.` : !clear ? 'The photo is too blurry to confirm the shop; ask for a clearer one next time.' : 'The photo looks right.';
      return card('Workshop photo', `<div class="vc-phs"><figure class="vc-ph"><img src="assets/workshop-1.jpg" alt="Workshop photo at ${esc(mc.name || '')}" style="object-position:${ph.pos}"><span class="vc-phb ${v[1]}">${ic(v[1] === 'pos' ? 'check' : v[1] === 'warn' ? 'alert' : 'x', 12)}${v[0]}</span><figcaption>${ic('clock', 12)}${pt}</figcaption></figure>
        <div class="vc-pv"><ul class="vc-ck">${checks.map(([ok, l]) => `<li class="${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x', 13)}${l}</li>`).join('')}</ul><p>${ic('sparkle', 13)}<span>${note}</span></p></div></div>`); })();
    const flagsB = F.length ? card('What went wrong', F.map((f) => `<div class="vc-df">${sevTag(f.sev)}<div><b>${esc(f.t)}</b>${f.w || f.val ? `<small>${esc(f.w)}${f.w && f.val ? ' · ' : ''}${f.val ? `<b>${P.inr(f.val)}</b> at risk` : ''}</small>` : ''}${f.q ? `<q>${esc(f.q)}</q><span class="vc-ts">${ic('play', 12)}${f.ts} in the recording · AI confidence ${P.pct(f.conf)}</span>` : ''}</div></div>`).join(''), 'vc-cf')
      : `<section class="vc-c vc-dok">${ic('check', 15)}Nothing went wrong in this ${i.type}.</section>`;
    /* 19 Nov user: AI summary = what was discussed, the outcome, objections, what went wrong (one or two words) and the next step; no separate "What went wrong" card */
    const TW = { goal: (f) => `${GOALL[f.goal]} not done`, complaint: (f) => f.t.replace(' · not logged', ' (not logged)'), promise: (f) => f.t, susp: (f) => f.t, quality: (f) => f.t.replace(/:.*$/, ' misses'), pitch: () => 'Partnr not pitched' };
    const sum = live(i) ? (() => {
      const objs = (i.issues || []).map((k) => CMPL_L[k]);
      const rows = [
        ['Discussed', rc.pitched.length ? rc.pitched.map((x) => esc(x.name.replace(/ \(.*\)/, ''))).join(', ') : 'Stock check and current offers'],
        ['Outcome', o ? `Order ${P.inr(o.amount)} · ${P.num(o.lines.length)} products` : ['Interested', 'Follow-up'].includes(i.outcome) ? 'Interested, will order later' : esc(i.outcome)],
        ['Objections', objs.length ? esc(objs.join(', ')) : 'None raised'],
        ...(F.length ? [['What went wrong', `<span class="vc-ww2">${F.slice(0, 2).map((f) => esc((TW[f.g] || ((x) => x.t))(f))).join(' · ')}</span>`]] : []),
        ['Next step', st.length ? `${esc(st[0].text)} · ${esc(dueL(st[0].dueIn))}` : o ? 'Reorder reminder in the next beat' : 'Follow up on the next visit'],
      ];
      return card(`${ic('sparkle', 14)}AI summary`, `<dl class="vc-sum vc-sum2">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`, 'vc-aic');
    })() : `<section class="vc-c vc-dok">${ic('x', 15)}${esc(i.outcome)}: nothing to review.</section>`;
    const ckB = ck.length ? card(`${i.type === 'visit' ? 'Visit checklist' : 'Call SOP'} <span class="vc-cn vc-ckt ${ck.every((c) => c.ok) ? 'ok' : ck.filter((c) => !c.ok).length >= 2 ? 'no' : 'wn'}">${ck.filter((c) => c.ok).length} of ${ck.length} done</span>`, /* 17 Nov comment: a better checklist — segmented progress, numbered steps with a status circle, Done / Missed on the right */ `<ol class="vc-ck2 vc-ck3">${ck.map((c, ix) => `<li class="${c.ok ? 'ok' : 'no'}"><span class="vc-ckn num">${ix + 1}</span><span class="vc-ckl">${esc(c.l)}</span><span class="vc-cks">${ic(c.ok ? 'check' : 'x', 12)}${c.ok ? 'Done' : 'Missed'}</span></li>`).join('')}</ol>`, 'vc-ckc') : '';
    /* 19 Nov user: products recommended for this mechanic — image, name, Partnr tag, then Recommended → Pitched → Ordered / Not ordered as
       short stages; one insight line instead of "3 of 3 pitched · 0 ordered" */
    const nP = rc.items.filter((t) => t.p).length, nO = rc.items.filter((t) => t.got).length;
    const stg = (ok, l) => `<span class="vc-sg ${ok === true ? 'ok' : ok === false ? 'no' : 'wait'}"><i>${ic(ok === true ? 'check' : ok === false ? 'x' : 'clock', 11)}</i>${l}</span>`;
    const ins = !nP ? 'None of the recommended products were pitched.' : nO ? `${P.num(nO)} of ${P.num(rc.items.length)} recommended products were ordered.` : `${P.num(nP)} pitched, none ordered${(rc.items.find((t) => t.p && !t.got) || {}).no ? ` — ${esc(rc.items.find((t) => t.p && !t.got).no.toLowerCase())}` : ''}.`;
    const rpo = live(i) ? card('Products recommended', `<p class="vc-rpi">${ic('sparkle', 13)}<span>${ins}</span></p><div class="vc-rp2">${rc.items.map((t) => `<div class="vc-rpr2">
          <span class="vc-rpim"><img src="assets/${esc(t.x.img || 'partnr-oil.webp')}" alt="" loading="lazy"></span>
          <span class="vc-rpn"><b>${esc(t.x.name)}</b>${t.x.partnr ? '<span class="vc-pt">Partnr</span>' : ''}</span>
          <span class="vc-rps2">${stg(true, 'Recommended')}<span class="vc-arw2"></span>${stg(t.p, t.p ? 'Pitched' : 'Not pitched')}<span class="vc-arw2"></span>${t.got ? stg(true, `Ordered ${P.inr(t.val)}`) : stg(t.p ? null : false, 'Not ordered')}</span></div>`).join('')}</div>
        ${rc.also.length ? `<div class="vc-also"><span>Also ordered</span>${rc.also.map((a) => `<span class="vc-alsoi">${esc(a.name)} <b>× ${a.qty}</b></span>`).join('')}</div>` : ''}`, 'vc-rpc') : '';
    const prom = st.length ? `<section class="vc-c vc-fuc">${ic('calendar', 15)}<span><b>Follow-up created</b> for ${esc(dueL(st[0].dueIn).toLowerCase())}: ${esc(st[0].text)}</span></section>` : ''; // 19 Nov user
    const lines = [];
    if (live(i)) { lines.push(['00:05', 'SE', 'Namaste bhai, kaisa chal raha hai kaam?', false]); F.filter((f) => f.q).forEach((f) => lines.push([f.ts, 'Mec\u2060hanic', f.q, true])); rc.items.filter((t) => t.p).slice(0, 2).forEach((t) => lines.push([t.pts, 'SE', `${t.x.name} pe abhi offer chal raha hai.`, false])); lines.sort((a, b) => a[0].localeCompare(b[0])); }
    const ph = photo(i);
    const phB = i.type !== 'visit' ? '' : card('Workshop photo', ph ? `<figure class="vc-ph"><img src="assets/workshop-1.jpg" alt="Workshop photo at ${esc(mc.name || '')}" style="object-position:${ph.pos}"><figcaption>${ic('clock', 12)}${esc(ph.at)} · ${ic('pin', 12)}${i.gps && !i.gps.inRadius ? `<span class="neg">${ph.m} m from the shop</span>` : `at the shop · ${ph.m} m`}</figcaption></figure>` : `<div class="vc-noph">${ic('x', 14)}No photo taken at this visit</div>`);
    const rec = card('Recording', `${1 ? `<div class="vc-play">${ic('play', 14)}<span class="vc-wave"></span><span class="num">${mm(i.dur * 60)}</span></div><div class="vc-file"><span class="vc-fi"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg></span><div><b>Transcript_${esc((mc.name || 'mechanic').replace(/[^A-Za-z0-9]+/g, '-'))}_${esc(String(i.date || whenL(i)).replace(/[^A-Za-z0-9]+/g, '-'))}.txt</b><small>${lines.length + 6} lines · ${Math.max(2, Math.round(i.dur * 0.6))} KB</small></div><button class="btn xs" data-act="vcTr" data-id="${esc(i.id)}">${ic('download', 13)}Download</button></div>` : `<div class="muted small">${i.consent === 'declined' ? 'Mec\u2060hanic declined recording' : 'No recording for this visit'} · checked on time, location and outcome only</div>`}
      ${o ? `<div class="vc-assist"><a href="${P.L.order(o.id)}">Order ${esc(o.id)}</a></div>` : ''}`); /* 17 Nov comment: pre-visit brief / call prompts line removed; order link kept */
    /* 2 Dec user (CM-86, CM-73): calls get a Call assist section (prompts shown / used, pre-call brief, next-call suggestion) and, when the AI summary failed, a rule-based summary built from keywords and the SE's notes */
    const isCall = i.type !== 'visit' && live(i);
    const fb = isCall && rnd(i, 'fb') < 0.18;
    const sumF = fb ? card(`Summary <span class="vc-tag warn">Rule-based summary</span>`, `<p class="vc-rpi">${ic('alert', 13)}<span>The AI summary wasn’t available for this call, so this summary is built from keywords and the SE’s notes.</span></p><dl class="vc-sum vc-sum2"><dt>Keywords</dt><dd>${esc((rc.pitched.length ? rc.pitched.map((x) => x.name.replace(/ \(.*\)/, '')).slice(0, 3) : ['stock', 'offer', 'price']).join(', '))}</dd><dt>SE notes</dt><dd>${esc(rnd(i, 'fn') > 0.5 ? 'Mechanic will check stock and order later in the week.' : 'Asked for the new scheme details; will call back.')}</dd><dt>Outcome</dt><dd>${o ? `Order ${P.inr(o.amount)}` : esc(i.outcome)}</dd></dl>`) : null;
    const PRM = [['Objection', 'Price objection: show the margin per unit'], ['Product or scheme', 'Offer on the Partnr engine oil this week'], ['Next step', 'Ask for the next order date']];
    const assist = isCall ? (() => { const n = 2 + (rnd(i, 'cn') > 0.5 ? 1 : 0); const rows = PRM.slice(0, n).map((x, k) => { const used = rnd(i, 'cu' + k) > 0.4; return `<li><span class="num vc-ct">${mm(Math.floor(rnd(i, 'ct' + k) * i.dur * 60))}</span><b>${x[0]}</b><span>${x[1]}</span><span class="vc-tag ${used ? 'pos' : 'mute'}">${used ? 'Used' : 'Not used'}</span></li>`; }).join('');
      const brief = rnd(i, 'cb') > 0.25, sug = rnd(i, 'cs') > 0.5;
      return card('Call assist', `<dl class="vc-sum vc-sum2"><dt>Pre-call brief</dt><dd>${brief ? 'Opened before the call' : 'Not opened'}</dd><dt>Next-call suggestion</dt><dd>${sug ? 'Accepted by the SE' : 'Not accepted'}</dd></dl><span class="vc-cah">Prompts shown during the call</span><ul class="vc-ca">${rows}</ul>`); })() : '';
    const nudge = (F[0] && F[0].nudge) || `Hi ${fst(s)}, about your ${i.type} with ${mc.name}: `;
    return { wide: 1, title: `${i.type === 'visit' ? 'Visit' : 'Call'} details`, sub: '',
      body: `<div class="vc-d">${head.replace('<!--VCACT-->', `<span class="vc-hda"><button type="button" class="btn sm" data-act="call" data-se="${s.id}">${P.ic('phone')}Call ${esc(fst(s))}</button><button type="button" class="btn sm" data-act="modal" data-n="nudge" data-ses="${s.id}" data-text="${esc(nudge)}">${P.ic('send')}Send nudge</button></span>`)}${prom}<div class="vc-dg5">${[fb ? sumF : sum, assist, phSec, rpo, ckB, rec].filter(Boolean).join('')}</div></div>`, /* 17 Nov user: use the width — two columns: what happened (issues, AI summary, products) left; evidence (photo, checklist, recording, promises) right */ }; /* 18 Nov audit: no review footer — CM actions are Call and Send nudge (icons on the SE header card) */
  };
})();

/* 30 Nov user: every visit and call opens this one pop-up, from any page (links, table rows, the SE page); the old full page is not used */
(function () {
  const open = (id) => { P.S.pop = null; P.S.drawer = null; P.S.modal = { n: 'vcInt', id }; P.render(); };
  document.addEventListener('click', (e) => { const a = e.target && e.target.closest && e.target.closest('a[href^="#/interaction/"], [data-href^="#/interaction/"]'); if (!a) return;
    const id = (a.getAttribute('href') || a.getAttribute('data-href') || '').split('/')[2]; if (!id) return; e.preventDefault(); e.stopPropagation(); open(id.split('?')[0]); }, true);
  if (P.modals.vcInt) P.modals.t3int = P.modals.vcInt;
  const r = P.routes && P.routes.interaction; if (r) { const o = r.render; r.render = (R) => { const id = R.arg; setTimeout(() => { P.go('#/interactions'); setTimeout(() => open(id), 60); }, 0); return o(R); }; }
})();
