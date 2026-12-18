/* Communications (#/comms) — Manager ↔ SE conversations: messages, voice notes, calls, AI call summaries and
   the commitments agreed in them. Separate from Calls & Visits (SE ↔ customer interactions), which stays as it is.
   Access: Messages icon in the header (drawer) and Field Operations › Communications (full workspace); both read the
   same D.comms history and unread counts. Every "Call SE" action in the app opens Before You Call, then the floating
   call window. Prototype: telephony, audio, delivery, replies and AI summaries are simulated and labelled as such. */
(function () {
  const P = window.P, D = window.PD; if (!P) return;
  const esc = P.esc;
  const S = (P.S.cm = P.S.cm || { tab: 'chats', f: 'all', q: '', ctx: false, draft: {}, rec: null, play: null, edit: {}, scrollKey: null, sumView: {} });

  /* ---------- icons (local set; the shared icon map has no chat / mic glyphs) ---------- */
  const IC = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    micoff: '<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.9-.8M5 11a7 7 0 0 0 11.7 5.2M19 11a7 7 0 0 1-.6 2.8M12 18v3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    pout: '<g transform="translate(0 3) scale(.86)"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></g><path d="M16 2h6v6M22 2l-7 7"/>', pin: '<g transform="translate(0 3) scale(.86)"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></g><path d="M15 3v6h6M22 2l-7 7"/>', pmiss: '<g transform="translate(0 3) scale(.86)"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></g><path d="M16 2l6 6M22 2l-6 6"/>',
    end: '<path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7" transform="rotate(135 12 12)"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>', min: '<path d="M5 12h14"/>', max: '<path d="M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>', back: '<path d="M15 18l-6-6 6-6"/>', panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    check: '<path d="M20 6L9 17l-5-5"/>', dchk: '<path d="M2 12.5l4.5 4.5L15 8.5M9.5 16l1 1L21 6.5"/>', sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    rec: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>', doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    out: '<path d="M14 4h6v6M20 4l-9 9M19 14v6H4V5h6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>', megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>', task: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  };
  const ci = (n, w = 16) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">${IC[n] || ''}</svg>`;
  P.cmIc = ci;

  /* ---------- time helpers (prototype clock: D.now = Tue 10 Nov, D.nowL) ---------- */
  const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  const dayL = (d) => (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : new Date(D.now.getTime() - d * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }));
  const whenS = (x) => (x.day === 0 ? hm(x.min) : x.day === 1 ? 'Yesterday' : new Date(D.now.getTime() - x.day * 864e5).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
  const dueL = (k) => (k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : new Date(D.now.getTime() + k * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }));
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const nowMin = () => toMin(P.clock());
  const first = (s) => s.name.split(' ')[0];
  let uid = 1; const nid = (p) => p + '-' + (9000 + uid++);

  /* ---------- seed: believable Manager ↔ SE history for a set of SEs ---------- */
  D.comms = D.comms || []; D.cmTasks = D.cmTasks || [];
  function seed() { seed0(); seedX(); seedHist(); }
  function seed0() {
    if (D._cmSeed) return; D._cmSeed = 1;
    const pool = D.ses.filter((s) => s.band !== 'new' && s.mechs && s.mechs.length >= 8).sort((a, b) => (a.id < b.id ? -1 : 1));
    const pick = pool.filter((_, i) => i % 11 === 3).slice(0, 14);
    pick.forEach((s, i) => {
      const ms = s.mechs.map((id) => D.mechById[id]).filter(Boolean); const c = ms.map((m) => m.name); const area = P.storeName(s.store) || 'their dark store'; const f = first(s);
      const J = (i * 13) % 29; const NW = ['five', 'six', 'seven'][i % 3]; const NN = 5 + (i % 3); const store = P.storeName(s.store).replace(/ \(.*\)/, '');
      const M = (o) => { const x = Object.assign({ id: nid('MSG'), se: s.id, st: 'read', un: false }, o); if (x.day === 0) x.min = Math.max(9 * 60, x.min - J); else x.min = x.min - (J % 17); D.comms.push(x); return x; };
      const T = (o) => D.cmTasks.push(Object.assign({ id: nid('CMT'), se: s.id, st: 'Pending', at: 'confirmed' }, o));
      const tpl = i % 5;
      if (tpl === 0) {
        const call = M({ from: 'm', k: 'call', day: 3, min: toMin('17:40'), call: { dir: 'out', dur: 370 + J * 7, rec: true, sumSt: 'ready', sum: {
          disc: `Discussed ${NW} overdue repeat-order customers in ${area} and how to recover their orders this week.`,
          take: [`${NW[0].toUpperCase() + NW.slice(1)} regular customers are past their usual reorder date, including ${c[0]} and ${c[1]}.`, `${c[2]} is holding back until a pending credit note is cleared.`, `${f} agreed to visit or call all ${NW} by Friday.`],
          next: [{ t: `Contact the ${NW} overdue repeat-order customers`, who: 's', due: 'Fri 13 Nov', on: true }, { t: `Check the credit note for ${c[2]} with accounts`, who: 'm', due: 'Wed 11 Nov', on: true }], conf: true,
          tr: [['Manager', `${f}, ${NW} of your regulars haven’t reordered — ${c[0]}, ${c[1]} and ${NN - 2} more.`], [f, `Haan sir, ${c[2]} ka credit note pending hai, isliye ruke hain.`], ['Manager', `I’ll check the credit note with accounts. Can you cover all ${NW} by Friday?`], [f, 'Yes sir, Friday tak sab cover kar dunga.']] } } });
        T({ t: `Contact the ${NW} overdue repeat-order customers`, who: 's', due: 'Fri 13 Nov', prog: [NN - 2, NN], rem: [c[4], c[5]], src: call.id });
        T({ t: `Check the credit note for ${c[2]} with accounts`, who: 'm', due: 'Wed 11 Nov', st: 'Done', src: call.id });
        M({ from: 's', k: 'text', day: 2, min: toMin('12:15'), tx: `Sir, ${c[0]} and ${c[1]} both ordered today.` });
        M({ from: 'm', k: 'text', day: 2, min: toMin('12:20'), tx: 'Great, keep going. Let me know about the rest.' });
        M({ from: 's', k: 'text', day: 1, min: toMin('18:05'), tx: `${NN - 2} done sir. ${c[4]} was closed, ${c[5]} asked me to come on Thursday.` });
        M({ from: 'm', k: 'voice', day: 1, min: toMin('18:12'), vd: 24, tx: 'Good work. Try to close the remaining two before Friday, and tell me if you need an offer for them.' });
        M({ from: 's', k: 'voice', day: 0, min: toMin('09:41'), vd: 38, un: true, tx: `Reached ${area}, starting the beat. Will try ${c[4]} again today.` });
      } else if (tpl === 1) {
        const call = M({ from: 'm', k: 'call', day: 2, min: toMin('16:20'), call: { dir: 'out', dur: 285 + J * 7, rec: true, sumSt: 'ready', sum: {
          disc: `Reviewed ${f}’s falling Partnr share and which customers to pitch Partnr 20W40 to.`,
          take: [`Partnr share dropped this week; most customers are buying ${(ms[0] && ms[0].otherOilBrand) || 'Castrol'} oil.`, `${c[0]} and ${c[1]} are open to a trial pack.`, 'Needs fresh sample packs from the dark store.'],
          next: [{ t: 'Pitch Partnr 20W40 at every visit this week', who: 's', due: 'Sat 14 Nov', on: true }, { t: `Arrange ${NN * 2} sample packs at ${store}`, who: 'm', due: 'Wed 11 Nov', on: true }], conf: true,
          tr: [['Manager', `${f}, your Partnr share is down this week. What are customers saying?`], [f, 'Sir, most are on Castrol. Trial ke liye samples chahiye.'], ['Manager', 'I’ll arrange ten sample packs. Pitch 20W40 at every visit.']] } } });
        T({ t: 'Pitch Partnr 20W40 at every visit this week', who: 's', due: 'Sat 14 Nov', src: call.id });
        T({ t: `Arrange ${NN * 2} sample packs at ${store}`, who: 'm', due: 'Wed 11 Nov', src: call.id });
        M({ from: 's', k: 'text', day: 1, min: toMin('11:30'), tx: 'Sir, samples kab tak aayenge? Two customers are ready for a trial.' });
        M({ from: 'm', k: 'text', day: 1, min: toMin('11:42'), tx: 'Tomorrow morning at the store. Collect them before your beat.' });
        M({ from: 's', k: 'call', day: 0, min: toMin('09:55'), un: true, call: { dir: 'in', miss: true, dur: 0 } });
        M({ from: 's', k: 'text', day: 0, min: toMin('09:57'), un: true, tx: 'Sir, please call back when free.' });
      } else if (tpl === 2) {
        M({ from: 'm', k: 'text', day: 4, min: toMin('10:05'), tx: 'You checked in at 10:20 again today. Please check in by 9:30.' });
        M({ from: 's', k: 'text', day: 4, min: toMin('10:09'), tx: 'Sorry sir, bike problem. Will be on time from tomorrow.' });
        const call = M({ from: 'm', k: 'call', day: 1, min: toMin('09:50'), call: { dir: 'out', dur: 150 + J * 7, rec: true, sumSt: 'ready', sum: {
          disc: 'Quick check-in on punctuality and the day’s beat.', take: ['On time for the last three days.', `Today’s beat covers ${area}; ${c[0]} is the priority visit.`],
          next: [{ t: `Visit ${c[0]} before noon`, who: 's', due: 'Mon 9 Nov', on: true }], conf: true, tr: [['Manager', `Good to see you on time, ${f}. What’s the plan today?`], [f, `${area} beat, ${c[0]} first.`]] } } });
        T({ t: `Visit ${c[0]} before noon`, who: 's', due: 'Mon 9 Nov', st: 'Done', src: call.id });
        M({ from: 'm', k: 'text', day: 0, min: toMin('09:20'), st: 'delivered', tx: 'Good start today. Keep it up.' });
      } else if (tpl === 3) {
        M({ from: 's', k: 'text', day: 0, min: toMin('10:12'), un: true, tx: `Sir, ${c[0]} wants 5% extra on 2 packs of 20W40. Can I offer it?` });
      } else {
        const call = M({ from: 's', k: 'call', day: 1, min: toMin('15:10'), call: { dir: 'in', dur: 200 + J * 7, rec: true, sumSt: 'ready', sum: {
          disc: `${f} called about a delayed delivery for ${c[0]}.`, take: [`${c[0]}’s order from Saturday has not been delivered.`, 'The customer is threatening to move to another supplier.'],
          next: [{ t: `Escalate the delivery delay for ${c[0]} to the dark store`, who: 'm', due: 'Today', on: true }, { t: `Update ${c[0]} once the delivery is dispatched`, who: 's', due: 'Wed 11 Nov', on: true }], conf: true,
          tr: [[f, `Sir, ${c[0]} ka order Saturday se deliver nahi hua.`], ['Manager', 'I’ll escalate it to the store right now. Keep the customer informed.']] } } });
        T({ t: `Escalate the delivery delay for ${c[0]} to the dark store`, who: 'm', due: 'Today', src: call.id });
        T({ t: `Update ${c[0]} once the delivery is dispatched`, who: 's', due: 'Wed 11 Nov', src: call.id });
        M({ from: 's', k: 'text', day: 0, min: toMin('10:30'), un: true, tx: `Order dispatched for ${c[0]} sir, reaching by 2 pm.` });
      }
      // extra call history so Today / Yesterday / earlier days read like a real log (recorded calls carry a summary; unrecorded and missed calls never do)
      const R = (day, t, dir, dur, rec, sum) => M({ from: dir === 'out' ? 'm' : 's', k: 'call', day, min: toMin(t), call: { dir, dur, rec, sumSt: sum ? 'ready' : null, sum: sum ? Object.assign({ conf: true, tr: [['Manager', `Hi ${f}, quick check-in.`], [f, 'Ji sir.']] }, sum) : null } });
      const v = i % 7;
      if (v === 0) R(0, '09:12', 'out', 96 + J * 3, false);
      if (v === 1) R(0, '08:58', 'in', 142 + J * 2, true, { disc: `${f} shared the day’s beat plan for ${area} and asked about stock of Partnr 20W40.`, take: [`Beat starts in ${area} with ${c[1]}.`, 'Dark store is low on 20W40 1L packs.'], next: [{ t: `Check 20W40 stock at ${store}`, who: 'm', due: 'Today', on: true }] });
      if (v === 2) M({ from: 'm', k: 'call', day: 0, min: toMin('10:05'), call: { dir: 'out', miss: true, dur: 0 } });
      if (v === 3) R(1, '18:22', 'out', 228 + J * 4, true, { disc: `End-of-day review: ${f} closed ${NN - 2} orders and flagged ${c[3]} for a credit issue.`, take: [`${NN - 2} orders placed today, mostly brake parts.`, `${c[3]} wants 15-day credit before reordering.`], next: [{ t: `Raise a credit request for ${c[3]}`, who: 's', due: dueL(1), on: true }] });
      if (v === 4) R(1, '12:40', 'in', 64 + J, false);
      if (v === 5) { R(2, '17:05', 'out', 310 + J * 5, true, { disc: `Coached ${f} on pitching Partnr filters alongside oil.`, take: ['Filter attach rate is low this week.', `${f} will bundle filters with every oil order.`], next: [{ t: 'Bundle filters with oil orders this week', who: 's', due: 'Sat 14 Nov', on: true }] }); M({ from: 's', k: 'call', day: 2, min: toMin('11:18'), call: { dir: 'in', miss: true, dur: 0 } }); }
      if (v === 6) R(3, '16:30', 'out', 185 + J * 2, false);
    });
  }

  /* ---------- selectors ---------- */
  const msgsOf = (se) => D.comms.filter((x) => x.se === se).sort((a, b) => b.day - a.day || a.min - b.min);
  const lastOf = (se) => { const a = msgsOf(se); return a[a.length - 1] || null; };
  const unreadOf = (se) => D.comms.filter((x) => x.se === se && x.from === 's' && x.un).length;
  const tasksOf = (se) => D.cmTasks.filter((t) => t.se === se);
  // 17 Nov audit — one commitment store shared with Nudges › Follow-ups: Manager tasks (D.tasks) + call next-steps (D.cmTasks)
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const dueOver = (due) => { if (!due || /^(Today|Tomorrow|This week)/.test(due)) return false; if (/Overdue/.test(due)) return true; const m = String(due).match(/(\d{1,2}) ([A-Z][a-z]{2})/); if (!m || MON[m[2]] == null) return false; const d = new Date(D.now.getFullYear(), MON[m[2]], +m[1]); return d < new Date(D.now.getFullYear(), D.now.getMonth(), D.now.getDate()); };
  P.commitments = () => { seed();
    const a = (D.tasks || []).map((t) => { const done = t.status === 'Done'; return { id: t.id, src: 'task', srcL: 'Task', title: t.title, se: t.se, due: t.due, status: t.status, outcome: t.outcome, done, open: !done, overdue: !done && t.due === 'Overdue' }; });
    const b = D.cmTasks.map((t) => { const done = t.st === 'Done'; return { id: t.id, src: 'call', srcL: t.who === 'm' ? 'Call · your action' : 'Call · SE action', title: t.t, se: t.se, due: t.due, status: done ? 'Done' : 'Open', outcome: t.prog ? t.prog[0] + ' of ' + t.prog[1] + ' done' : null, done, open: !done, overdue: !done && dueOver(t.due) }; });
    return a.concat(b); };
  const openT = (t) => t.st !== 'Done';
  const lastCall = (se) => msgsOf(se).filter((x) => x.k === 'call' && x.call.sum && x.call.sumSt === 'ready').pop() || null;
  const missedOf = (se) => D.comms.filter((x) => x.se === se && x.k === 'call' && x.call.miss && x.un).length;
  const preview = (x) => { if (!x) return 'No messages yet'; const who = x.from === 'm' ? 'You: ' : x.by ? String(D.seById[x.by] ? D.seById[x.by].name : x.by).split(' ')[0] + ': ' : '';
    if (x.k === 'text') return who + x.tx; if (x.k === 'voice') return `${who}Voice note · ${mmss(x.vd)}`;
    return x.call.miss ? 'Missed call' : `${x.call.dir === 'out' ? 'Outgoing' : 'Incoming'} call · ${mmss(x.call.dur)}`; };
  const fuOver = (se) => D.mechanics.filter((m) => m.se === se && m.followUp && /Overdue/.test(m.followUp.due)).length;
  const progL = (t) => (t.prog ? `${t.prog[0]} of ${t.prog[1]} done` : '');
  // continuity line: what was last discussed + where the agreed actions stand (only from recorded history)
  function lastDisc(se) {
    const c = lastCall(se); if (!c) return null; const ts = tasksOf(se).filter((t) => t.src === c.id);
    const pg = ts.find((t) => t.prog); const done = ts.filter((t) => !openT(t)).length;
    const st = pg ? `${pg.prog[0]} of ${pg.prog[1]} follow-ups are completed; ${pg.prog[1] - pg.prog[0]} remain pending.` : ts.length ? `${done} of ${ts.length} agreed action${ts.length === 1 ? '' : 's'} completed.` : '';
    return { c, text: c.call.sum.disc, st };
  }
  function talkingPoints(s) {
    const out = [];
    commitsOf(s.id).filter(openT).forEach((t) => {
      if (t.prog) out.push(`Ask about the ${t.prog[1] - t.prog[0]} remaining customers${t.rem ? ` (${t.rem.join(', ')})` : ''} and whether another visit is required.`);
      else if (t.who === 's') out.push(`Check progress on “${t.t}” (due ${t.due}).`);
      else out.push(`Update ${first(s)} on your action: “${t.t}”.`);
    });
    const ms = msgsOf(s.id); const lm = ms[ms.length - 1];
    if (lm && lm.from === 's' && lm.k === 'text') out.push(`Reply to their latest message: “${lm.tx}”`);
    const miss = ms.filter((x) => x.k === 'call' && x.call.miss && x.day === 0).pop(); if (miss) out.push(`They tried to call you at ${hm(miss.min)} — ask what they needed.`);
    const fo = fuOver(s.id); if (fo && out.length < 4) out.push(`${fo} customer follow-up${fo === 1 ? ' is' : 's are'} overdue in their book (field data).`);
    return out.slice(0, 4);
  }

  /* ---------- message rendering ---------- */
  const ticks = (x) => (x.from !== 'm' || x.k === 'call' ? '' : `<span class="cm-tk ${x.st}" title="${x.st === 'read' ? 'Read' : x.st === 'delivered' ? 'Delivered' : 'Sent'}">${ci(x.st === 'sent' ? 'check' : 'dchk', 14)}</span>`);
  const wave = (id, n = 34) => { const r = D.seeded('vn' + id); return Array.from({ length: n }, () => `<i style="height:${(25 + r() * 75).toFixed(0)}%"></i>`).join(''); };
  function voiceB(x, cls) {
    const pl = S.play && S.play.id === x.id; const pos = pl ? S.play.pos : 0; const len = x.vd || 1;
    const who = x.from === 'm' ? D.manager : D.seById[x.by] || D.seById[x.se];
    const r = D.seeded('vn' + x.id); const bars = Array.from({ length: 70 }, () => `<i style="height:${(5 + r() * 19).toFixed(0)}px"></i>`).join('');
    return `<div class="cm-vn2 ${cls || ''}" data-vn="${x.id}"><button class="cm-pb2" data-act="cmPlay" data-id="${x.id}" aria-label="${pl && S.play.on ? 'Pause' : 'Play'} voice note">${ci(pl && S.play.on ? 'pause' : 'play', 18)}</button>
      <span class="cm-vw"><span class="cm-wv cm-wv2" style="--p:${(pos / len * 100).toFixed(1)}%">${bars}<b class="dot"></b></span><span class="cm-vd">${mmss(pl ? pos : x.vd)}</span></span>
      ${who && cls !== 'wide' ? `<span class="cm-vav">${P.av(who.name, who.photo, 'sm')}<span class="mic">${ci('mic', 11)}</span></span>` : ''}</div>`;
  }
  // AI call summary shown in full wherever the call appears (thread, call log, phone) — read-only, generated from the recording
  function sumBlock(x, inPhone) {
    const c = x.call; const sm = c.sum; const s = D.seById[x.se];
    if (c.sumSt === 'processing') return `<div class="cm-cs proc"><span class="cm-spin"></span>Generating AI summary from the recording…</div>`;
    if (!sm) return '';
    const who = (n) => (n.who === 'm' ? 'You' : esc(first(s)));
    const nx = sm.next.map((n, i) => (sm.conf ? `<li class="cf">${ci('check', 12)}<span><b>${esc(n.t)}</b><em>${who(n)} · due ${esc(n.due)}</em></span></li>`
      : `<li><label><input type="checkbox" data-ch="cmNx" data-id="${x.id}" data-i="${i}" ${n.on ? 'checked' : ''}><span><b>${esc(n.t)}</b><em>${who(n)} · due ${esc(n.due)}</em></span></label></li>`)).join('');
    if (!sm.tr) return `<div class="cm-sum2 ${inPhone ? 'ph' : ''}"><div class="h"><b>AI summary unavailable — showing logged outcome</b></div><p>${esc(sm.disc || 'No outcome logged.')}</p>${sm.next && sm.next.length ? `<h6>Next actions</h6><ul class="nx">${nx}</ul>` : ''}</div>`;
    return `<div class="cm-sum2 ${inPhone ? 'ph' : ''}"><div class="h">${ci('sparkle', 13)}<b>AI call summary</b></div>
      <h6>Discussion</h6><p>${esc(sm.disc)}</p>
      <h6>Key takeaways</h6><ul class="tk">${sm.take.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <h6>Next actions ${sm.conf ? '<span class="cm-ok">Confirmed · tracked</span>' : '<span class="cm-pend">Tick what was agreed</span>'}</h6><ul class="nx">${nx}</ul>
      <div class="ft">${sm.conf ? '' : `<button class="btn xs primary" data-act="cmConfirm" data-id="${x.id}">${ci('check', 12)}Confirm follow-ups</button>`}${inPhone ? '' : `<button class="linkbtn" data-act="cmSum" data-id="${x.id}">Recording &amp; transcript</button>`}</div></div>`;
  }
  // compact WhatsApp-style call record in the timeline; a connected recorded call opens its details (recording, transcript, AI summary)
  function callCard(x) {
    const c = x.call; const ic = c.miss ? 'pmiss' : c.dir === 'out' ? 'pout' : 'pin';
    const lbl = c.cancel ? 'Call cancelled' : c.miss ? (c.dir === 'in' ? 'Missed call' : 'No answer') : c.dir === 'out' ? 'Outgoing call' : 'Incoming call';
    const ok = !c.miss && !c.cancel; const open = ok && (c.rec || c.sum || c.sumSt === 'processing');
    const sub = ok ? `${mmss(c.dur)}${c.rec ? ' · Recorded' : ''}${c.sumSt === 'processing' ? ' · summarising…' : open ? ' · tap for summary' : ''}` : c.dir === 'in' ? 'Tap Call to call back' : 'Didn’t pick up';
    const inner = `<span class="i ${c.miss ? 'neg' : ''}">${ci(ic, 18)}</span><span class="l"><b>${lbl}</b><small>${sub}</small></span><span class="t">${hm(x.min)}</span>`;
    return `<div class="cm-ce2 ${x.from === 'm' ? 'm' : 's'}" id="cmm-${x.id}">${open ? `<button class="cm-cc" data-act="cmCallD" data-id="${x.id}" title="Open recording, transcript and AI summary">${inner}</button>` : `<span class="cm-cc">${inner}</span>`}</div>`;
  }
  function bubble(x) {
    if (x.k === 'call') return callCard(x);
    if (x.k === 'nudge') { const you = x.src === 'Manual'; const sc = x.nst === 'Completed' ? 'pos' : /Read|Acknowledged/.test(x.nst) ? 'info' : 'mut';
      return `<div class="cm-ndg ${you ? 'm' : ''}" id="cmm-${x.id}"><div class="nc"><div class="nh">${ci('send', 12)}<b>Nudge</b><span>${you ? 'from you' : 'sent by system'}</span></div><p>${esc(x.tx)}</p><div class="nf"><span class="cm-sp ${sc}">${esc(x.nst === 'Completed' ? 'Done' : x.nst)}</span>${x.out ? `<span>${esc(x.out)}</span>` : ''}<em>${hm(x.min)}</em></div></div></div>`; }
    const body = x.k === 'voice' ? voiceB(x) + (x.tx ? `<div class="cm-vt">“${esc(x.tx)}”</div>` : '') : `<div class="cm-tx">${esc(x.tx)}</div>`;
    const snd = x.from === 's' && x.by ? `<div class="cm-snd">${esc(D.seById[x.by] ? D.seById[x.by].name : x.by)}</div>` : '';
    return `<div class="cm-b ${x.from}" id="cmm-${x.id}"><div class="cm-bb ${x.k}">${snd}${body}<div class="cm-meta">${hm(x.min)}${ticks(x)}</div></div></div>`;
  }
  const inMode = (x, mode) => (mode === 'call' ? x.k === 'call' : true);
  function thread(s, where, hl, mode) {
    let ms = msgsOf(s.id).slice();
    // nudges from the Nudges module stay distinguishable in the message timeline
    if (mode !== 'call') D.nudges.filter((n) => n.se === s.id && n.sentAgo <= 4 * 1440 && n.source !== 'Call').slice(0, 4).forEach((n) => { const at = D.nowMin - n.sentAgo; const day = at >= 0 ? 0 : Math.ceil(-at / 1440); ms.push({ id: n.id, k: 'nudge', day, min: ((at % 1440) + 1440) % 1440, tx: n.text, nst: n.status, src: n.source, out: n.outcome }); });
    ms = ms.filter((x) => inMode(x, mode)).sort((a, b) => b.day - a.day || a.min - b.min);
    if (!ms.length) return mode === 'call' ? `<div class="cm-empty">${ci('phone', 28)}<b>No calls with ${esc(first(s))} yet</b><span>Calls you make or receive appear here with their recording and AI summary.</span></div>`
      : `<div class="cm-empty">${ci('chat', 28)}<b>No messages with ${esc(first(s))} yet</b><span>Send a message or a voice note. Everything you exchange will appear here.</span></div>`;
    let d = null; const out = [];
    ms.forEach((x) => { if (x.day !== d) { d = x.day; out.push(`<div class="cm-day"><span>${dayL(d)}</span></div>`); } out.push(bubble(x).replace(`id="cmm-${x.id}"`, `id="cmm-${x.id}"${hl === x.id ? ' data-hl="1"' : ''}`)); });
    return out.join('');
  }
  /* ================= 20 Nov 2026 redesign (user: "more modern and structured") =================
     · Inbox grouped by what the CM owes: Needs you · Recent · No conversation yet (collapsed). Unread is a row style, not a group.
     · Nothing open → a Today panel (who is waiting, calls worth making, promises due, yesterday's calls). Never a blank pane.
     · An SE open → thread in the middle, a fixed context rail on the right (today, 4 KPIs, commitments, nudges, last call, one AI suggestion).
     · One composer with Message | Nudge: a nudge asks for something measurable and is tracked; a message is conversation.
     · One commitments list (D.tasks + call next-steps) and one unread rule (unread SE messages + missed calls not returned). */
  const agoL = (m) => (m < 60 ? `${Math.max(1, Math.round(m))} min` : m < 1440 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} d`);
  const short = (s) => esc(P.storeName(s.store).replace(/ \(.*\)/, ''));
  const seArea = (s) => { const st = D.storeById[s.store] || {}; const c = D.cityById && D.cityById[st.city || s.city]; return (c && c.name) || st.city || s.city || '—'; }; // city of the SE's dark store (no area level)
  const lastIn = (se, mode) => { const a = msgsOf(se).filter((x) => inMode(x, mode)); return a[a.length - 1] || null; };
  const ageOf = (x) => Math.max(0, x.day * 1440 + D.nowMin - x.min);
  const tOrd = (x) => -x.day * 1440 + x.min;
  const unIn = (se, mode) => D.comms.filter((x) => x.se === se && x.from === 's' && x.un && inMode(x, mode || 'msg')).length;
  const xy = (a, b) => `${P.num(a)}<small> / ${P.num(b)}</small>`;
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const TODAY_S = D.now.getDate() + ' ' + MN[D.now.getMonth()];
  const dueNow = (t) => t.overdue || /^today/i.test(String(t.due)) || String(t.due).includes(TODAY_S);

  // per-render memo: exceptions and commitments are read many times while one page draws
  let MEMO = null;
  const memo = () => { const k = [D.comms.length, D.comms.filter((x) => x.un).length, D.cmTasks.length, D.cmTasks.filter((t) => t.st === 'Done').length, (D.tasks || []).length, (D.tasks || []).filter((t) => t.status === 'Done').length, Math.floor(D.nowMin)].join('|');
    if (!MEMO || MEMO.k !== k) MEMO = { k, ex: {}, cm: null, kp: {} }; return MEMO; };
  const allCommits = () => { const m = memo(); if (!m.cm) m.cm = P.commitments ? P.commitments() : []; return m.cm; };
  // one commitments list per SE, in one shape (t, who, due, open, overdue, prog)
  const commitsOf = (se) => allCommits().filter((t) => t.se === se).map((t) => { const raw = t.src === 'call' ? D.cmTasks.find((x) => x.id === t.id) : null;
    return Object.assign({}, t, { t: t.title, who: raw ? raw.who : 's', prog: raw ? raw.prog : null, rem: raw ? raw.rem : null, st: t.done ? 'Done' : 'Pending' }); });
  // exceptions for one SE: what the CM owes them right now
  const exOf = (se) => { const m = memo(); if (m.ex[se]) return m.ex[se];
    const ms = D.comms.filter((x) => x.se === se); const mx = (a) => a.reduce((v, x) => Math.max(v, tOrd(x)), -1e9);
    const lastM = mx(ms.filter((x) => x.from === 'm')); const lastOut = mx(ms.filter((x) => x.k === 'call' && x.call.dir === 'out' && !x.call.cancel));
    const lastS = ms.filter((x) => x.from === 's' && x.k !== 'call').sort((a, b) => tOrd(b) - tOrd(a))[0] || null;
    const wait = lastS && tOrd(lastS) > lastM ? ageOf(lastS) : null;
    const missX = ms.filter((x) => x.k === 'call' && x.call.miss && x.call.dir === 'in' && tOrd(x) > lastOut).sort((a, b) => tOrd(b) - tOrd(a))[0] || null;
    const odc = commitsOf(se).filter((t) => t.overdue).length;
    const stale = !ms.some((x) => x.from === 'm' && x.day < 7);
    let why = null;
    if (wait != null) why = { t: 'Waiting ' + agoL(wait), c: wait > 120 ? 'neg' : 'warn', age: wait };
    else if (missX) why = { t: 'Missed call ' + (missX.day ? dayL(missX.day) : hm(missX.min)), c: 'neg', age: ageOf(missX) };
    else if (odc) why = { t: odc === 1 ? 'Promise overdue' : odc + ' promises overdue', c: 'neg', age: -1 };
    return (m.ex[se] = { wait, unans: wait != null && wait > 120, missnr: !!missX, missX, odc, stale, need: !!why, why, lastS }); };
  const unreadMsgs = () => D.comms.filter((x) => x.from === 's' && x.un && x.k !== 'call').length;
  const missedOpen = () => P.uniq(D.comms.map((x) => x.se)).filter((se) => exOf(se).missnr).length;
  P.cmUnread = () => unreadMsgs() + missedOpen(); // the one unread rule: header badge, sidebar badge and drawer subtitle

  // the four accountable KPIs, month to date, against what is expected by now (behind < 90%, far behind < 70%)
  function kpiRows(s) { const m = memo(); if (m.kp[s.id]) return m.kp[s.id];
    const p = (s.p && s.p.mtd) || {}; const nExp = ((s.target && s.target.newc) || 0) * ((D.periodDays.mtd || D.elapsedDays || 1) / (D.monthDays || 25));
    const set = new Set(s.mechs || []); const u = new Set(); (D.orders || []).forEach((o) => { if (o.se === s.id && !o.kam && o.status !== 'Cancelled' && o.daysAgo <= D.now.getDate() - 1 && set.has(o.mech)) u.add(o.mech); });
    const r = (k, l, v, e, f) => { const q = e ? (v || 0) / e : null; return { k, l, v: f(v || 0), e: f(Math.round(e || 0)), p: q, c: q == null ? '' : q < 0.7 ? 'neg' : q < 0.9 ? 'warn' : 'pos' }; };
    return (m.kp[s.id] = [r('gmv', 'Retail GMV', p.gmv, p.tgt, P.inr), r('partnr', 'Partnr GMV', p.partnr, p.ptgt, P.inr), r('newc', 'New customers', p.newc, nExp, P.num),
      { k: 'uniq', l: 'Unique ordering customers', v: P.num(u.size), e: P.num(set.size), p: null, c: '', sub: 'of assigned' }]); }
  const behind = (s) => kpiRows(s).some((r) => r.c === 'neg' || r.c === 'warn');
  const worst = (s) => kpiRows(s).filter((r) => r.p != null).sort((a, b) => a.p - b.p)[0];
  const lapsing = (s) => (D.mechanics || []).filter((m) => m.se === s.id && m.lastOrderDays >= 60 && m.lastOrderDays <= 150 && m.lastVisitDays >= 14);
  const onDuty = (s) => s.att && (s.att.status === 'in' || s.att.status === 'late');
  const stPill = (s) => { const st = P.ATT[s.att.status] || ['—']; const c = s.att.status === 'nci' || s.att.status === 'absent' ? 'neg' : s.att.status === 'late' ? 'warn' : onDuty(s) ? 'pos' : /leave|off/.test(s.att.status) ? 'info' : 'mut'; return `<span class="cm-sp ${c}">${esc(st[0])}</span>`; };

  /* ---------- nudges: what fits this SE now, the daily budget and no repeats ---------- */
  const NBUDGET = 6; // nudges per SE per day (Nudges module, 19 Nov)
  const KW = { n11: /behind|day pace|expected by now|target/i, pg: /partnr/i, n13: /gate/i, x7: /lapsing|regulars|haven.t ordered/i, n5: /visits|shops (on|left)/i };
  const todayNudges = (s) => D.nudges.filter((n) => n.se === s.id && n.sentAgo <= D.nowMin && n.source !== 'Call');
  const sentToday = (s, code) => { if (code === 'n19') return null; const n = todayNudges(s).find((x) => x.code === code || (!x.code && KW[code] && KW[code].test(x.text))); return n ? `Sent by ${n.source === 'Manual' ? 'you' : 'system'} at ${hm(D.nowMin - n.sentAgo)}` : null; };
  function nudgeSugs(s) {
    const f = first(s); const out = []; const td = (s.p && s.p.today) || {}; const m = (s.p && s.p.mtd) || {};
    const pend = ((D.beats[s.id] || {}).visits || []).filter((v) => v.status !== 'done');
    if (onDuty(s) && td.tgt && td.gmv < 0.8 * td.tgt) out.push({ code: 'n11', t: 'Behind today’s target', tx: `${f}, you're at ₹${P.num(td.gmv)} today against ₹${P.num(td.tgt)} expected by now. Can you close 2 more orders before 6 PM?`, fix: 'day pace back to 80% of expected' });
    if (m.ptgt && m.partnr < 0.9 * m.ptgt) out.push({ code: 'pg', t: 'Push Partnr products', tx: `${f}, Partnr sales are at ₹${P.num(m.partnr)} of ₹${P.num(Math.round(m.ptgt))} expected this month. Pitch Partnr 20W40 at every visit today.`, fix: 'Partnr GMV back on pace' });
    if (s.gate === 'atrisk') out.push({ code: 'n13', t: 'Incentive gate still locked', tx: `${f}, your weekly gate is at ${P.pct(s.gatePct || 0)}. ${Math.max(1, Math.round((1 - (s.gatePct || 0)) * 6))} new customers unlock it.`, fix: 'gate met by week close' });
    const lp = lapsing(s); if (lp.length) out.push({ code: 'x7', t: 'Customers lapsing', tx: `${f}, ${lp.length} regular${lp.length === 1 ? ' hasn’t' : 's haven’t'} ordered in 60+ days, including ${lp[0].name}. Visit or call them this week.`, fix: 'visits or orders from these customers' });
    if (onDuty(s) && pend.length) out.push({ code: 'n5', t: 'Shops left to visit', tx: `${f}, ${pend.length} shop${pend.length === 1 ? '' : 's'} on today’s plan ${pend.length === 1 ? 'is' : 'are'} still to visit. Can you cover ${pend.length === 1 ? 'it' : 'them'} before 6 PM?`, fix: 'visits done' });
    out.push({ code: 'n19', t: 'Your own instruction', tx: '', fix: 'the linked action is done', custom: true });
    return out;
  }

  /* ================= 20 Nov 2026, second pass (user: "too typical, earlier was better") =================
     · One messenger like before: all conversations on the left (filter by All · Unread · SEs · Leadership · Groups), the
       conversation on the right, an empty pane until one is opened. No KPI row, no side rail.
     · An AI "Needs You" card above the messenger lists what is owed (leadership asks, SEs waiting, missed calls, promises),
       like My Team's Reach out today; each tile filters the list or opens the conversation.
     · Conversations are not only SEs: the CM's leadership (VP of Sales, National Distribution Head) and groups
       (the CM's team group, the CMs' group, the leadership announcements channel). */
  const CT = () => D.cmContacts || {};
  const isSE = (id) => !!D.seById[id];
  const cvKind = (id) => (isSE(id) ? 'se' : (CT()[id] || {}).kind || 'se');
  const cvName = (id) => (isSE(id) ? D.seById[id].name : (CT()[id] || {}).name || id);
  const cvFirst = (id) => (isSE(id) ? first(D.seById[id]) : cvKind(id) === 'group' ? cvName(id) : String(cvName(id)).split(' ')[0]);
  const cvAv = (id, cls) => (isSE(id) ? P.av(D.seById[id].name, D.seById[id].photo, cls) : cvKind(id) === 'group' ? `<span class="cm-gav ${cls || ''}">${ci(CT()[id].ico || 'users', cls === 'cm-hav' ? 20 : 17)}</span>` : P.av(CT()[id].name, CT()[id].photo || null, cls));
  const cvSub = (id) => { if (isSE(id)) { const s = D.seById[id]; return `${short(s)} · ${esc(seArea(s))}`; } const c = CT()[id]; return c.kind === 'group' ? `${c.members.length} members${c.ro ? ' · announcements only' : ''}` : esc(c.role); };
  const sndName = (x) => (x.by ? (D.seById[x.by] ? D.seById[x.by].name : x.by) : '');

  /* leadership + groups: same storage as SE threads (D.comms, keyed by conversation id) */
  function seedX() {
    if (D._cmSeedX) return; D._cmSeedX = 1;
    const M = D.manager || {}; const vp = (M.vp || {}).name || 'Meera Kapoor', ndh = (M.reportsTo || {}).name || 'Rakesh Sinha';
    const team = P.ses().map((s) => s.id); const CMS = ['Pooja Bansal', 'Sandeep Arora', 'Kunal Mehra', 'Neha Gupta', 'Vikram Rao', 'Rohit Malhotra'];
    D.cmContacts = {
      VP: { kind: 'lead', name: vp, role: 'VP of Sales' },
      NDH: { kind: 'lead', name: ndh, role: 'National Distribution Head · you report to them' },
      'G-TEAM': { kind: 'group', name: 'NC1 Team · All SEs', members: team, admin: 1, ico: 'users' },
      'G-CMS': { kind: 'group', name: 'North CMs', members: [ndh].concat(CMS), ico: 'users' },
      'G-LEAD': { kind: 'group', name: 'Partnr Sales North · Announcements', members: [vp, ndh].concat(CMS), ro: 1, ico: 'megaphone' },
    };
    const M2 = (se, o) => D.comms.push(Object.assign({ id: nid('MSG'), se, st: 'read', un: false, k: 'text' }, o));
    const pick = (i) => team[i % Math.max(1, team.length)];
    M2('VP', { from: 's', day: 2, min: toMin('18:10'), tx: 'Amit, thanks for the NC1 numbers last week. Keep the Partnr push going into the month end.' });
    M2('VP', { from: 'm', day: 2, min: toMin('18:32'), tx: 'Thank you, Meera. We’re opening every visit with the Partnr offer.' });
    M2('VP', { from: 's', day: 0, min: toMin('10:00'), tx: 'Best week on Partnr GMV in North. Share one shop story from your team in the Friday review.' });
    M2('VP', { from: 'm', day: 0, min: toMin('10:20'), tx: 'Will do. Noida Sector 18 has a good one, I’ll bring it on Friday.' });
    M2('VP', { from: 's', day: 0, min: toMin('15:00'), un: true, ask: 'Confirm the new scheme price reached every shop', tx: 'New scheme price is live from today. Please confirm your SEs have shared it with every shop on their beat before the first order.' });
    M2('NDH', { from: 'm', day: 1, min: toMin('19:05'), tx: 'Rakesh, Faridabad is short on new customers this week. I’ve moved two SEs onto first-order visits.' });
    M2('NDH', { from: 's', day: 1, min: toMin('19:20'), tx: 'Good. Share the numbers tomorrow evening.' });
    M2('NDH', { from: 's', day: 0, min: toMin('11:30'), tx: 'Drive today: pitch the new display kit at every Gold shop you visit. Show the sample, take a photo.' });
    M2('NDH', { from: 'm', day: 0, min: toMin('11:42'), tx: 'Noted. I’ve put it in today’s stand-up message to the team.' });
    M2('NDH', { from: 's', day: 0, min: toMin('13:00'), un: true, ask: 'Send the first-order count by 6 PM', tx: 'NC1 is behind on new customers this week. Push first-order visits before 4 PM and send me the count by 6 PM.' });
    M2('G-TEAM', { from: 'm', day: 0, min: toMin('08:40'), tx: 'Good morning team. Focus today: first orders, and open every visit with Partnr 20W40.' });
    M2('G-TEAM', { from: 's', by: pick(3), day: 0, min: toMin('08:52'), tx: 'Ok sir.' });
    M2('G-TEAM', { from: 'm', day: 0, min: toMin('11:45'), tx: 'Drive today: show the new display kit at every Gold shop you visit and send a photo here.' });
    M2('G-TEAM', { from: 's', by: pick(7), day: 0, min: toMin('12:30'), k: 'text', tx: 'Done at Singh Auto, photo shared in the app.' });
    M2('G-TEAM', { from: 's', by: pick(11), day: 0, min: toMin('15:20'), un: true, ask: 'Answer a question about the scheme price', tx: 'Sir, does the new scheme price apply to Partnr 20W40 as well?' });
    M2('G-CMS', { from: 's', by: ndh, day: 0, min: toMin('09:15'), tx: 'Morning all. The weekly review moves to Friday 4 PM.' });
    M2('G-CMS', { from: 's', by: CMS[0], day: 0, min: toMin('09:40'), tx: 'Noted.' });
    M2('G-CMS', { from: 's', by: CMS[2], day: 0, min: toMin('14:10'), un: true, tx: 'Anyone tried the display kit at Gold shops? Getting good pull in Gurgaon.' });
    M2('G-LEAD', { from: 's', by: vp, day: 1, min: toMin('17:00'), tx: 'The Q4 incentive scheme draft is with your heads. Feedback by Monday.' });
    M2('G-LEAD', { from: 's', by: vp, day: 0, min: toMin('14:55'), un: true, tx: 'Scheme price update is live across North from today. Please cascade it to every SE.' });
  }
  P.cmSeed = () => { seed(); seedX(); };
  function seedHist() {
    if (D._cmSeedH) return; D._cmSeedH = 1;
    const ids = P.uniq(D.comms.map((x) => x.se)).filter((id) => D.seById[id]);
    ids.forEach((id, n) => { const s = D.seById[id]; const f = first(s); const st = P.storeName(s.store).replace(/ \(.*\)/, ''); const ms = (s.mechs || []).map((m) => (D.mechById[m] || {}).name).filter(Boolean);
      const L = [
        [['s', `Good morning sir, starting the beat from ${st}.`, '09:35'], ['m', 'Good. First orders first today, then the regulars.', '09:41']],
        [['s', `Sir, ${ms[0] || 'one of my regulars'} placed a ₹${(4 + (n % 5)) * 1000 + 600} order today.`, '13:10'], ['m', 'Well done. Ask them to try the Partnr 20W40 next time.', '13:22'], ['s', 'Sure sir.', '13:24']],
        [['m', 'Please share your count by 6 PM.', '16:30'], ['s', `${11 + (n % 6)} visits done, ${2 + (n % 3)} orders, sir.`, '17:55']],
        [['s', 'Sir, Partnr 20W40 stock is low at the dark store.', '11:05'], ['m', 'Noted. I’ll check with the warehouse and update you.', '11:20'], ['m', 'Stock arrives tomorrow morning.', '15:40'], ['s', 'Thank you sir.', '15:42']],
        [['s', `Sir, ${ms[1] || 'a customer'} wants a better price on filters.`, '12:15'], ['m', 'Offer the current scheme only. Call me if they insist.', '12:30']],
      ];
      L.forEach((day, i) => day.forEach(([from, tx, t]) => D.comms.push({ id: nid('MSG'), se: id, from, k: 'text', day: 4 + i, min: toMin(t), st: 'read', un: false, tx }))); });
  }

  /* what each conversation is waiting on from the CM */
  const askOf = (id) => { if (isSE(id)) return null; const ms = D.comms.filter((x) => x.se === id); const lastM = ms.filter((x) => x.from === 'm').reduce((a, x) => Math.max(a, tOrd(x)), -1e9);
    return ms.filter((x) => x.from === 's' && x.ask && tOrd(x) > lastM).sort((a, b) => tOrd(a) - tOrd(b))[0] || null; };
  const whyOf = (id) => { if (isSE(id)) { const e = exOf(id); return e.wait != null ? { t: 'Waiting ' + agoL(e.wait), c: e.wait > 120 ? 'neg' : 'warn' } : e.missnr ? { t: 'Missed call ' + (e.missX.day ? dayL(e.missX.day) : hm(e.missX.min)), c: 'neg' } : null; }
    const a = askOf(id); return a ? { t: (cvKind(id) === 'group' ? 'Question · ' : 'Waiting ') + agoL(ageOf(a)), c: ageOf(a) > 120 ? 'neg' : 'warn' } : null; };

  /* ---------- Needs You (AI, above the messenger) ---------- */
  function needsCard() {
    const ses = P.ses(); const ex = ses.map((s) => ({ s, e: exOf(s.id) }));
    const lead = ['VP', 'NDH', 'G-TEAM', 'G-CMS'].filter((id) => CT()[id]).map((id) => ({ id, a: askOf(id) })).filter((r) => r.a);
    const wait = ex.filter((r) => r.e.wait != null).sort((a, b) => b.e.wait - a.e.wait);
    const miss = ex.filter((r) => r.e.missnr);
    const odc = ex.filter((r) => r.e.odc); const odN = P.sum(odc, (r) => r.e.odc);
    const faces = (xs) => `<span class="cm-fp">${xs.slice(0, 4).map((s) => P.av(s.name, s.photo, 'sm')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span>`;
    const tile = (f, title, why, foot, act) => `<div class="cm-nt" role="button" tabindex="0" data-act="modal" data-n="cmNeed" data-f="${f}" aria-label="${esc(title)}: open the list">${foot}<b>${title}</b><span data-stop="1">${act}</span></div>`;
    const tiles = [];
    if (lead.length) { const r0 = lead[0]; tiles.push(tile('lead', `${lead.length} ${lead.length === 1 ? 'ask' : 'asks'} from leadership and groups`, lead.map((r) => `<span>${esc(cvFirst(r.id))}: ${esc(r.a.ask)}</span>`).join(''),
      `<span class="cm-fp">${lead.slice(0, 4).map((r) => cvAv(r.id, 'sm')).join('')}</span>`, lead.length > 1 ? `<button type="button" class="btn sm" data-act="modal" data-n="cmNeed" data-f="lead">Review all ${lead.length}</button>` : `<button type="button" class="btn sm" data-act="cmSel" data-se="${r0.id}" data-w="pg">${ci('chat', 14)}Open ${esc(cvFirst(r0.id))}</button>`)); }
    if (wait.length) tiles.push(tile('wait', `${wait.length} SE${wait.length === 1 ? '' : 's'} waiting on your reply`, wait.slice(0, 3).map((r) => `<span>${esc(first(r.s))} · ${agoL(r.e.wait)}</span>`).join(''), faces(wait.map((r) => r.s)),
      wait.length > 1 ? `<button type="button" class="btn sm" data-act="modal" data-n="cmNeed" data-f="wait">Review all ${wait.length}</button>` : `<button type="button" class="btn sm" data-act="cmSel" data-se="${wait[0].s.id}" data-w="pg">${ci('chat', 14)}Reply to ${esc(first(wait[0].s))}</button>`));
    // 25 Nov user: three cards on the Messages tab; a missed call to return is shown on the Calls tab
    if (miss.length && false) tiles.push(tile('missnr', `${miss.length} missed call${miss.length === 1 ? '' : 's'} to return`, miss.slice(0, 3).map((r) => `<span>${esc(first(r.s))} called at ${r.e.missX.day ? dayL(r.e.missX.day) : hm(r.e.missX.min)}</span>`).join(''), faces(miss.map((r) => r.s)),
      miss.length > 1 ? `<button type="button" class="btn sm" data-act="modal" data-n="cmNeed" data-f="missnr">Review all ${miss.length}</button>` : `<button type="button" class="btn sm" data-act="call" data-se="${miss[0].s.id}">${ci('phone', 14)}Call ${esc(first(miss[0].s))} back</button>`));
    if (odN) tiles.push(tile('odc', `${odN} promise${odN === 1 ? '' : 's'} overdue`, odc.slice(0, 3).map((r) => { const t = commitsOf(r.s.id).find((x) => x.overdue); return `<span>${esc(first(r.s))}: ${esc(t ? t.t : '')}</span>`; }).join(''), faces(odc.map((r) => r.s)),
      `<button type="button" class="btn sm" data-act="modal" data-n="cmNeed" data-f="odc">Review all ${odN}</button>`));
    const n = lead.length + wait.length + odc.length;
    return `<section class="cm-need cm-ai"><div class="cm-nh">${ci('sparkle', 16)}<h3>Needs your attention</h3>${tiles.length ? '' : '<span>Nothing is waiting on you.</span>'}</div>
      ${tiles.length ? `<div class="cm-ng">${tiles.join('')}</div>` : ''}</section>`;
  }
  P.A.cmNF = (d) => { S.f = S.f === d.f ? 'all' : d.f; S.kind = 'all'; };
  // 20 Nov user: "clicking on each should open a pop-up with the list"
  P.modals.cmNeed = (m) => {
    const ses = P.ses(); const ex = ses.map((s) => ({ s, e: exOf(s.id) })); const f = m.f; let rows = []; let title = '';
    const open = (id) => `<button type="button" class="btn sm" data-act="cmNeedGo" data-se="${id}">${ci('chat', 14)}Open</button>`;
    const call = (id) => `<button type="button" class="btn sm" data-act="call" data-se="${id}">${ci('phone', 14)}Call</button>`;
    if (f === 'lead') { title = 'Asks from leadership and groups'; rows = ['VP', 'NDH', 'G-TEAM', 'G-CMS'].filter((id) => CT()[id]).map((id) => ({ id, a: askOf(id) })).filter((r) => r.a).map((r) => [cvAv(r.id, 'sm'), esc(cvName(r.id)), esc(r.a.ask), open(r.id)]); }
    if (f === 'wait') { title = 'SEs waiting on your reply'; rows = ex.filter((r) => r.e.wait != null).sort((a, b) => b.e.wait - a.e.wait).map((r) => [P.av(r.s.name, r.s.photo, 'sm'), esc(r.s.name), `Waiting ${agoL(r.e.wait)} · ${esc(preview(lastIn(r.s.id, 'msg') || {}) || '')}`, open(r.s.id)]); }
    if (f === 'missnr') { title = 'Missed calls to return'; rows = ex.filter((r) => r.e.missnr).map((r) => [P.av(r.s.name, r.s.photo, 'sm'), esc(r.s.name), `Called at ${r.e.missX.day ? dayL(r.e.missX.day) : hm(r.e.missX.min)} · not returned`, call(r.s.id)]); }
    if (f === 'odc') { title = 'Promises overdue'; rows = []; ex.filter((r) => r.e.odc).forEach((r) => commitsOf(r.s.id).filter((t) => t.overdue).forEach((t) => rows.push([P.av(r.s.name, r.s.photo, 'sm'), esc(r.s.name), esc(t.t), open(r.s.id)]))); }
    return { title: `${title} · ${rows.length}`, sub: 'Open a conversation or call from here', body: `<div class="cm-nl">${rows.map(([av, n, sub, a]) => `<div class="cm-nli">${av}<span class="t"><b>${n}</b><span>${sub}</span></span>${a}</div>`).join('') || '<p class="muted">Nothing here now.</p>'}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Close</button>` }; };
  P.A.cmNeedGo = (d) => { P.S.modal = null; S.cur = d.se; P.go('#/comms?se=' + d.se); return false; };

  /* ---------- conversation list (left) ---------- */
  function convList() {
    const q = (S.q || '').trim().toLowerCase(); const f = S.f || 'all', k = S.kind || 'all';
    let ids = P.uniq(D.comms.map((x) => x.se)).filter((id) => (isSE(id) ? P.seOK(D.seById[id]) : !!CT()[id]));
    if (f === 'odc') ids = P.ses().filter((s) => exOf(s.id).odc).map((s) => s.id);
    if (q) { const all = P.uniq(ids.concat(P.ses().map((s) => s.id))); ids = all.filter((id) => (cvName(id) + ' ' + (isSE(id) ? id + ' ' + P.storeName(D.seById[id].store) + ' ' + seArea(D.seById[id]) : CT()[id].role || '')).toLowerCase().includes(q)); }
    if (k === 'unread') ids = ids.filter((id) => unIn(id)); else if (k !== 'all') ids = ids.filter((id) => cvKind(id) === k);
    if (f === 'wait') ids = ids.filter((id) => isSE(id) && exOf(id).wait != null); else if (f === 'missnr') ids = ids.filter((id) => isSE(id) && exOf(id).missnr); else if (f === 'lead') ids = ids.filter((id) => !isSE(id) && askOf(id));
    const rec = (id) => { const l = lastIn(id, 'msg'); return l ? tOrd(l) : -1e9; };
    ids = ids.sort((a, b) => rec(b) - rec(a));
    if (!q && f === 'all' && (k === 'all' || k === 'se')) { const have = new Set(ids); ids = ids.concat(P.ses().filter((x) => !have.has(x.id)).sort(P.by('name')).map((x) => x.id)); }
    return ids;
  }
  function listRow(id, sel, where) {
    const l = lastIn(id, 'msg'); const u = unIn(id); const w = whyOf(id);
    const ic = l && l.k === 'voice' ? ci('mic', 13) : l && l.k === 'call' ? ci(l.call.miss ? 'pmiss' : l.call.dir === 'out' ? 'pout' : 'pin', 13) : l && l.k === 'nudge' ? ci('send', 12) : '';
    const od = !l && isSE(id) && exOf(id).odc ? commitsOf(id).find((t) => t.overdue) : null;
    const l2 = l ? `${ic}<span class="pv">${esc(preview(l))}</span>` : od ? `<span class="pv">${esc(od.t)}</span>` : `<span class="pv">${cvSub(id)}</span>`;
    return `<button class="cm-li ${sel ? 'on' : ''} ${u ? 'un' : ''}" data-act="cmSel" data-se="${id}" data-w="${where}">${cvAv(id, 'sm')}<span class="b"><span class="r1"><b>${esc(cvName(id))}</b><em>${l ? whenS(l) : ''}</em></span><span class="r2">${l2}${u ? `<i class="cm-un">${u}</i>` : ''}</span></span></button>`;
  }
  function inbox(where, sel) {
    const ids = convList(); const k = S.kind || 'all'; const f = S.f || 'all';
    const FL = { wait: 'Waiting on your reply', missnr: 'Missed calls to return', odc: 'Overdue promises', lead: 'Asks from leadership and groups' };
    const cnt = (kk) => P.uniq(D.comms.map((x) => x.se)).filter((id) => (isSE(id) ? P.seOK(D.seById[id]) : !!CT()[id])).filter((id) => (kk === 'unread' ? unIn(id) : cvKind(id) === kk)).length;
    const chips = [['all', 'All'], ['unread', 'Unread'], ['se', 'SEs'], ['group', 'Groups']].map(([v, l]) => { const n = v === 'unread' ? cnt(v) : 0; return `<button type="button" class="${k === v ? 'on' : ''}" data-act="cmKind" data-v="${v}" aria-selected="${k === v}">${l}${n ? ` <em>${n}</em>` : ''}</button>`; }).join('');
    return `<section class="cm-l"><div class="cm-lh"><div class="cm-lt"><b>Conversations</b><span class="cm-lta"><button type="button" class="cm-ib ${S.qOpen || (S.q || '').trim() ? 'on' : ''}" data-act="cmQOpen" title="Search" aria-label="Search conversations" aria-expanded="${!!(S.qOpen || (S.q || '').trim())}">${P.ic('search')}</button><button type="button" class="cm-ib" data-act="modal" data-n="cmNew" title="New message" aria-label="New message">${ci('edit', 16)}</button></span></div>
        ${S.qOpen || (S.q || '').trim() ? `<label class="tsearch">${P.ic('search')}<span class="sr">Search conversations</span><input id="cm-q-${where}" data-in="cmQ" value="${esc(S.q)}" placeholder="Search people and groups" autofocus><button type="button" class="cm-qx" data-act="cmQClose" aria-label="Close search">${ci('x', 14)}</button></label>` : ''}
        <div class="cm-chips pseg" role="tablist" aria-label="Show">${chips}</div>${f !== 'all' && FL[f] ? `<div class="cm-fchip"><span>${esc(FL[f])}</span><button type="button" data-act="cmNF" data-f="${f}" aria-label="Clear filter">${ci('x', 12)}</button></div>` : ''}</div>
      <div class="cm-ls">${ids.map((id) => listRow(id, sel === id, where)).join('') || `<div class="cm-none">${(S.q || '').trim() ? 'No one matches.' : 'Nothing here.'}</div>`}</div></section>`;
  }
  P.A.cmKind = (d) => { S.kind = d.v; };
  // 20 Nov user: search is an icon beside New message; it opens the field (and focuses it)
  P.A.cmQOpen = () => { S.qOpen = !(S.qOpen || (S.q || '').trim()); if (!S.qOpen) S.q = ''; setTimeout(() => { const i = document.querySelector('.cm-l .tsearch input'); if (i) i.focus(); }, 30); };
  P.A.cmQClose = () => { S.qOpen = false; S.q = ''; };
  // start a conversation with anyone: leadership, a group or any SE
  P.modals.cmNew = () => { const q = (S.nq || '').trim().toLowerCase(); const m = (id) => !q || cvName(id).toLowerCase().includes(q);
    const row = (id) => `<button type="button" class="cm-nr" data-act="cmNewGo" data-se="${id}">${cvAv(id, 'sm')}<span><b>${esc(cvName(id))}</b><small>${cvSub(id)}</small></span></button>`;
    const sec = (t, ids) => (ids.length ? `<div class="cm-nsh">${t}</div>${ids.map(row).join('')}` : '');
    const L = ['VP', 'NDH'].filter((id) => CT()[id] && m(id)), G = ['G-TEAM', 'G-CMS', 'G-LEAD'].filter((id) => CT()[id] && m(id)), E = P.ses().filter((s) => m(s.id)).sort(P.by('name')).map((s) => s.id);
    return { title: 'New message', sub: 'Your SEs, your leadership and your groups.', body: `<div class="cm-newm"><label class="tsearch">${P.ic('search')}<input data-in="cmNQ" value="${esc(S.nq || '')}" placeholder="Search a name or group" autofocus></label><div class="cm-nl">${sec('Leadership', L)}${sec('Groups', G)}${sec('Your SEs', E)}</div></div>` }; };
  P.I.cmNQ = (v) => { S.nq = v; };
  P.A.cmNewGo = (d) => { P.S.modal = null; S.nq = ''; S.cur = d.se; S.f = 'all'; S.kind = 'all'; if (P.S.drawer && P.S.drawer.n === 'cmInbox') { S.dcur = d.se; return; } P.go('#/comms?se=' + d.se); return false; };
  P.A.cmCallL = (d) => { P.toast(`Calling ${cvName(d.se)} (simulated)`); };
  P.modals.cmMembers = (m) => { const c = CT()[m.id] || { members: [] }; const xs = c.members;
    return { title: esc(c.name), sub: `${xs.length} members`, body: `<div class="cm-nl">${xs.map((x) => { const s = D.seById[x]; return `<div class="cm-nr ro">${s ? P.av(s.name, s.photo, 'sm') : P.av(x, null, 'sm')}<span><b>${esc(s ? s.name : x)}</b><small>${s ? short(s) : ''}</small></span></div>`; }).join('')}</div>` }; };

  /* ---------- conversation header and AI summary strip ---------- */
  const head = (s, where) => { const id = s.id; const k = cvKind(id);
    const act = k === 'se' && onDuty(s) && s.act && P.ACT[s.act.status] ? P.ACT[s.act.status][0] : '';
    const nameL = k === 'se' ? `<a class="cm-pf" href="${P.L.se(id)}" ${where === 'dr' ? 'data-act="cmProf" data-se="' + id + '"' : ''} title="Open ${esc(s.name)}’s profile">` : '<span class="cm-pf">';
    const xp = where === 'pg' ? (S.full ? `<a class="cm-ib cm-xpb" href="#/comms?se=${id}" title="Back to the inbox" aria-label="Back to the inbox">${ci('min', 15) || ci('back', 15)}</a>` : `<a class="cm-ib cm-xpb" href="#/comms?se=${id}&full=1" title="Open as a full page" aria-label="Open as a full page">${ci('max', 15)}</a>`) : '';
    const acts = xp + (k === 'se' ? `<button class="btn sm" data-act="nudge" data-se="${id}">${ci('send', 14)}Nudge</button><button class="btn sm primary" data-act="call" data-se="${id}">${ci('phone', 14)}Call</button>`
      : k === 'lead' ? `<button class="btn sm primary" data-act="cmCallL" data-se="${id}">${ci('phone', 14)}Call</button>`
      : `<button class="btn sm" data-act="modal" data-n="cmMembers" data-id="${id}">${ci('users', 14)}Members</button>`);
    return `<div class="cm-th">${nameL}${cvAv(id, 'cm-hav')}<span class="tx"><b>${esc(cvName(id))}</b><span class="sub"><span>${cvSub(id)}</span>${k === 'se' ? stPill(s) : ''}${act ? `<span class="cm-ac">${esc(act)}</span>` : ''}</span></span>${k === 'se' ? '</a>' : '</span>'}
      <div class="cm-ta">${acts}</div></div>`; };
  function aiSuggest(s) {
    const f = first(s); const e = exOf(s.id); const nd = D.nudges.filter((n) => n.se === s.id && n.sentAgo <= 2 * 1440 && n.source !== 'Call' && n.status !== 'Completed');
    if (e.wait != null) return { t: `${esc(f)} has waited <b>${agoL(e.wait)}</b> for your reply${e.lastS && e.lastS.k === 'text' ? `: “${esc(e.lastS.tx.length > 70 ? e.lastS.tx.slice(0, 70) + '…' : e.lastS.tx)}”` : ''}.`, b: '' };
    if (e.missnr) return { t: `${esc(f)} tried to call you at <b>${e.missX.day ? dayL(e.missX.day) : hm(e.missX.min)}</b> and hasn’t heard back.`, b: `<button class="btn xs" data-act="call" data-se="${s.id}">${ci('phone', 12)}Call back</button>` };
    if (nd.length >= 2) return { t: `<b>${nd.length} nudges</b> in 2 days and no change yet. A call will move ${esc(f)} faster than another nudge.`, b: `<button class="btn xs" data-act="call" data-se="${s.id}">${ci('phone', 12)}Call ${esc(f)}</button>` };
    const w = worst(s); const sg = nudgeSugs(s).find((x) => !x.custom && !sentToday(s, x.code));
    if (w && w.c !== 'pos' && sg) return { t: `${esc(w.l)} is at <b>${w.v}</b> of ${w.e} expected this month. Suggested nudge: <b>${esc(sg.t)}</b>.`, b: `<button class="btn xs" data-act="cmNPick" data-k="pg${s.id}" data-v="${sg.code}">${ci('send', 12)}Use this nudge</button>` };
    return { t: `${esc(f)} is on pace on all four numbers this month.`, b: `<button class="btn xs" data-act="cmPraise" data-se="${s.id}">${ci('chat', 12)}Say thanks</button>` };
  }
  // one AI line under the header: what this conversation needs; for an SE, "Details" opens promises, this month and the last call
  function sumStrip(s, where) {
    const id = s.id; const k = cvKind(id); const open = !!(S.sx || {})[id]; let line = '', btn = '', body = '';
    if (k === 'se') return `<div class="cm-kc">${goalRings(s)}` + `<div class="cm-sx cm-ai"><div class="cm-sxl">${ci('sparkle', 14)}<span class="one" title="${esc(seInsight(s).replace(/<[^>]+>/g, ''))}">${seInsight(s)}</span></div></div></div>`;
    { const a = askOf(id);
      if (k === 'lead') line = a ? `${esc(cvFirst(id))} is waiting on you: <b>${esc(a.ask)}</b> · asked ${agoL(ageOf(a))} ago.` : `Nothing is waiting on you from ${esc(cvFirst(id))}.`;
      else line = a ? `${esc(sndName(a))} asked a question ${agoL(ageOf(a))} ago and no one has answered: “${esc(a.tx)}”` : CT()[id].ro ? 'Announcements from leadership. Only leadership can post here.' : `No open questions in ${esc(cvName(id))}.`;
    }
    return `<div class="cm-sx cm-ai ${open ? 'open' : ''}"><div class="cm-sxl">${ci('sparkle', 14)}<span>${line}</span>${btn}</div>${body}</div>`;
  }
  // 20 Nov user: the SE's month so far as four rings (like the SE app's "Your goals"), then one line from past calls and messages
  function goalRings(s) {
    const t = (s.p && s.p.today) || {}; const ne = Math.max(1, Math.round((((s.target && s.target.newc) || 0) / (D.monthDays || 25)) * (D.dayProgress || 1)));
    const items = [['Retail GMV', t.gmv || 0, t.tgt || 0, P.inr], ['Partnr GMV', t.partnr || 0, t.ptgt || 0, P.inr], ['New customers', t.newc || 0, ne, P.num], ['Visits', t.visitsC || 0, t.visitsP || 0, P.num]];
    const ring = ([l, v, e, f]) => { const q = e ? v / e : 0; const p = Math.max(0, Math.min(1, q)); const C = 2 * Math.PI * 19; const pc = Math.min(100, Math.round(q * 100));
      return `<div class="cm-rg" tabindex="0" aria-label="${esc(l)}: ${f(v)} of ${f(e)} today"><span class="cm-rgc"><svg viewBox="0 0 46 46" width="46" height="46" aria-hidden="true"><circle cx="23" cy="23" r="19" fill="none" stroke="#edf1f7" stroke-width="4"/><circle cx="23" cy="23" r="19" fill="none" stroke="${q < 0.7 ? '#e07a72' : q < 0.9 ? '#e8bd52' : '#3d63b8'}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 23 23)"/></svg><b>${pc}%</b></span><span class="cm-rgl">${esc(l)}</span>
        <span class="cm-rtt" role="tooltip"><b>${esc(l)} today</b><span>${f(v)} achieved</span><span>${f(e)} target by now</span></span></div>`; };
    return `<div class="cm-gl" aria-label="${esc(first(s))}’s day so far"><div class="cm-gr">${items.map(ring).join('')}</div></div>`;
  }
  function seInsight(s) {
    const e = exOf(s.id); const ld = lastDisc(s.id); const f = esc(first(s));
    if (e.wait != null) return `<b>${f} has waited ${agoL(e.wait)} for your reply.</b>`;
    if (e.missnr) return `<b>${f} called at ${e.missX.day ? dayL(e.missX.day) : hm(e.missX.min)} and hasn’t heard back.</b>`;
    if (ld) return `Last call: ${esc(ld.text)}`;
    const l = lastIn(s.id, 'msg'); return l ? `Last contact ${dayL(l.day).toLowerCase()}: ${esc(preview(l))}` : `No calls or messages with ${f} yet.`;
  }
  P.A.cmSx = (d) => { (S.sx = S.sx || {})[d.id] = !(S.sx || {})[d.id]; };

  P.A.cmPraise = (d) => { const s = D.seById[d.se]; const k = 'pg' + d.se; (S.cmode = S.cmode || {})[k] = 'msg'; S.draft[k] = `Good work this month, ${first(s)}. You’re on pace on every number. Keep it going!`; };
  const hintOn = (v) => (v || '').trim().length > 8 && /\b(visit|push|pitch|sell|cover|close|collect|follow[- ]?up|orders?|target|plan)\b/i.test(v);
  function composer(s, where, mode) {
    if (mode === 'call') return `<div class="cm-cmp cl"><span class="muted small">Calls are recorded with consent and summarised by AI.</span><span class="sp"></span><button class="btn primary" data-act="call" data-se="${s.id}">${ci('phone', 15)}Call ${esc(first(s))}</button></div>`;
    if (!isSE(s.id)) return composerX(s, where);
    const k = where + s.id; const r = S.rec && S.rec.k === k ? S.rec : null;
    if (r && r.on) return `<div class="cm-cmpw"><div class="cm-cmp rec"><span class="cm-rdot"></span><b>Recording</b><span class="cm-rt" id="cm-rt">${mmss(r.sec)}</span><span class="muted small">Simulated microphone (prototype)</span><span class="sp"></span><button class="btn sm" data-act="cmRecX">${ci('trash', 14)}Discard</button><button class="btn sm primary" data-act="cmRecStop">${ci('stop', 12)}Stop</button></div></div>`;
    if (r && r.done) return `<div class="cm-cmpw"><div class="cm-cmp rec">${voiceB({ id: 'draft', vd: r.sec })}<span class="muted small">Preview your voice note</span><span class="sp"></span><button class="btn sm" data-act="cmRecX">${ci('trash', 14)}Delete</button><button class="btn sm primary" data-act="cmRecSend" data-se="${s.id}" data-w="${where}">${ci('send', 14)}Send</button></div></div>`;
    const nm = false; // 20 Nov user: no nudge mode in the chat box — the header's Nudge opens the Send a Nudge form
    const sw = `<div class="cm-seg pseg" role="tablist" aria-label="Message or nudge"><button role="tab" aria-selected="${!nm}" class="${nm ? '' : 'on'}" data-act="cmMode" data-k="${k}" data-v="msg" title="A message: questions, answers and context. Not tracked.">Message</button><button role="tab" aria-selected="${nm}" class="${nm ? 'on' : ''}" data-act="cmMode" data-k="${k}" data-v="nudge" title="A nudge: asks for something measurable and is tracked until it’s done.">Nudge</button></div>`;
    if (!nm) return `<div class="cm-cmpw"><div class="cm-hint" ${hintOn(S.draft[k]) ? '' : 'hidden'}>${ci('task', 13)}<span>This reads like a task. Send it as a nudge so it’s tracked?</span><button class="linkbtn" data-act="cmAsNudge2" data-k="${k}" data-se="${s.id}">Send as nudge</button></div>
      <div class="cm-cmp"><textarea class="inp" id="cm-ta-${where}" rows="1" placeholder="Message ${esc(first(s))}…" data-in="cmDraft" data-k="${k}" data-se="${s.id}" data-w="${where}">${esc(S.draft[k] || '')}</textarea>
      <button class="cm-ib" data-act="cmRec" data-k="${k}" title="Record a voice note" aria-label="Record a voice note">${ci('mic', 18)}</button><button class="cm-ib pri" data-act="cmSend" data-se="${s.id}" data-w="${where}" title="Send" aria-label="Send message">${ci('send', 16)}</button></div></div>`;
    const sg = nudgeSugs(s); const cur = ((S.ncode || {})[k] && sg.find((x) => x.code === S.ncode[k])) || sg.find((x) => !sentToday(s, x.code)) || sg[sg.length - 1];
    const used = todayNudges(s).length; const left = Math.max(0, NBUDGET - used); const dk = k + cur.code; const tx = (S.ndraft || {})[dk] != null ? S.ndraft[dk] : cur.tx;
    const chips = sg.map((x) => { const sent = sentToday(s, x.code); return `<button class="cm-nc ${x.code === cur.code ? 'on' : ''}" data-act="cmNc" data-k="${k}" data-v="${x.code}" ${sent ? `disabled title="${esc(sent)}"` : ''}>${esc(x.t)}${sent ? `<em>${esc(sent)}</em>` : ''}</button>`; }).join('');
    return `<div class="cm-cmpw nd"><div class="cm-ncs">${chips}</div>
      <div class="cm-cmp">${sw}<textarea class="inp" rows="2" maxlength="160" placeholder="${cur.custom ? 'What should ' + esc(first(s)) + ' do, and by when?' : ''}" data-in="cmNDraft" data-k="${dk}">${esc(tx)}</textarea><button class="cm-ib pri" data-act="cmNSend" data-se="${s.id}" data-k="${k}" data-v="${cur.code}" ${left ? '' : 'disabled'} title="Send nudge" aria-label="Send nudge">${ci('send', 16)}</button></div>
      <div class="cm-nf"><span>${ci('check', 12)}Done when: <b>${esc(cur.fix)}</b></span><span class="${left ? '' : 'neg'}"><b>${left}</b> of ${NBUDGET} nudges left today for ${esc(first(s))}</span></div></div>`;
  }
  P.A.cmAsNudge2 = (d) => { const t = S.draft[d.k] || ''; S.draft[d.k] = ''; P.S.modal = { n: 'nudge', ses: d.se, text: t }; };
  P.A.cmMode = (d) => { (S.cmode = S.cmode || {})[d.k] = d.v === 'nudge' ? 'nudge' : 'msg'; S.rec = null; };
  P.A.cmNc = (d) => { (S.ncode = S.ncode || {})[d.k] = d.v; };
  P.A.cmNPick = (d) => { (S.cmode = S.cmode || {})[d.k] = 'nudge'; (S.ncode = S.ncode || {})[d.k] = d.v; };
  P.A.cmAsNudge = (d) => { S.cmode = S.cmode || {}; S.ncode = S.ncode || {}; S.ndraft = S.ndraft || {}; S.ndraft[d.k + 'n19'] = S.draft[d.k] || ''; S.draft[d.k] = ''; S.ncode[d.k] = 'n19'; S.cmode[d.k] = 'nudge'; };
  P.I.cmNDraft = (v, el) => { (S.ndraft = S.ndraft || {})[el.dataset.k] = v; return false; };
  P.A.cmNSend = (d) => { const s = D.seById[d.se]; if (!s) return; const it = nudgeSugs(s).find((x) => x.code === d.v); if (!it) return;
    const dk = d.k + d.v; const tx = ((S.ndraft || {})[dk] != null ? S.ndraft[dk] : it.tx).trim();
    if (!tx) { P.toast('Write what ' + first(s) + ' should do first'); return false; }
    if (todayNudges(s).length >= NBUDGET) { P.toast('Daily nudge limit reached for ' + first(s)); return false; }
    if (sentToday(s, d.v)) { P.toast('Already sent today'); return false; }
    const n = P.sendNudge({ text: tx, ses: [s.id], source: 'Manual', pri: 'High' }); n.code = d.v; n.fix = it.fix;
    if (S.ndraft) delete S.ndraft[dk]; S.cmode[d.k] = 'msg';
    later(1500, () => { n.status = 'Delivered'; P.render(); }); later(4500, () => { n.status = 'Read'; P.render(); });
    P.toast(`Nudge sent to ${first(s)} · tracked until ${it.fix}`); };

  /* ---------- workspace: list on the left, the open conversation on the right (empty until one is chosen) ---------- */
  function chats(R, mode, where) {
    where = where || 'pg'; const W = where === 'dr';
    const want = W ? S.dcur : (R.q.se || S.cur);
    const ok = want && (isSE(want) ? P.seOK(D.seById[want]) : !!CT()[want]);
    const sel = ok ? (isSE(want) ? D.seById[want] : { id: want, name: cvName(want) }) : null;
    if (sel) { if (W) S.dcur = sel.id; else S.cur = sel.id; }
    if (sel && unIn(sel.id)) D.comms.forEach((x) => { if (x.se === sel.id && x.from === 's' && x.k !== 'call') x.un = false; });
    const left = S.full && !W && sel ? '' : inbox(where, sel && sel.id);
    if (!sel) return `<div class="cm-ws ${W ? 'cm-dws' : 'cm-ws2'}">${left}<section class="cm-m cm-m0"><div class="cm-sel0"><span class="ill">${ci('chat', 26)}</span><b>Select a conversation</b><span>Choose someone from the list, or start a new message.</span><button type="button" class="btn sm" data-act="modal" data-n="cmNew">${ci('edit', 14)}New message</button></div></section></div>`;
    const mid = `<section class="cm-m"><div class="cm-hdr">${head(sel, where)}${sumStrip(sel, where)}</div><div class="cm-thr" data-se="${sel.id}">${thread(sel, where, W ? null : R.q.m, 'msg')}</div>${composer(sel, where, 'msg')}</section>`;
    return `<div class="cm-ws ${W ? 'cm-dws' : 'cm-ws2 cm-ws3'} ${S.full && !W ? 'cm-solo' : ''}">${left}${mid}</div>`;
  }
  // composer for leadership and groups: a plain message (the announcements channel is read-only)
  function composerX(s, where) {
    const id = s.id; const c = CT()[id] || {}; const k = where + id;
    if (c.ro) return `<div class="cm-cmpw"><div class="cm-ro">${ci('megaphone', 14)}Only leadership can post in this channel. Reply to ${esc(cvFirst('VP'))} directly if you have a question.</div></div>`;
    const ph = c.kind === 'group' ? `Message all ${c.members.length} in ${c.name}…` : `Message ${String(c.name).split(' ')[0]}…`;
    return `<div class="cm-cmpw"><div class="cm-cmp"><textarea class="inp" id="cm-ta-${where}" rows="1" placeholder="${esc(ph)}" data-in="cmDraft" data-k="${k}" data-se="${id}" data-w="${where}">${esc(S.draft[k] || '')}</textarea>
      <button class="cm-ib pri" data-act="cmSend" data-se="${id}" data-w="${where}" title="Send" aria-label="Send message">${ci('send', 16)}</button></div></div>`;
  }

  /* ---------- Calls: shared table on the page, compact list in the header drawer; a connected call opens its details ---------- */
  const prof = (s, inner, cls) => `<a class="${cls || ''}" href="${P.L.se(s.id)}" data-act="cmProf" data-se="${s.id}" title="Open ${esc(s.name)}’s profile">${inner}</a>`;
  const callType = (c) => (c.cancel ? 'Cancelled' : c.miss ? (c.dir === 'in' ? 'Missed call' : 'Not answered') : c.dir === 'out' ? 'Outgoing call' : 'Incoming call');
  const canOpen = (c) => !c.miss && !c.cancel && (c.rec || c.sum || c.sumSt === 'processing');
  // details body shared by the Calls tab (in place) and the call entries in a chat (dialog)
  function detailBody(x) {
    const s = D.seById[x.se]; const c = x.call; const sm = c.sum; const v = Object.assign({ sum: true }, (S.cdv = S.cdv || {})[x.id] || {});
    const tr = sm && sm.tr ? sm.tr.map(([sp, t], i) => `<div class="cm-trl"><span>${mmss(Math.round((i + 0.5) * c.dur / Math.max(1, sm.tr.length)))}</span><b>${esc(sp)}</b><p>${esc(t)}</p></div>`).join('') : '';
    const kv = (l, val) => `<div><span>${l}</span><b>${val}</b></div>`;
    return `<div class="cm-cdb">
      <div class="cm-cdh">${prof(s, P.av(s.name, s.photo, 'cm-hav'))}<div>${prof(s, esc(s.name), 'nm')}<span>${esc(P.storeName(s.store).replace(/ \(.*\)/, ''))} · ${esc(seArea(s))}</span></div></div>
      <div class="cm-kv">${kv('Date &amp; time', `${dayL(x.day)}, ${hm(x.min)}`)}${kv('Duration', mmss(c.dur))}${kv('Call type', callType(c))}${kv('Recording', c.rec ? 'Recorded with consent' : 'Not recorded')}</div>
      <div class="cm-cda">${c.sum || c.sumSt === 'processing' ? `<button class="btn sm cm-vs ${v.sum ? 'on' : ''}" data-act="cmCdv" data-id="${x.id}" data-k="sum" aria-pressed="${!!v.sum}">${ci('sparkle', 13)}AI summary</button>` : ''}${c.rec ? `<button class="btn sm ${v.rec ? 'on' : ''}" data-act="cmCdv" data-id="${x.id}" data-k="rec" aria-pressed="${!!v.rec}">${ci('play', 12)}Recording</button>` : ''}${tr ? `<button class="btn sm ${v.tr ? 'on' : ''}" data-act="cmCdv" data-id="${x.id}" data-k="tr" aria-pressed="${!!v.tr}">${ci('doc', 14)}Transcript</button>` : ''}</div>
      ${v.rec && c.rec ? `<div class="cm-rp">${voiceB({ id: x.id + '-rec', vd: c.dur }, 'wide')}</div>` : ''}
      ${v.tr && tr ? `<div class="cm-trs"><h5>Transcript <span>auto-transcribed · Hindi and English</span></h5>${tr}</div>` : ''}
      ${v.sum ? sumBlock(x, true) || (c.rec ? '' : `<div class="cm-sum2"><div class="h"><b>AI summary unavailable — showing logged outcome</b></div><p>${esc(callType(c))}${c.miss ? '' : ' · ' + mmss(c.dur)} · no transcript</p></div>`) : ''}</div>`;
  }
  function callDetail(x, where) {
    return `<section class="card cm-log cm-cdv ${where === 'dr' ? 'dr' : ''}"><div class="cm-logh"><button class="btn sm" data-act="cmCd" data-id="" data-w="${where}">${ci('back', 14)}All calls</button></div><div class="cm-logl">${detailBody(x)}</div></section>`;
  }
  function callRows(q, f) {
    let xs = D.comms.filter((x) => x.k === 'call' && !x.call.cancel && D.seById[x.se] && P.geoOK(D.seById[x.se]));
    if (q) xs = xs.filter((x) => { const s = D.seById[x.se]; return (s.name + ' ' + s.id + ' ' + P.storeName(s.store) + ' ' + seArea(s)).toLowerCase().includes(q); });
    xs = xs.filter((x) => (f === 'missed' ? x.call.miss : f === 'in' ? x.call.dir === 'in' && !x.call.miss : f === 'out' ? x.call.dir === 'out' && !x.call.miss : true));
    // missed calls you haven't returned stay pinned on top; the rest newest first
    const open = (x) => exOf(x.se).missX && exOf(x.se).missX.id === x.id;
    return xs.sort((a, b) => (open(b) ? 1 : 0) - (open(a) ? 1 : 0) || tOrd(b) - tOrd(a));
  }
  // AI for the Calls tab: what in the call history needs the CM now
  function callsNeeds() {
    const ses = P.ses(); const ids = new Set(ses.map((x) => x.id)); const calls = D.comms.filter((x) => x.k === 'call' && !x.call.cancel && ids.has(x.se));
    const faces = (xs) => `<span class="cm-fp">${xs.slice(0, 4).map((x) => P.av(x.name, x.photo, 'sm')).join('')}${xs.length > 4 ? `<em>+${xs.length - 4}</em>` : ''}</span>`;
    const tile = (title, xs, act) => `<div class="cm-nt">${faces(xs)}<b>${title}</b><span data-stop="1">${act}</span></div>`;
    const miss = ses.filter((x) => exOf(x.id).missnr);
    const noAns = ses.filter((x) => { const cs = calls.filter((c) => c.se === x.id && c.day === 0); const last = cs.sort((a, b) => tOrd(b) - tOrd(a))[0]; return last && last.call.dir === 'out' && last.call.miss; });
    const fu = D.cmTasks.filter((t) => t.st !== 'Done' && ids.has(t.se) && dueOver(t.due)); const fuS = P.uniq(fu.map((t) => t.se)).map((id) => D.seById[id]);
    const quiet = ses.filter((x) => !calls.some((c) => c.se === x.id && c.day < 7) && behind(x)).sort((a, b) => worst(a).p - worst(b).p);
    const tiles = [];
    if (miss.length) tiles.push(tile(`${miss.length} missed call${miss.length === 1 ? '' : 's'} to return`, miss, miss.length > 1 ? `<button type="button" class="btn sm" data-act="cmFc2" data-v="missed">Review all ${miss.length}</button>` : `<button type="button" class="btn sm" data-act="call" data-se="${miss[0].id}">${ci('phone', 14)}Call ${esc(first(miss[0]))} back</button>`));
    if (noAns.length) tiles.push(tile(`${noAns.length} SE${noAns.length === 1 ? '' : 's'} didn’t pick up today`, noAns, noAns.length > 1 ? `<button type="button" class="btn sm" data-act="cmFc2" data-v="out">Review all ${noAns.length}</button>` : `<button type="button" class="btn sm" data-act="call" data-se="${noAns[0].id}">${ci('phone', 14)}Try ${esc(first(noAns[0]))} again</button>`));
    if (fu.length) tiles.push(tile(`${fu.length} promise${fu.length === 1 ? '' : 's'} from calls overdue`, fuS, `<button type="button" class="btn sm" data-act="cmSel" data-se="${fuS[0].id}" data-w="pg">${ci('chat', 14)}Chase ${esc(first(fuS[0]))}</button>`));
    if (quiet.length) tiles.push(tile(`${quiet.length} SEs behind and not called in 7 days`, quiet, `<button type="button" class="btn sm" data-act="call" data-se="${quiet[0].id}">${ci('phone', 14)}Call ${esc(first(quiet[0]))}</button>`));
    return `<section class="cm-need cm-ai"><div class="cm-nh">${ci('sparkle', 16)}<h3>Needs your attention</h3>${tiles.length ? '' : '<span>No calls need you right now.</span>'}</div>${tiles.length ? `<div class="cm-ng">${tiles.join('')}</div>` : ''}</section>`;
  }
  P.A.cmFc2 = (d) => { S.fc = d.v; };
  P.I.cmCq = (v) => { S.cq = v; };
  function callLog(where) {
    const W = where === 'dr'; const det = (S.cd || {})[where]; const dx = det && D.comms.find((m) => m.id === det); if (dx) return callDetail(dx, where);
    const f = S.fc || 'all'; const F = [['all', 'All calls'], ['missed', 'Missed'], ['in', 'Incoming'], ['out', 'Outgoing']];
    const dd = P.ddF('cm-fc-' + where, 'Show', F.map(([k, l]) => [k, l, '']), f, 'cmFc', { on: f !== 'all' });
    const open = (x) => exOf(x.se).missX && exOf(x.se).missX.id === x.id;
    if (!W) {
      const q = ((P.S.t['cm-calls'] || {}).q || S.cq || '').trim().toLowerCase(); const xs = callRows(q, f);
      let d = null; const out = [];
      xs.forEach((x) => { if (x.day !== d) { d = x.day; out.push(`<div class="cm-cdd">${dayL(d)}</div>`); }
        const s2 = D.seById[x.se]; const c = x.call; const ic = c.miss ? 'pmiss' : c.dir === 'out' ? 'pout' : 'pin'; const op = canOpen(c);
        const act = open(x) ? `<button class="btn sm" data-act="call" data-se="${s2.id}">${ci('phone', 14)}Call back</button>` : op ? `<button class="btn sm" data-act="cmCd" data-id="${x.id}" data-w="pg">Open</button>` : '';
        out.push(`<div class="cm-cl ${op ? 'op' : ''}" ${op ? `data-act="cmCd" data-id="${x.id}" data-w="pg" role="button" tabindex="0"` : ''}>
          <span class="cm-clw">${P.av(s2.name, s2.photo, 'sm')}<span><b>${esc(s2.name)}</b><small>${short(s2)} · ${esc(seArea(s2))}</small></span></span>
          <span class="cm-clt ${c.miss ? 'neg' : ''}">${ci(ic, 14)}<span><b>${callType(c)}</b><small>${hm(x.min)}${c.miss ? '' : ' · ' + mmss(c.dur)}${c.rec && !c.miss ? ' · Recorded' : ''}</small></span></span>
          <span class="cm-cls">${c.sumSt === 'processing' ? '<span class="cm-spin"></span>Summarising…' : c.sum ? `${ci('sparkle', 12)}<span>${esc(c.sum.disc)}</span>` : '<span class="faint">No summary</span>'}</span>
          <span class="cm-cla" data-stop="1">${act}</span></div>`); });
      const nM = xs.filter((x) => open(x)).length;
      return `<section class="cm-calls2"><div class="cm-c2h"><h3>Call History</h3>${nM ? `<span class="cm-why neg">${nM} to call back</span>` : ''}<span class="sp"></span><label class="tsearch">${P.ic('search')}<span class="sr">Search calls</span><input id="cm-cq" data-in="cmCq" value="${esc(S.cq || '')}" placeholder="Search SE, dark store or city"></label>${dd}</div>
        <div class="cm-c2l">${out.join('') || `<div class="cm-empty">${ci('phone', 28)}<b>No calls match</b><span>Try another filter.</span></div>`}</div></section>`;
    }
    const xs = callRows((S.q || '').trim().toLowerCase(), f);
    let d = null; const rows = [];
    xs.forEach((x) => { if (x.day !== d) { d = x.day; rows.push(`<div class="cm-lgd">${dayL(d)}</div>`); }
      const s = D.seById[x.se]; const c = x.call; const ic = c.miss ? 'pmiss' : c.dir === 'out' ? 'pout' : 'pin'; const op = canOpen(c);
      const mid = c.miss ? `<span class="ms">${c.dir === 'in' ? `${esc(first(s))} tried to reach you` : `${esc(first(s))} didn’t pick up`}</span>`
        : c.sumSt === 'processing' ? '<span class="cm-spin"></span><span>Generating AI summary…</span>'
        : c.sum ? `${ci('sparkle', 12)}<span>${esc(c.sum.disc)}</span>` : '<span class="na">Not recorded</span>';
      rows.push(`<div class="cm-cr2 ${c.miss ? 'miss' : ''} ${x.un ? 'un' : ''} ${op ? 'op' : ''}" ${op ? `data-act="cmCd" data-id="${x.id}" data-w="${where}" role="button" tabindex="0" title="Open call details"` : ''}>
        <div class="who">${prof(s, P.av(s.name, s.photo, 'sm'), 'av')}<div class="tx">${prof(s, esc(s.name), 'nm')}<span class="dr">${ci(ic, 13)}${callType(c)}${!c.miss ? ` · ${mmss(c.dur)}` : ''}</span></div></div>
        <div class="mid">${mid}</div>
        <div class="tm"><b>${hm(x.min)}</b><span>${dayL(x.day)}</span></div><span class="ch" aria-hidden="true">${op ? '›' : ''}</span></div>`); });
    return `<section class="card cm-log dr"><div class="cm-logh"><label class="tsearch">${P.ic('search')}<span class="sr">Search calls</span><input id="cm-q-c${where}" data-in="cmQ" value="${esc(S.q)}" placeholder="Search SE, dark store or city"></label><span class="sp"></span>${dd}</div>
      <div class="cm-logl">${rows.join('') || `<div class="cm-empty">${ci('phone', 28)}<b>No calls match</b><span>Try another filter.</span></div>`}</div></section>`;
  }
  P.A.cmProf = (d) => { P.S.drawer = null; P.S.modal = null; P.go(P.L.se(d.se)); return false; };
  // a call entry in a chat opens the same details in a dialog (works over the header window too, without losing the conversation)
  P.A.cmCallD = (d) => { P.S.modal = { n: 'cmCallD', id: d.id }; const x = D.comms.find((m) => m.id === d.id); if (x) x.un = false; };
  P.modals.cmCallD = (m) => { const x = D.comms.find((y) => y.id === m.id); if (!x || !x.call) return { title: 'Call not found', body: '' }; const s = D.seById[x.se];
    /* 1 Dec user: the CM's own calls open in the same layout as the approved visit / call pop-up · header with tiles, then AI summary and recording side by side */
    const c = x.call; const sm = c.sum; const fn = esc(String(s.name).split(' ')[0]);
    const tile = (l, v) => `<span class="vc-ht"><em>${l}</em><b>${v}</b></span>`;
    const head = `<section class="vc-c vc-hd vc-hd5"><div class="vc-h5t"><div class="vc-h5n"><b>${esc(s.name)}</b><span class="vc-tag mute">${esc(callType(c))}</span></div><span class="vc-hda"><button type="button" class="btn sm" data-act="call" data-se="${s.id}">${P.ic('phone')}Call ${fn}</button><button type="button" class="btn sm" data-act="cmMsg" data-se="${s.id}" data-w="dr">${P.ic('msg')}Message</button></span></div>
      <div class="vc-h5g">${tile('When', `${dayL(x.day)}, ${hm(x.min)}`)}${tile('Duration', c.miss ? 'Missed' : mmss(c.dur))}${tile('Dark store', esc(P.storeName(s.store).replace(/ \(.*\)/, '')))}${tile('Recording', c.rec ? 'With consent' : 'Not recorded')}</div></section>`;
    const sb = sumBlock(x, true);
    const ai = `<section class="vc-c vc-aic"><h4>${ci('sparkle', 14)}AI summary</h4>${sb || `<p class="muted">${c.rec ? 'The summary is being prepared.' : `${esc(callType(c))}${c.miss ? '' : ' · ' + mmss(c.dur)} · not recorded, so there is no summary.`}</p>`}</section>`;
    const tr = sm && sm.tr ? sm.tr.map(([sp, t], i) => `<div class="cm-trl"><span>${mmss(Math.round((i + 0.5) * c.dur / Math.max(1, sm.tr.length)))}</span><b>${esc(sp)}</b><p>${esc(t)}</p></div>`).join('') : '';
    const rec = c.rec ? `<section class="vc-c"><h4>Recording</h4>${voiceB({ id: x.id + '-rec', vd: c.dur }, 'wide')}${tr ? `<div class="cm-trs">${tr}</div>` : ''}</section>` : '';
    return { title: `${callType(c)} details`, sub: '', wide: true, body: `<div class="vc-d cm-cd5">${head}<div class="vc-dg5">${[ai, rec].filter(Boolean).join('')}</div></div>`, foot: '' }; };
  // 20 Nov user: a call's details open as a pop-up (there is too little on it for a page)
  P.A.cmCd = (d) => { S.cd = S.cd || {}; S.cd[d.w] = null; if (!d.id) return; const x = D.comms.find((m) => m.id === d.id); if (x) x.un = false; P.S.modal = { n: 'cmCallD', id: d.id }; };
  P.A.cmCdv = (d) => { const v = ((S.cdv = S.cdv || {})[d.id] = S.cdv[d.id] || {}); v[d.k] = d.k === 'sum' ? v.sum === false : !v[d.k]; };
  P.A.cmExp = (d) => { S.exp = S.exp || {}; S.exp[d.id] = !S.exp[d.id]; const x = D.comms.find((m) => m.id === d.id); if (x) x.un = false; };
  P.A.cmCol = (d) => { if (d.w === 'dr') S.dcol = !S.dcol; else S.col = !S.col; };
  P.A.cmMsg = (d) => { (S.cd = S.cd || {})[d.w] = null; if (d.w === 'dr') { S.dtab = 'messages'; S.dcur = d.se; S.dcol = false; return; } S.cur = d.se; S.col = false; P.go('#/comms?se=' + d.se); return false; };
  P.C.cmFm = (v) => { S.f = v; }; P.C.cmFc = (v) => { S.fc = v; };
  P.route('comms', {
    title: 'Communications', hdr2: true, noPeriod: true, filters: ['cluster', 'city', 'store'],
    render: (R) => {
      seed(); const tab = R.q.tab === 'calls' ? 'calls' : 'messages'; S.full = R.q.full === '1' && !!R.q.se && tab === 'messages';
      if (S.full) return `<div class="cm-page cm-fullp">${chats(R, 'msg')}</div>`;
      if (R.q.f && R.q.f !== S._fq) { S.f = R.q.f; S._fq = R.q.f; } else if (!R.q.f) S._fq = null;
      const unM = unreadMsgs(); const unC = missedOpen();
      const tabs = P.tabs([{ id: 'messages', l: 'Messages', c: unM || '' }, { id: 'calls', l: 'Calls', c: unC || '' }], tab, (id) => '#/comms' + (id === 'messages' ? (S.cur ? '?se=' + S.cur : '') : '?tab=' + id));
      return `<div class="cm-page">${tabs}${tab === 'calls' ? callsNeeds() : needsCard()}${tab === 'calls' ? callLog('pg') : chats(R, 'msg')}</div>`;
    },
  });
  P.L.comms = (se) => '#/comms' + (se ? '?se=' + se : '');

  /* ---------- header Messages drawer ---------- */
  P.drawers.cmInbox = (o) => {
    seed(); if (o.se && o._k !== 1) { S.dcur = o.se; o._k = 1; } const tab = S.dtab === 'calls' ? 'calls' : 'messages';
    const unM = D.comms.filter((x) => x.from === 's' && x.un && x.k !== 'call').length; const unC = D.comms.filter((x) => x.k === 'call' && x.call.miss && x.un).length;
    const tabs = `<nav class="tabs cm-dtabs" role="tablist">${[['messages', 'Messages', unM], ['calls', 'Calls', unC]].map(([id, l, c]) => `<a role="tab" href="#" class="${tab === id ? 'on' : ''}" data-act="cmDTab" data-v="${id}">${l}${c ? `<span class="tc">${c}</span>` : ''}</a>`).join('')}</nav>`;
    const full = `#/comms?${tab === 'calls' ? 'tab=calls&' : ''}${S.dcur ? 'se=' + S.dcur : ''}`;
    return { title: 'Communications', sub: `${P.cmUnread()} unread across your team`, body: `<div class="cm-dbox">${tabs}${tab === 'calls' ? callLog('dr') : chats({ q: {} }, 'msg', 'dr')}</div>`,
      hact: `<a class="x cm-xp" href="${full}" data-act="cmFull" data-se="${S.dcur || ''}" title="Expand to full page" aria-label="Expand to full page">${ci('max', 15)}</a>` };
  };
  P.A.cmDTab = (d) => { S.dtab = d.v; S.dctx = false; S.rec = null; };
  P.A.cmFull = (d) => { P.S.drawer = null; if (d.se) S.cur = d.se; S.ctx = !!S.dctx; S.cd = S.cd || {}; S.cd.pg = S.cd.dr || null; P.go('#/comms' + (S.dtab === 'calls' ? '?tab=calls' + (d.se ? '&se=' + d.se : '') : d.se ? '?se=' + d.se : '')); return false; };

  /* ---------- Before You Call (replaces the old "log a call" modal everywhere Call SE is used) ---------- */
  P.modals.call = (m) => {
    seed(); const s = D.seById[m.se]; if (!s) return { title: 'SE not found', body: '' };
    const ld = lastDisc(s.id); const ts = commitsOf(s.id); const tp = talkingPoints(s); const any = D.comms.some((x) => x.se === s.id);
    const body = !any ? `<div class="cm-byc-0">${ci('chat', 26)}<b>No previous conversation with ${esc(first(s))}</b><span>There’s no call or message history yet, so there’s nothing to recap. You can start the call now.</span></div>`
      : `<div class="cm-byc">
        <section><h4>Previous discussion</h4>${ld ? `<div class="cm-bp"><span class="d">${dayL(ld.c.day)}, ${hm(ld.c.min)} · ${ld.c.call.dir === 'out' ? 'you called' : esc(first(s)) + ' called'} · ${mmss(ld.c.call.dur)}</span><p>${esc(ld.text)}</p><ul class="cm-dots">${ld.c.call.sum.take.slice(0, 3).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '<p class="muted small">No recorded call yet — only messages. Check the conversation history below.</p>'}</section>
        <section><h4>Outstanding commitments</h4>${ts.length ? `<ul class="cm-tl">${ts.slice().sort((a, b) => (openT(b) ? 1 : 0) - (openT(a) ? 1 : 0)).slice(0, 4).map((t) => `<li class="${openT(t) ? '' : 'dn'}"><span class="ck">${openT(t) ? '' : ci('check', 11)}</span><div><b>${esc(t.t)}</b><span>${t.who === 'm' ? 'You' : esc(first(s))} · due ${esc(t.due)}${t.prog ? ' · ' + progL(t) : ''} · ${openT(t) ? 'Pending' : 'Completed'}</span></div></li>`).join('')}</ul>` : '<p class="muted small">No commitments recorded.</p>'}</section>
        <section class="ai"><h4>${ci('sparkle', 13)}Suggested talking points</h4>${tp.length ? `<ol class="cm-tp">${tp.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : '<p class="muted small">Nothing outstanding — a general check-in is fine.</p>'}<span class="cm-src">From your conversation history and confirmed actions · optional to cover all</span></section></div>`;
    return { title: `Before you call — ${esc(s.name)}`, sub: `${esc(P.storeName(s.store))} · ${esc(seArea(s))} · ${esc(s.phone || '')}`, body,
      foot: `<span class="sp"></span><button class="btn primary" data-act="cmStart" data-se="${s.id}">${ci('phone', 14)}Start Call</button>` };
  };
  P.A.message = (d) => { P.S.drawer = { n: 'cmInbox', se: d.se }; };
  P.A.cmOpen = () => { P.S.drawer = { n: 'cmInbox' }; P.S.pop = null; };

  /* ---------- AI call summary drawer ---------- */
  P.drawers.cmSum = (o) => {
    const x = D.comms.find((m) => m.id === o.id); if (!x || !x.call) return { title: 'Call not found', body: '' }; const s = D.seById[x.se]; const c = x.call; const sm = c.sum || {}; const v = S.sumView[x.id] || { rec: true };
    const tr = (sm.tr || []).map(([sp, t], i) => `<div class="cm-trl"><span>${mmss(Math.round((i + 0.5) * c.dur / Math.max(1, sm.tr.length)))}</span><b>${esc(sp)}</b><p>${esc(t)}</p></div>`).join('');
    const body = `<div class="cm-sum">
      <div class="cm-sh"><span class="i">${ci(c.dir === 'out' ? 'pout' : 'pin', 15)}</span><div><b>${c.dir === 'out' ? 'Outgoing' : 'Incoming'} call · ${mmss(c.dur)}</b><span>${dayL(x.day)}, ${hm(x.min)} · ${c.rec ? 'Recorded with consent (announced at call start)' : 'Not recorded'}</span></div></div>
      <div class="cm-rp">${voiceB({ id: x.id + '-rec', vd: c.dur }, 'wide')}<span class="muted small">Simulated recording (prototype) · access and retention follow the recording policy</span></div>
      <div class="cm-trs"><h5>Transcript <span>auto-transcribed · Hindi and English</span></h5>${tr || '<p class="muted">No transcript available.</p>'}</div>
      ${sumBlock(x, true)}</div>`; void v;
    return { title: `Recording & transcript — ${esc(s.name)}`, sub: 'The AI summary is generated from this recording and can’t be edited', wide: true, body, foot: `<span class="sp"></span><button class="btn primary" data-act="close" data-w="drawer">Done</button>` };
  };

  /* ---------- floating call window (lives outside #app so it survives navigation) ---------- */
  let CW = null; let tick = null;
  const C = () => P.S.call;
  function callRoot() { if (!CW) { CW = document.createElement('div'); CW.id = 'cm-call'; document.body.appendChild(CW); } return CW; }
  // phone-sized call screen: header, caller, status, controls at the bottom; after the call the AI summary is shown in place
  function callDraw() {
    const r = callRoot(); const c = C(); if (!c) { r.innerHTML = ''; return; } const s = D.seById[c.se];
    if (c.min && c.st === 'ongoing') { r.innerHTML = `<button class="cm-cw-pill" data-act="cmCw" data-v="max"><span class="cm-rdot"></span><b>${esc(s.name)}</b><span id="cm-ct">${mmss(c.sec)}</span>${ci('max', 14)}</button>`; return; }
    const who = `<div class="cm-ph-who">${P.av(s.name, s.photo, 'xl')}<b>${esc(s.name)}</b><span>${esc(P.storeName(s.store))} · ${esc(s.id)}</span></div>`;
    const btn = (v, ic, l, cls) => `<button class="cm-cb ${cls || ''}" data-act="cmCw" data-v="${v}">${ci(ic, 22)}<span>${l}</span></button>`;
    let body = '', foot = '', top = 'In-app call';
    if (c.st === 'incoming') { top = 'Incoming call'; body = `${who}<div class="cm-cw-st ring">Incoming call…</div>`; foot = `<div class="cm-ph-a two">${btn('decline', 'end', 'Decline', 'dec')}${btn('accept', 'phone', 'Accept', 'acc')}</div>`; }
    else if (c.st === 'calling' || c.st === 'ringing') { body = `${who}<div class="cm-cw-st ring">${c.st === 'calling' ? 'Calling…' : 'Ringing…'}</div>`; foot = `<div class="cm-ph-a one">${btn('cancel', 'end', 'Cancel', 'dec')}</div>`; }
    else if (c.st === 'ongoing') { body = `${who}<div class="cm-cw-st"><span id="cm-ct">${mmss(c.sec)}</span></div><div class="cm-recb"><span class="cm-rdot"></span>REC · recording with consent</div>`;
      foot = `<div class="cm-ph-a three">${btn('mute', c.mute ? 'micoff' : 'mic', c.mute ? 'Unmute' : 'Mute', c.mute ? 'on' : '')}${btn('end', 'end', 'End call', 'dec')}${btn('min', 'min', 'Minimise')}</div>`; }
    else if (c.st === 'ended') { top = 'Call ended'; const x = D.comms.find((m) => m.id === c.msg); const ready = x && x.call.sumSt === 'ready';
      body = `<div class="cm-ph-end"><div class="cm-ph-mini">${P.av(s.name, s.photo, 'sm')}<div><b>${esc(s.name)}</b><span>Call ended · ${mmss(c.sec)} · ${ci('check', 11)} Recording saved</span></div></div>${ready ? sumBlock(x, true) : '<div class="cm-cs proc big"><span class="cm-spin"></span>Generating the AI summary from the recording…</div>'}</div>`;
      foot = `<div class="cm-ph-a end"><button class="btn primary" data-act="cmCw" data-v="close">Done</button></div>`; }
    r.innerHTML = `<div class="cm-cw ${c.st}" role="dialog" aria-label="Call with ${esc(s.name)}"><div class="cm-ph-top"><span>${top} · prototype</span><span>${hm(nowMin())}</span></div><div class="cm-ph-body">${body}</div>${foot}</div>`;
  }
  function loop() {
    if (tick) return; tick = setInterval(() => {
      let busy = false; const c = C();
      if (c && c.st === 'ongoing') { busy = true; c.sec++; const e = document.getElementById('cm-ct'); if (e) e.textContent = mmss(c.sec); }
      if (S.rec && S.rec.on) { busy = true; S.rec.sec++; const e = document.getElementById('cm-rt'); if (e) e.textContent = mmss(S.rec.sec); if (S.rec.sec >= 120) P.A.cmRecStop(); }
      if (S.play && S.play.on) { busy = true; S.play.pos = Math.min(S.play.len, S.play.pos + 1); document.querySelectorAll(`[data-vn="${S.play.id}"]`).forEach((el) => { const w = el.querySelector('.cm-wv'); if (w) w.style.setProperty('--p', (S.play.pos / S.play.len * 100).toFixed(1) + '%'); const t = el.querySelector('.cm-vd'); if (t) t.textContent = mmss(S.play.pos); }); if (S.play.pos >= S.play.len) { S.play = null; P.render(); } }
      if (!busy) { clearInterval(tick); tick = null; }
    }, 1000);
  }
  const later = (ms, fn) => setTimeout(() => { try { fn(); } catch (e) { console.error(e); } }, ms);
  function startOut(se) {
    P.S.call = { se, st: 'calling', sec: 0, mute: false, min: false, dir: 'out' }; callDraw();
    later(1300, () => { if (C() && C().se === se && C().st === 'calling') { C().st = 'ringing'; callDraw(); } });
    later(3600, () => { if (C() && C().se === se && C().st === 'ringing') { C().st = 'ongoing'; callDraw(); loop(); } });
  }
  P.A.cmStart = (d) => { P.S.modal = null; startOut(d.se); };
  P.A.cmCw = (d) => {
    const c = C(); if (!c) return false; const v = d.v;
    if (v === 'min' || v === 'max') { c.min = v === 'min'; callDraw(); return false; }
    if (v === 'mute') { c.mute = !c.mute; callDraw(); return false; }
    if (v === 'accept') { c.st = 'ongoing'; callDraw(); loop(); return false; }
    if (v === 'decline' || v === 'cancel') { D.comms.push({ id: nid('MSG'), se: c.se, from: c.dir === 'in' ? 's' : 'm', k: 'call', day: 0, min: nowMin(), st: 'read', un: false, call: { dir: c.dir, miss: v === 'decline', cancel: v === 'cancel', dur: 0 } }); P.S.call = null; callDraw(); P.toast(v === 'decline' ? 'Call declined · logged as missed' : 'Call cancelled'); return; }
    if (v === 'end') {
      const s = D.seById[c.se]; c.st = 'ended'; const x = { id: nid('MSG'), se: c.se, from: c.dir === 'in' ? 's' : 'm', k: 'call', day: 0, min: nowMin(), st: 'read', un: false, call: { dir: c.dir, dur: Math.max(c.sec, 1), rec: true, sumSt: 'processing', sum: null } };
      D.comms.push(x); c.msg = x.id; callDraw(); P.render();
      later(3200, () => { x.call.sum = genSum(s, x); x.call.sumSt = 'ready'; if (C() && C().msg === x.id) callDraw(); P.render(); });
      return;
    }
    if (v === 'close') { P.S.call = null; callDraw(); return false; }
  };
  // AI summary for a call just made (17 Nov audit): summarise what was SAID on the call — commitments made, risks raised and
  // what changed since the last call — from the transcript; open items going in are only used as context. Simulated in the prototype.
  function genSum(s, x) {
    const f = first(s); const op = tasksOf(s.id).filter(openT); const pg = op.find((t) => t.prog); const lm = msgsOf(s.id).filter((m) => m.from === 's' && m.k === 'text').pop();
    const fo = fuOver(s.id); const prevC = lastCall(s.id); const done0 = prevC ? tasksOf(s.id).filter((t) => t.src === prevC.id && !openT(t)).length : 0;
    const rem = pg ? pg.prog[1] - pg.prog[0] : 0; const remN = pg && pg.rem ? pg.rem.join(' and ') : 'the remaining customers';
    const tr = [['Manager', `Hi ${f}, quick check-in on what we agreed last time.`],
      [f, pg ? `Sir, ${pg.prog[0]} of ${pg.prog[1]} done. ${remN} abhi baaki hain, shop band tha.` : 'Sir, beat on track hai, sab visits ho rahe hain.'],
      ['Manager', pg ? `Can you close ${remN} by ${dueL(2)}?` : fo ? `You also have ${fo} customer follow-up${fo === 1 ? '' : 's'} overdue. Clear them tomorrow?` : 'Good. Anything blocking you?'],
      [f, lm ? `Ji sir. Ek baat — ${lm.tx}` : 'Ji sir, done. Koi blocker nahi.']];
    const take = []; const next = [];
    if (pg) { take.push(`Commitment: ${f} will revisit ${remN} by ${dueL(2)}.`); next.push({ t: `Revisit ${remN} for a repeat order`, who: 's', due: dueL(2), on: true }); }
    else if (fo) { take.push(`Commitment: ${f} will clear ${fo} overdue customer follow-up${fo === 1 ? '' : 's'} by ${dueL(1)}.`); next.push({ t: `Clear ${fo} overdue customer follow-up${fo === 1 ? '' : 's'}`, who: 's', due: dueL(1), on: true }); }
    if (pg) take.push(`Risk: ${remN} ${pg.rem && pg.rem.length > 1 ? 'were' : 'was'} closed on the last attempt — the repeat order may slip past this week.`);
    if (lm) { take.push(`Risk raised by ${f}: “${lm.tx}”`); next.push({ t: `Reply to ${f} on: ${lm.tx.slice(0, 60)}`, who: 'm', due: dueL(1), on: true }); }
    take.push(prevC ? `Changed since ${dayL(prevC.day).toLowerCase()}’s call: ${pg ? pg.prog[0] + ' of ' + pg.prog[1] + ' customers covered' : done0 + ' agreed action' + (done0 === 1 ? '' : 's') + ' completed'}.` : `First recorded call with ${f}.`);
    next.push({ t: `Check in with ${f} on progress`, who: 'm', due: dueL(3), on: false });
    return { disc: pg ? `${f} reported ${pg.prog[0]} of ${pg.prog[1]} customers covered and committed to close ${remN}${lm ? '; raised one open question' : ''}.` : `${f} confirmed the beat is on track${fo ? ` and committed to clear ${fo} overdue follow-up${fo === 1 ? '' : 's'}` : ''}${lm ? '; raised one open question' : ''}.`,
      take: take.slice(0, 4), next, conf: false, tr };
  }

  /* ---------- actions ---------- */
  function markRead(se) { D.comms.forEach((x) => { if (x.se === se && x.from === 's') x.un = false; }); }
  P.A.cmSel = (d) => { if (d.w === 'dr') { S.rec = null; S.dctx = false; S.dcur = d.se; S.dcol = false; return; } S.rec = null; S.ctx = false; S.cur = d.se; S.col = false; P.go('#/comms?' + (P.R.q.tab === 'calls' ? 'tab=calls&' : '') + 'se=' + d.se); return false; };
  P.A.cmBack = () => { P.S.drawer = { n: 'cmInbox' }; };
  P.A.cmF = (d) => { S.f = d.v; };
  P.I.cmQ = (v) => { S.q = v; };
  P.A.cmCtx = (d) => { if (d && d.w === 'dr') S.dctx = !S.dctx; else S.ctx = !S.ctx; };
  P.I.cmDraft = (v, el) => { S.draft[el.dataset.k] = v; const hn = el.closest('.cm-cmpw') && el.closest('.cm-cmpw').querySelector('.cm-hint'); if (hn) hn.hidden = !hintOn(v); if (!el._k) { el._k = 1; el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); P.A.cmSend({ se: el.dataset.se, w: el.dataset.w }); P.render(); } }); } return false; };
  const REPLIES = ['Ok sir, will do.', 'Noted sir 👍'.replace(' 👍', ''), 'Ji sir, on it.', 'Sure sir, will update you by evening.', 'Understood sir.'];
  function simReply(se, x) {
    later(1200, () => { x.st = 'delivered'; P.render(); });
    later(3000, () => { x.st = 'read'; P.render(); });
    later(5200, () => { const kd = D.seById[se] ? 'se' : ((D.cmContacts || {})[se] || {}).kind; const c = (D.cmContacts || {})[se] || {}; const LR = ['Thanks, Amit.', 'Noted, thanks.', 'Good, keep me posted.'];
      const r = { id: nid('MSG'), se, from: 's', k: 'text', day: 0, min: nowMin(), st: 'read', tx: kd === 'lead' ? LR[D.comms.length % LR.length] : REPLIES[D.comms.length % REPLIES.length] };
      if (kd === 'group') r.by = c.members[(D.comms.length * 7) % c.members.length];
      const open = (P.R && P.R.name === 'comms' && P.R.q.tab !== 'followups' && S.cur === se) || (P.S.drawer && P.S.drawer.n === 'cmInbox' && S.dcur === se); r.un = !open; D.comms.push(r); if (!open) P.toast(`New message from ${D.seById[se] ? D.seById[se].name : ((D.cmContacts || {})[se] || {}).name || 'your team'} (simulated)`); P.render(); });
  }
  P.A.cmSend = (d) => { const k = d.w + d.se; const tx = (S.draft[k] || '').trim(); if (!tx) return false; const x = { id: nid('MSG'), se: d.se, from: 'm', k: 'text', day: 0, min: nowMin(), st: 'sent', tx }; D.comms.push(x); S.draft[k] = ''; simReply(d.se, x); };
  P.A.cmRec = (d) => { S.rec = { k: d.k, on: true, sec: 0 }; loop(); };
  P.A.cmRecStop = () => { if (S.rec) { S.rec.on = false; S.rec.done = true; S.rec.sec = Math.max(1, S.rec.sec); } P.render(); };
  P.A.cmRecX = () => { S.rec = null; S.play = null; };
  P.A.cmRecSend = (d) => { const sec = S.rec ? S.rec.sec : 0; S.rec = null; S.play = null; const x = { id: nid('MSG'), se: d.se, from: 'm', k: 'voice', day: 0, min: nowMin(), st: 'sent', vd: sec }; D.comms.push(x); simReply(d.se, x); P.toast('Voice note sent (simulated)'); };
  P.A.cmPlay = (d) => {
    const len = d.id === 'draft' ? (S.rec ? S.rec.sec : 0) : /-rec$/.test(d.id) ? ((D.comms.find((m) => m.id === d.id.replace(/-rec$/, '')) || { call: { dur: 0 } }).call.dur) : (D.comms.find((m) => m.id === d.id) || {}).vd || 0;
    if (S.play && S.play.id === d.id) S.play.on = !S.play.on; else S.play = { id: d.id, pos: 0, len, on: true };
    if (S.play.on) loop();
  };
  P.A.cmSum = (d) => { P.S.drawer = { n: 'cmSum', id: d.id }; };
  P.A.cmSV = (d) => { const v = (S.sumView[d.id] = S.sumView[d.id] || {}); v[d.k] = !v[d.k]; };
  P.C.cmNx = (v, el) => { const x = D.comms.find((m) => m.id === el.dataset.id); if (x) x.call.sum.next[+el.dataset.i].on = !!v; };
  P.A.cmConfirm = (d) => { const x = D.comms.find((m) => m.id === d.id); if (!x) return; const sm = x.call.sum; const on = sm.next.filter((n) => n.on);
    on.forEach((n) => D.cmTasks.push({ id: nid('CMT'), se: x.se, t: n.t, who: n.who, due: n.due, st: 'Pending', src: x.id, at: 'confirmed' })); sm.conf = true; sm.next = on; P.toast(`${on.length} follow-up${on.length === 1 ? '' : 's'} confirmed and tracked`); };
  P.A.cmTask = (d) => { const t = D.cmTasks.find((x) => x.id === d.id); if (!t) return; t.st = openT(t) ? 'Done' : 'Pending'; if (t.st === 'Done' && t.prog) t.prog = [t.prog[1], t.prog[1]]; P.toast(t.st === 'Done' ? 'Marked done' : 'Reopened'); };

  /* ---------- shell hooks: nav icon + header Messages button with unread count ---------- */
  const fo = P.NAV.find(([g]) => g === 'Field Operations'); if (fo && !fo[1].some((x) => x[0] === 'comms')) fo[1].push(['comms', 'Communications', 'info', () => { seed(); return P.cmUnread(); }]);
  P.after.push(() => {
    const a = document.querySelector('.side a[href="#/comms"] svg'); if (a && !a.dataset.cm) { a.outerHTML = ci('chat', 18).replace('<svg ', '<svg data-cm="1" '); }
    const hd = document.querySelector('header.top'); const hb = hd && hd.querySelector('.cm-hbtn');
    if (hb) { const n = P.cmUnread(); const c = hb.querySelector('.cm-hc'); hb.setAttribute('aria-label', 'Messages' + (n ? ', ' + n + ' unread' : '')); if (n && c) c.textContent = n > 99 ? '99+' : n; else if (n) hb.insertAdjacentHTML('beforeend', `<span class="cm-hc">${n > 99 ? '99+' : n}</span>`); else if (c) c.remove(); }
    if (hd && !hb) {
      seed(); const n = P.cmUnread(); const bell = hd.querySelector('.na-hbtn') || [...hd.querySelectorAll('button.icon-btn')].find((b) => b.getAttribute('aria-label') === 'Notifications');
      const html = `<button class="icon-btn cm-hbtn" data-act="cmOpen" aria-label="Messages${n ? ', ' + n + ' unread' : ''}" title="Messages">${ci('chat', 18)}${n ? `<span class="cm-hc">${n > 99 ? '99+' : n}</span>` : ''}</button>`;
      if (bell && bell.classList.contains('na-hbtn')) bell.insertAdjacentHTML('beforebegin', html); else if (bell && bell.parentElement) bell.parentElement.insertAdjacentHTML('beforebegin', html); else hd.insertAdjacentHTML('beforeend', html);
    }
    // Communications: title and the cluster / city / dark-store filters share one row
    if (P.R && P.R.name === 'comms') { const h = document.querySelector('#main > .hero2'); const fb = document.querySelector('#main > .fbar-main'); if (h && fb && !h.contains(fb)) { h.classList.add('cm-hrow'); h.appendChild(fb); } }
    // opening a conversation brings the whole workspace into view (KPIs scroll away), so the composer is never below the fold
    if (P.R && P.R.name === 'comms' && P.R.q.tab !== 'calls') { const w = document.querySelector('.cm-ws.cm-ws3'); const k = w ? S.cur : null; if (w && k !== S._sv) { S._sv = k; setTimeout(() => { const w2 = document.querySelector('.cm-ws.cm-ws3'); if (w2) w2.scrollIntoView({ block: 'start' }); }, 120); } else if (!w) S._sv = null; }
    // keep threads scrolled to the newest message (or to a linked message)
    document.querySelectorAll('.cm-thr').forEach((t) => { const hl = t.querySelector('[data-hl]'); const ais = t.parentElement && t.parentElement.querySelector('.cm-ais'); const key = t.dataset.se + ':' + t.children.length + (hl ? hl.id : '') + (ais ? (ais.classList.contains('open') ? ':x' : ':c') : '');
      if (t._k !== key) { t._k = key; if (hl) { hl.classList.add('hl'); hl.scrollIntoView({ block: 'center' }); } else t.scrollTop = t.scrollHeight; } });
    if ((!P.S.call && CW && CW.innerHTML) || (P.S.call && P.S.call.st === 'ended')) callDraw();
  });




  /* ---------- Communications refinements: Command Centre type scale, spacing and colours ---------- */
})();
