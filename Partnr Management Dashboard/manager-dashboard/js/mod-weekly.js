/* Phase 1 — Weekly targets (per SE × week × KPI), bulk upload, cascade view, and the thresholds editor.
   Mounted as Targets › Weekly targets (#/targets?tab=weekly) and Settings › Thresholds (#/admin?tab=thresholds). */
(function () {
  'use strict';
  const P = window.P, D = P.D, esc = P.esc;
  P.S.wkk = P.S.wkk || 'gmv';
  const KP = () => P.WKPIS.find((x) => x.k === P.S.wkk) || P.WKPIS[0];

  /* ---------- Weekly targets view ---------- */
  P.weeklyTargetsView = () => {
    const ses = P.ses(); const k = P.S.wkk; const d = KP(); const w = P.wk();
    const sum = P.wkSum(ses, k); const asm = D.asmWeekTarget[k]; const all = P.wkSum(D.ses, k); const diff = asm - all;
    const ach = ses.reduce((a, s) => a + P.wkAch(s, k), 0);
    const kpiPills = P.pills(P.WKPIS.map((x) => [x.k, x.l]), k, (id) => `data-act="wkKpi" data-v="${id}"`);
    const cols = [
      { k: 'name', l: 'SE', v: (s) => s.name, r: (s) => P.who(s), lock: 1 },
      { k: 'band', l: 'Bucket', v: (s) => s.band, r: (s) => P.bandB(s.band) },
      { k: 't', l: 'Week target', num: 1, v: (s) => s.wt[k], r: (s) => `<b>${d.fmt(s.wt[k])}</b>` },
      { k: 'day', l: 'Daily target', num: 1, v: (s) => P.dayTarget(s, k), r: (s) => d.fmt(Math.round(P.dayTarget(s, k))), tip: 'Week target ÷ ' + w.len + ' days' },
      { k: 'a', l: 'Achieved', num: 1, v: (s) => P.wkAch(s, k), r: (s) => d.fmt(P.wkAch(s, k)) },
      { k: 'pace', l: 'Week pace', v: (s) => P.wkPace(s, k), r: (s) => P.cellBar(P.wkPace(s, k), { rag: 1 }), tip: 'Achieved vs expected by now' },
      { k: 'need', l: 'Needed per day', num: 1, v: (s) => P.wkNeed(s, k), r: (s) => P.needB(s, k) },
      { k: 'month', l: 'Month (roll-up)', num: 1, v: (s) => P.monthTarget(s, k), r: (s) => d.fmt(Math.round(P.monthTarget(s, k))), hide: 1 },
      { k: 'basis', l: 'Target basis', v: (s) => s.wtBasis, r: (s) => `<span class="small">${esc(s.wtBasis)}</span>` },
      { k: 'edit', l: '', nosort: 1, r: (s) => `<button class="btn xs" data-act="modal" data-n="wtEdit" data-se="${s.id}" data-k="${k}">${P.ic('edit')}Edit</button>` },
    ];
    return `<div class="grid g4">
        ${P.kpi({ l: 'CM week target · ' + esc(d.l), v: d.fmt(asm), sub: 'Set by National Head', icon: 'target' })}
        ${P.kpi({ l: 'Sum of SE targets', v: d.fmt(all), sub: `${D.ses.length} SEs`, icon: 'users' })}
        ${P.kpi({ l: 'Difference', v: (diff >= 0 ? '+' : '−') + d.fmt(Math.abs(diff)), d: P.badge(Math.abs(diff) / Math.max(1, asm) < 0.01 ? 'Balanced' : diff > 0 ? 'Under-allocated' : 'Over-allocated', Math.abs(diff) / Math.max(1, asm) < 0.01 ? 'pos' : 'warn'), sub: 'CM total − SE sum', icon: 'swap' })}
        ${P.kpi({ l: 'Achieved this week · in view', v: d.fmt(ach), prog: Math.min(1, ach / Math.max(1, sum)), tone: P.ragBar(ach / Math.max(1, sum * (D.week.day - 1 + D.dayProgress) / w.len)), sub: `${w.label} · ${P.pct(ach / Math.max(1, sum))} of ${d.fmt(sum)}`, icon: 'activity' })}
      </div>
      ${P.card({ t: 'Cascade', sub: 'CM total vs the sum of SE targets, by dark store', acts: kpiPills, body: cascade(k, d) })}
      ${P.table({ id: 'wk-' + k, rows: ses, cols, noun: 'SEs', select: true, search: (s) => s.name + ' ' + s.id + ' ' + s.phone, ph: 'Search SE, ID or phone', sort: { k: 'pace', d: 1 }, title: 'Weekly targets · ' + esc(d.l),
        tools: `<button class="btn sm" data-act="modal" data-n="wtUpload">${P.ic('download')}Bulk upload</button><span class="note">${P.cfgBadge('week_len')} Week length ${w.len} days · daily = week ÷ ${w.len}</span>`,
        bulk: [{ l: 'Nudge with need/day', act: 'wkNudge', icon: 'send' }],
        groups: [{ k: 'store', l: 'Dark store', fn: (s) => s.store, label: (x) => P.storeName(x) }, { k: 'basis', l: 'Target basis', fn: (s) => s.wtBasis }] })}
      <div class="footnote">${P.ic('info').replace('<svg ', '<svg style="width:13px;height:13px" ')} Targets are set per SE, per week, per KPI. Basis formula: ${esc(P.cfg('derived_target_formula'))} ${P.illus()}. Monthly view is the roll-up of weeks.</div>`;
  };
  function cascade(k, d) {
    const rows = D.stores.filter((s) => P.geoOK(s)).map((st) => { const ss = D.ses.filter((s) => s.store === st.id); const t = P.wkSum(ss, k); const a = ss.reduce((x, s) => x + P.wkAch(s, k), 0); return { st, n: ss.length, t, a }; });
    const max = Math.max(1, ...rows.map((r) => r.t));
    return `<div class="tscroll" style="max-height:300px">${P.ch.hbars(rows.map((r) => ({ l: r.st.short + ' · ' + r.n, v: r.t, marker: r.a, href: '#/targets?tab=weekly&store=' + r.st.id })), { fmt: (v) => d.fmt(Math.round(v)), max })}</div><div class="note mt8">Bar = sum of SE week targets · marker = achieved so far</div>`;
  }
  P.A.wkKpi = (d) => { P.S.wkk = d.v; };
  P.A.wkNudge = (d) => { const k = P.S.wkk; const ids = P.list(d.ids); P.S.modal = { n: 'nudge', ses: ids.join(','), text: ids.length === 1 ? `You need ${KP().fmt(Math.ceil(P.wkNeed(D.seById[ids[0]], k)))} a day for the rest of the week on ${KP().l}.` : `Check your “need per day” for ${KP().l} in the app and plan today’s visits to close it.` }; };

  P.modals.wtEdit = (m) => {
    const s = D.seById[m.se]; const k = m.k || P.S.wkk; const d = P.WKPIS.find((x) => x.k === k);
    return { title: 'Edit week target · ' + esc(s.name), sub: `${esc(d.l)} · Week ${D.week.no} · current ${d.fmt(s.wt[k])} (${esc(s.wtBasis)})`,
      body: `<div class="form"><div class="two"><div class="fld"><label for="wt-v">New week target</label><input class="inp" id="wt-v" name="val" type="number" value="${s.wt[k]}"></div>
        <div class="fld"><label for="wt-e">Effective date</label><input class="inp" id="wt-e" name="eff" type="date" value="2026-11-11"></div></div>
        <div class="fld"><label for="wt-r">Reason (required)</label><input class="inp" id="wt-r" name="reason" placeholder="e.g. Market day shift, store stock-out"></div>
        <div class="note">Daily target becomes target ÷ ${P.wk().len}. Changes above your limit go to the National Head. ${P.permBadge('target.adjust')}</div>
        ${s.wtHistory.length ? `<div class="sec-t">History</div>${s.wtHistory.slice(0, 4).map((h) => `<div class="small">${esc(h.at)} · ${esc(h.by)} · ${h.kpi ? esc(h.kpi) + ' ' + h.from + ' → ' + h.to + ' · ' : ''}${esc(h.reason)} (from ${esc(h.effective)})</div>`).join('')}` : ''}</div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="wtSave" data-se="${s.id}" data-k="${k}">Save target</button>` };
  };
  P.A.wtSave = (d) => {
    const v = P.vals('.modal'); const s = D.seById[d.se];
    if (!v.reason || !v.eff) { if (typeof document !== 'undefined' && document.getElementById('wt-r')) document.getElementById('wt-r').classList.add('err'); P.toast('Add a reason and an effective date', { err: 1 }); return; }
    if (P.setWeekTarget(d.se, d.k, v.val || s.wt[d.k], { reason: v.reason, effective: v.eff })) { P.S.modal = null; P.toast('Week target updated for ' + esc(s.name) + ' · effective ' + esc(v.eff)); }
  };
  P.modals.wtUpload = () => ({ title: 'Bulk upload week targets', sub: 'CSV by phone number or SE ID. One row per SE; columns: id_or_phone, gmv, partnr, opd, opdq, newreact, firstTime.', wide: true,
    body: `<div class="form"><div class="fld"><label for="wu-f">CSV file</label><input class="inp" id="wu-f" type="file" accept=".csv,text/csv" data-ch="wuFile" style="height:auto;padding:8px"></div>
      <div class="fld"><label for="wu-t">…or paste rows</label><textarea class="inp mono" id="wu-t" name="csv" style="min-height:120px">id_or_phone,gmv,partnr,opd,opdq,newreact,firstTime
SE-0217,118000,21000,52,32,6,3
${D.ses[5].phone.replace(/\s/g, '')},96000,17500,44,27,5,2</textarea></div>
      <div class="two"><div class="fld"><label for="wu-e">Effective date</label><input class="inp" id="wu-e" name="eff" type="date" value="2026-11-16"></div><div class="fld"><label for="wu-r">Reason (required)</label><input class="inp" id="wu-r" name="reason" value="Week 47 upload"></div></div>
      ${P.S.wuResult ? `<div class="errbox ${P.S.wuResult.bad.length ? '' : 'info'}">${P.S.wuResult.ok} rows matched${P.S.wuResult.bad.length ? ' · not matched: ' + P.S.wuResult.bad.map(esc).join(', ') : ''}</div>` : ''}</div>`,
    foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="wtUploadGo">${P.ic('check')}Validate & apply</button>` });
  P.C.wuFile = (v, el) => { const f = el.files && el.files[0]; if (!f) return false; const r = new FileReader(); r.onload = () => { const t = document.getElementById('wu-t'); if (t) t.value = String(r.result); }; r.readAsText(f); return false; };
  P.A.wtUploadGo = () => {
    const v = P.vals('.modal'); const lines = String(v.csv || '').trim().split(/\r?\n/).filter(Boolean);
    if (!v.reason || !v.eff) { P.toast('Add a reason and an effective date', { err: 1 }); return; }
    const head = (lines.shift() || '').split(',').map((x) => x.trim()); const bad = []; let ok = 0;
    lines.forEach((ln) => {
      const c = ln.split(',').map((x) => x.trim()); const key = c[0].replace(/\s/g, '');
      const s = D.seById[key] || D.ses.find((x) => x.phone.replace(/\s/g, '') === key); if (!s) { bad.push(c[0]); return; }
      head.slice(1).forEach((h, i) => { if (s.wt[h] != null && c[i + 1] !== '' && !isNaN(+c[i + 1])) P.setWeekTarget(s.id, h, +c[i + 1], { reason: v.reason + ' (bulk upload)', effective: v.eff }); });
      ok++;
    });
    P.S.wuResult = { ok, bad };
    if (!bad.length) { P.S.modal = null; P.S.wuResult = null; P.toast(ok + ' SE targets uploaded · effective ' + esc(v.eff)); }
  };

  /* ---------- Thresholds (settings) ---------- */
  P.thresholdsView = () => {
    const groups = P.groupBy(Object.values(P.CFG), (c) => c.group);
    const all = Object.values(P.CFG); const unc = all.filter((c) => c.unconfirmed).length; const changed = all.filter((c) => c.history.length > 1).length;
    const RULES21 = ['late_first_visit', 'journey_gap_min', 'no_work_escalate_h', 'no_call_h', 'zero_orders_after', 'driveby_pct', 'dormant_book_pct', 'high_returns_pct', 'new_spoc_days', 'geofence_m', 'derived_target_formula', 'approval_sla_h', 'alert_expiry_h'];
    return `<div class="stats">${P.stat({ l: 'Rules & thresholds', v: all.length })}${P.stat({ l: 'Unconfirmed decisions', v: unc, tone: 'warn', href: '#/admin?tab=decisions' })}${P.stat({ l: 'Changed from initial', v: changed, tone: 'info' })}${P.stat({ l: 'Field & alert rules', v: RULES21.filter((id) => P.CFG[id]).length + ' / ' + RULES21.length, tone: 'pos' })}</div>
      <div class="note">Every rule is a setting with an owner and the week it takes effect. Changing one needs a reason and is versioned; restore any earlier version from History. ${P.permBadge('rule.global')}</div>
      ${Object.entries(groups).map(([g, list]) => P.card({ t: esc(g), body: `<div class="tbl-wrap"><div class="tscroll"><table class="t"><thead><tr><th>Rule</th><th>Value</th><th>Owner</th><th>Effective</th><th>Status</th><th></th></tr></thead><tbody>${list.map((c) => `<tr><td class="b">${esc(c.label)}${c.note ? `<div class="faint small">${esc(c.note)}</div>` : ''}</td><td>${esc(P.cfgFmt(c.id))}</td><td class="small">${esc(c.owner)}</td><td>${esc(c.effective)}</td><td>${P.cfgBadge(c.id)}</td><td class="right"><button class="btn xs" data-act="modal" data-n="cfgEdit" data-id="${c.id}">${P.ic('edit')}Change</button> <button class="btn xs ghost" data-act="drawer" data-n="cfgHistory" data-id="${c.id}">History · ${c.history.length}</button></td></tr>`).join('')}</tbody></table></div></div>` })).join('')}`;
  };
  P.modals.cfgEdit = (m) => {
    const c = P.CFG[m.id];
    const input = c.options ? `<select class="inp" id="cf-v" name="val">${c.options.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(c.value) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`
      : c.type === 'bool' ? `<select class="inp" id="cf-v" name="val"><option value="true" ${c.value ? 'selected' : ''}>Yes</option><option value="false" ${c.value ? '' : 'selected'}>No</option></select>`
        : c.type === 'pct' ? `<input class="inp" id="cf-v" name="val" type="number" step="0.01" value="${c.value}"><span class="hint">As a fraction — 0.7 = 70%</span>`
          : c.type === 'time' ? `<input class="inp" id="cf-v" name="val" type="time" value="${esc(c.value)}">` : `<input class="inp" id="cf-v" name="val" type="${c.type === 'num' ? 'number' : 'text'}" value="${esc(c.value)}">`;
    return { title: 'Change setting', sub: esc(c.label) + ' · now ' + esc(P.cfgFmt(c.id)) + (c.unconfirmed ? ' · awaiting client decision' : ''),
      body: `<div class="form"><div class="fld"><label for="cf-v">New value</label>${input}</div>
        <div class="two"><div class="fld"><label for="cf-w">Effective week</label><select class="inp" id="cf-w" name="week"><option>W46</option><option selected>W47</option><option>W48</option></select></div><div class="fld"><label for="cf-r">Reason (required)</label><input class="inp" id="cf-r" name="reason" placeholder="Why is this changing?"></div></div>
        <div class="note">Numbers across the dashboard recalculate immediately in this prototype. ${P.cfgBadge(c.id)}</div></div>`,
      foot: `<span class="sp"></span><button class="btn" data-act="close" data-w="modal">Cancel</button><button class="btn primary" data-act="cfgSave" data-id="${c.id}">Save setting</button>` };
  };
  P.A.cfgSave = (d) => { const v = P.vals('.modal'); const c = P.CFG[d.id]; if (P.setCfg(d.id, v.val === undefined ? c.value : v.val, { reason: v.reason, week: v.week })) { P.S.modal = null; P.toast('Setting saved · ' + esc(c.label) + ' = ' + esc(P.cfgFmt(d.id))); } };
  P.drawers.cfgHistory = (m) => { const c = P.CFG[m.id]; return { title: esc(c.label), sub: 'Version history · newest first', body: P.timeline(c.history.slice().reverse().map((h, i) => ({ t: h.week, c: i ? 'n' : 'g', h: `<b>${esc(P.cfgFmt(c.id, h.value))}</b> · ${esc(h.by)} · ${esc(h.at)}<div class="muted small">${esc(h.reason)}</div>${i ? `<button class="btn xs mt4" data-act="cfgRestore" data-id="${c.id}" data-i="${c.history.length - 1 - i}">${P.ic('undo')}Restore</button>` : ''}` }))) }; };
  P.A.cfgRestore = (d) => { const c = P.CFG[d.id]; const h = c.history[+d.i]; if (h && P.setCfg(d.id, h.value, { reason: 'Restored version from ' + h.week, week: 'W47' })) P.toast('Restored ' + esc(c.label)); };
})();
