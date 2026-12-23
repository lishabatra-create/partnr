/* 23 Dec user: every Action Centre case opens as ONE side sheet, built on the Figma "Side sheet" component (page "Final · Side sheets").
   Header: case ID | title, then "Raised … | Due …". Body: titled sections, each a bordered card (Side sheet/Section).
   Footer: Escalate to VP on the left, the decision on the right. No pop-ups for cases, no duplicate action rows. */
(() => {
  const D = P.D; const NA = P.NA; const esc = P.esc;
  const find = (id) => NA.items().find((i) => i.id === id);
  const st = (id) => String(P.storeName(id) || id || '').replace(/ \(.*\)/, '');
  const ago = (m) => (m == null ? '' : m < 60 ? `${Math.max(1, Math.round(m))} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`);
  const cap = (t) => String(t || '').replace(/^./, (c) => c.toUpperCase());
  const PRI = { critical: ['Critical', 'crit'], high: ['High', 'warn'], medium: ['Medium', 'info'], low: ['Low', 'mute'] };

  // Figma parts
  const sec = (t, inner, action) => `<div class="cp-s"><div class="cp-st">${esc(t)}</div>${inner}${action || ''}</div>`;
  const card = (inner) => `<div class="cp-c">${inner}</div>`;
  const rows = (R) => card(R.filter((r) => r && r[1]).map(([l, v]) => `<div class="cp-r"><span>${esc(l)}</span><b>${v}</b></div>`).join(''));
  const person = (s, right, line) => card(`<div class="cs-pr">${P.av(s.name, s.photo, 'sm')}<span><b>${esc(s.name)}</b><small>${esc(st(s.store))}</small></span>${right ? `<span class="cs-prr">${right}</span>` : ''}</div>${line ? `<p class="cp-q">${line}</p>` : ''}`);
  const hist = (L) => card(L.map((h) => `<div class="cs-h"><i class="${h.c || ''}"></i><span><b>${esc(h.t)}</b>${h.n ? `<small>${esc(h.n)}</small>` : ''}</span><em>${esc(h.at || '')}</em></div>`).join(''));

  function history(it) {
    const se = it.se && D.seById[it.se];
    const raised = { t: it.k === 'sent' ? 'Sent by you' : se && /claim|request|return|leave|cci|loc|disc/.test(it.k + ' ' + it.cat) ? `Raised by ${se.name}` : 'Raised by the system', at: ago(it.ageMin), c: 'o' };
    const L = [raised];
    if (it.sys) L.push({ t: 'System tried', n: it.sys, at: '', c: 'n' });
    NA.hist(it.id).slice().reverse().forEach((h) => L.push({ t: h.by === D.manager.name ? 'You' : h.by, n: h.note, at: String(h.at || '').replace('Today ', ''), c: /reject/i.test(h.note) ? 'r' : /approv|resolv/i.test(h.note) ? 'g' : /escalat/i.test(h.note) ? 'e' : 'n' }));
    const e = D.naEscs && D.naEscs[it.id]; if (e) L.push({ t: `Escalated to ${e.to}`, n: e.reason, at: e.at, c: 'e' });
    return L;
  }

  function generic(it) {
    const se = it.se && D.seById[it.se]; const m = it.mech && D.mechById[it.mech];
    const pr = PRI[it.pri] || PRI.medium;
    const issue = card(`<div class="cs-is">${it.amount ? `<b class="cs-amt">${P.inr(it.amount, { full: 1 })}</b>` : ''}${P.badge(pr[0], pr[1], true)}${it.sst ? P.badge(esc(it.sst), 'mute', true) : ''}</div><p class="cp-q">${esc(cap(it.why))}</p>`);
    const rec = it.open ? `<button type="button" class="linkbtn cs-rec" data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id || '')}">Open full record</button>` : it.href ? `<a class="linkbtn cs-rec" href="${it.href}">Open full record</a>` : '';
    const ev = rows([
      it.sub && it.sub !== it.why ? ['Details', esc(it.sub)] : null,
      m ? ['Customer', `${esc(m.name)} · ${esc(st(m.store || (se && se.store)))}`] : null,
      ['Category', esc((NA.AREAS.find((a) => a[0] === it.area) || [0, ''])[1])],
      it.owner && it.owner !== 'You' ? ['Owner', esc(it.owner)] : null,
      it.due ? ['Waiting', esc(cap(it.due))] : null,
    ]);
    return sec('Issue details', issue) + (se ? sec('SE', person(se, se.cohort ? P.cohort(se.cohort) : '')) : '') + sec('Evidence', ev, rec);
  }

  function foot(it) {
    const open = !NA.fin(it.out); const mine = NA.isMine(it);
    if (!open) return `<span class="sp"></span><button type="button" class="btn" data-act="close" data-w="drawer">Close</button>`;
    const B = []; const btn = (b, cls) => NA.btn(Object.assign({}, b, { cls }), '');
    const escB = canEsc(it) && !(it.btn && /Esc/i.test(it.btn.act + it.btn.l)) ? `<button type="button" class="btn" data-act="naEsc" data-id="${esc(it.id)}">Escalate to VP</button>` : '';
    if (it.dec && mine) { B.push(`<button type="button" class="btn danger fill" data-act="naDecide" data-id="${esc(it.id)}" data-v="reject">Reject</button>`); B.push(`<button type="button" class="btn primary" data-act="naDecide" data-id="${esc(it.id)}" data-v="approve">${it.role === 'Forward' ? 'Forward to VP' : 'Approve'}</button>`); }
    else {
      if (it.btn2 && !/Esc/i.test(it.btn2.act + it.btn2.l)) B.push(btn(it.btn2, ''));
      else if (it.k !== 'sent') B.push(`<button type="button" class="btn" data-act="naRes" data-id="${esc(it.id)}" data-v="resolved">Mark resolved</button>`);
      if (it.btn) B.push(btn(it.btn, 'primary')); else if (it.k === 'sent' && it.open) B.push(`<button type="button" class="btn primary" data-act="drawer" data-n="${esc(it.open.n)}" data-id="${esc(it.open.id || '')}">Track request</button>`);
    }
    return `${escB}<span class="sp"></span>${B.join('')}`;
  }

  const canEsc = (it) => !NA.fin(it.out) && it.k !== 'sent' && it.resp !== 'sug' && it.role !== 'Forward' && !/^(AI|SUG)-/.test(it.id) && !(D.naEscs && D.naEscs[it.id]);
  P.drawers.naCase = (o) => {
    const it = find(o.id); if (!it) return { title: 'Case not found', body: P.empty('This case is no longer open', '') };
    const cp = P.cpB && P.cpB[it.k] ? P.cpB[it.k](it) : null;
    const title = cp ? cp.title : it.title;
    const dueTxt = it.due ? cap(it.due) : ''; const red = it.overdue || /overdue|today/i.test(dueTxt);
    const sub = `Raised ${esc(ago(it.ageMin) || 'today')}${dueTxt ? `<span class="cs-sep"></span><span class="${red ? 'cs-due' : ''}">${esc(dueTxt)}</span>` : ''}`;
    const body = `<div class="cp cs">${cp ? cp.body : generic(it)}${sec('History', hist(history(it)), `<button type="button" class="btn cs-note" data-act="naNote" data-id="${esc(it.id)}">${P.ic('plus')}Add note</button>`)}</div>`;
    let ft = cp && cp.foot ? cp.foot : foot(it);
    if (cp && !/naEsc|cpEsc|Escalate|Forward/.test(ft) && canEsc(it)) ft = `<button type="button" class="btn" data-act="naEsc" data-id="${esc(it.id)}">Escalate to VP</button>` + ft;
    return { title: `<span class="cs-t"><span class="cs-id">${esc(it.id)}</span><span class="cs-sep"></span>${esc(title)}</span>`, sub, body, foot: ft };
  };

  // every way into a case opens the side sheet
  P.A.naOpen = (d) => { const it = find(d.id); if (!it) return; P.S.pop = null; P.S.modal = null; P.S.drawer = { n: 'naCase', id: it.id }; };
  P.A.naNote = (d) => { P.S.modal = { n: 'naNoteM', id: d.id }; };
  P.modals.naNoteM = (m) => ({ title: 'Add note', sub: '', body: `<div class="fld"><label for="cs-n">Note</label><textarea class="inp" id="cs-n" name="note" rows="4" placeholder="What happened, or what you decided"></textarea></div>`,
    foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="naNoteDo" data-id="${esc(m.id)}">Add note</button>` });
  P.A.naNoteDo = (d) => { const v = P.vals('.modal'); const n = String(v.note || '').trim(); if (!n) { P.toast('Write a note first', { err: 1 }); return false; }
    (D.naHist[d.id] = D.naHist[d.id] || []).unshift({ at: 'Today ' + P.clock(), by: D.manager.name, note: n }); P.S.modal = null; P.toast('Note added'); };

  P.css(`
  body .drawer:has(> .db > .cp.cs):not(#a):not(#b):not(#c) { width: min(640px, calc(100vw - 20px)) !important; }
  body .drawer:has(> .db > .cp.cs) > .df:not(#a):not(#b):not(#c):not(#d) { justify-content: flex-start !important; }
  body .drawer:has(> .db > .cp.cs) > .df > .sp:not(#a):not(#b):not(#c):not(#d) { flex: 1 1 auto !important; display: block !important; }
  body .drawer:has(> .db > .cp.cs) > .df > [data-act="naEsc"]:not(#a):not(#b):not(#c):not(#d):not(#e) { order: 1 !important; margin: 0 !important; }
  body .drawer:has(> .db > .cp.cs) > .df > .sp:not(#a):not(#b):not(#c):not(#d):not(#e) { order: 2 !important; }
  body .drawer .cs-t { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  body .drawer .cs-sep { display: inline-block; width: 1px; height: 14px; background: #d1d5db; margin: 0 8px; vertical-align: middle; }
  body .drawer .cs-t .cs-sep { height: 18px; margin: 0; }
  body .drawer .cs-due { color: #c0322a; }
  body .cp.cs:not(#a):not(#b):not(#c) { gap: 20px; }
  body .cp.cs .cs-is { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  body .cp.cs .cs-amt { font: 500 20px/28px Poppins, Inter, sans-serif; color: #111318; }
  body .cp.cs .cs-pr { display: flex; align-items: center; gap: 12px; }
  body .cp.cs .cs-pr > span:not(.cs-prr) { display: flex; flex-direction: column; min-width: 0; }
  body .cp.cs .cs-pr b { font: 500 14px/20px Poppins, Inter, sans-serif; color: #111318; }
  body .cp.cs .cs-pr small { font: 400 12px/18px Poppins, Inter, sans-serif; color: #4b5563; }
  body .cp.cs .cs-prr { margin-left: auto; }
  body .cp.cs .cs-h { display: grid; grid-template-columns: 8px minmax(0, 1fr) auto; gap: 8px; align-items: baseline; }
  body .cp.cs .cs-h > i { width: 6px; height: 6px; border-radius: 50%; background: #9ca3af; transform: translateY(-2px); }
  body .cp.cs .cs-h > i.o { background: #e0a526; } body .cp.cs .cs-h > i.e { background: #2450a3; } body .cp.cs .cs-h > i.g { background: #3daf78; } body .cp.cs .cs-h > i.r { background: #e5554a; }
  body .cp.cs .cs-h > span { display: flex; flex-direction: column; min-width: 0; }
  body .cp.cs .cs-h b { font: 500 12px/18px Poppins, Inter, sans-serif; color: #111318; }
  body .cp.cs .cs-h small { font: 400 12px/18px Poppins, Inter, sans-serif; color: #4b5563; }
  body .cp.cs .cs-h em { font: 400 12px/18px Poppins, Inter, sans-serif; font-style: normal; color: #4b5563; white-space: nowrap; }
  body .cp.cs .cs-note, body .cp.cs .cs-rec { align-self: flex-start; margin-top: 4px; }
  body .cp.cs .cs-note svg { width: 16px; height: 16px; }
  `);
})();
