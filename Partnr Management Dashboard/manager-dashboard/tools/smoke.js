/* Headless smoke test: renders routes, then fires every data-act found on each page (and inside any drawer/modal it opens).
   Usage: node tools/smoke.js [route ...]     e.g. node tools/smoke.js '#/team' '#/se/SE-0217'
   Reports render errors, missing action handlers, and exceptions thrown by actions. */
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const root = path.join(__dirname, '..');
const errors = []; const warns = new Set();
const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
const ctx = {
  console: { log: console.log, warn: (...a) => warns.add(a.join(' ')), error: (...a) => errors.push(a.map((x) => (x && x.stack) || x).join(' ')) },
  location: { hash: '', hostname: 'localhost' }, sessionStorage: store(), localStorage: store(), setTimeout: () => 0, clearTimeout: () => 0, setInterval: () => 0, clearInterval: () => 0,
  requestAnimationFrame: () => 0, Date, Math, JSON, Intl,
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, activeElement: null,
    // minimal element factory for code that builds DOM outside #app (e.g. the floating call window in mod-comms.js)
    createElement: () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, appendChild() {}, removeChild() {}, addEventListener() {}, remove() {}, querySelector: () => null, querySelectorAll: () => [], innerHTML: '' }),
    body: { appendChild() {}, removeChild() {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: {} } },
  addEventListener() {}, scrollTo() {},
};
ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
for (const f of files) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { console.log('  (missing file, skipped) ' + f); continue; }
  try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('LOAD ERROR ' + f + ': ' + e.stack); process.exitCode = 1; }
}
const P = ctx.P;
const DEFAULT = ['#/command', '#/command?brief=midday', '#/command?brief=evening', '#/evening', '#/command?city=GGN', '#/analytics?view=hourly&dim=spoc&slot=60&mode=cum&cmp=yday&day=yday', '#/products?view=matrix', '#/products?view=matrix&cols=city&metric=cust', '#/products?view=brandmatrix', '#/products?view=kam', '#/products?view=drops', '#/products?view=drops&sku=P-OIL-SN5', '#/actions', '#/actions?t=handled', '#/actions?t=sug', '#/actions?t=resolved', '#/actions?t=all', '#/actions?od=1', '#/actions?view=category', '#/actions?show=all', '#/actions?resp=other', '#/actions?status=awaiting', '#/actions?kind=leave', '#/actions?view=category&area=spocs&cat=leave', '#/actions?view=category&area=spocs', '#/actions?view=category&area=customers', '#/actions?view=category&area=orders', '#/actions?view=category&area=approvals', '#/actions?view=category&area=spocs&cat=attendance', '#/actions?resp=mine&status=open', '#/actions?pri=critical', '#/actions?status=handled', '#/actions?resp=sug', '#/actions?status=resolved', '#/actions?tab=customers', '#/actions?tab=beat', '#/actions?tab=orders', '#/actions?tab=spocs&kind=commit', '#/actions?tab=spocs&kind=nudgeesc', '#/actions?tab=spocs&kind=evidence', '#/actions?tab=approvals', '#/actions?tab=spocs&lane=sug', '#/actions?tab=spocs&status=progress', '#/actions?tab=approvals&status=done', '#/actions?tab=customers&lane=act&kind=hvrisk', '#/actions?tab=ai', '#/actions?tab=tasks', '#/actions?tab=actnow&q=leave', '#/actions?type=complaint', '#/actions?tab=nudges', '#/actions?tab=rules', '#/admin?tab=nudgelog', '#/admin?tab=nudgelog&sub=contacts', '#/admin?tab=templates',
  '#/team', '#/team?view=all', '#/team?view=compare', '#/team?view=attendance', '#/team?view=coaching', '#/team?view=all&band=red', '#/se/SE-0217', '#/se/SE-0217?tab=performance', '#/se/SE-0217?tab=beat', '#/se/SE-0217?tab=mechanics', '#/se/SE-0217?tab=calls', '#/se/SE-0217?tab=orders', '#/se/SE-0217?tab=incentives', '#/se/SE-0217?tab=campaigns', '#/se/SE-0217?tab=activity',
  '#/beat', '#/beat?tab=execution', '#/beat?tab=map', '#/beat?tab=replan', '#/beat/SE-0217',
  '#/mechanics', '#/mechanics?tab=all', '#/mechanics?tab=all&kpi=inactive&reset=1', '#/mechanics?tab=all&opp=reorder', '#/mechanics?tab=all&opp=declining', '#/mechanics?tab=all&opp=notcovered', '#/mechanics?tab=all&opp=firstorder&cov=notplanned', '#/mechanics?tab=pool', '#/mechanics?tab=pool&origin=prev', '#/mechanics?tab=pool&origin=new', '#/mechanics?tab=pool&age=sla', '#/mechanics?tab=directory&life=new', '#/mechanics?tab=opportunities&opp=partnr_switch', '#/mechanics?tab=reassign', '#/mechanic/M-10001', '#/mechanic/M-10001?tab=orders', '#/mechanic/M-10001?tab=activity', '#/mechanic/M-10001?tab=profile',
  '#/interactions', '#/interactions?tab=directory', '#/interactions?tab=coaching', '#/interaction/VIS-77001',
  '#/analytics', '#/analytics?view=cluster', '#/analytics?view=city', '#/analytics?view=store', '#/analytics?view=manager', '#/analytics?view=se', '#/analytics?view=hourly', '#/analytics?view=compare',
  '#/products', '#/products?view=subcategory', '#/products?view=brand', '#/products?view=attention', '#/products?view=skus', '#/products?view=partnr', '#/products?view=geo', '#/sku/P-OIL-SN5',
  '#/campaigns', '#/campaigns?tab=upcoming', '#/campaigns?tab=draft', '#/campaigns?tab=pending', '#/campaigns?tab=completed', '#/campaign/CMP-PS20',
  '#/targets', '#/targets?tab=weekly', '#/admin?tab=thresholds', '#/orders?status=kam', '#/targets?tab=allocation', '#/targets?tab=history', '#/incentives', '#/incentives?tab=programs', '#/incentives?tab=gates', '#/incentives?tab=eligibility', '#/incentives?tab=payouts', '#/incentives?tab=discrepancies', '#/incentives?tab=changes', '#/incentives?tab=history',
  '#/orders', '#/orders?tab=complaints', '#/order/' + (ctx.PD.orders[0] || {}).id, '#/admin', '#/admin?tab=assignments', '#/admin?tab=rules', '#/admin?tab=data', '#/admin?tab=audit'];
const routes = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT;
const SKIP = new Set(['go', 'sgo', 'collapse', 'mnav', 'export', 'toast', 'close', 'view', 'viewdel']);
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const acts = (h) => { const out = []; for (const m of h.matchAll(/<[a-zA-Z]+\b[^>]*\bdata-act="([^"]+)"[^>]*>/g)) { const d = {}; for (const a of m[0].matchAll(/data-([\w-]+)="([^"]*)"/g)) d[a[1].replace(/-(\w)/g, (_, c) => c.toUpperCase())] = decode(a[2]); out.push(d); } return out; };
const snap = () => JSON.stringify({ f: P.S.f });
let nAct = 0; const missing = new Set();
const render = (label) => { const before = errors.length; let h = ''; try { h = P.html(); } catch (e) { errors.push(label + ' :: html() threw ' + e.stack); } if (errors.length > before) errors[errors.length - 1] = label + ' :: ' + errors[errors.length - 1]; return h; };
for (const r of routes) {
  ctx.location.hash = r; P.S.drawer = null; P.S.modal = null; P.S.pop = null;
  try { P.onRoute(); } catch (e) { errors.push(r + ' :: onRoute ' + e.stack); }
  const h = render(r);
  if (!h.includes('class="page"')) errors.push(r + ' :: no page rendered');
  const seen = new Set();
  const list = acts(h).filter((d) => { const k = JSON.stringify(d); if (seen.has(k)) return false; seen.add(k); return true; });
  const byAct = {}; list.forEach((d) => { (byAct[d.act] = byAct[d.act] || []).push(d); });
  for (const [a, ds] of Object.entries(byAct)) {
    if (!P.A[a]) { missing.add(a + ' (on ' + r + ')'); continue; }
    if (SKIP.has(a)) continue;
    for (const d of ds.slice(0, 3)) {
      const f0 = snap();
      ctx.location.hash = r; P.R = P.parse(r); P.S.drawer = null; P.S.modal = null; P.S.pop = null;
      try { P.A[a](Object.assign({}, d), { dataset: d, value: '', checked: true, closest: () => null }, { preventDefault() {}, stopPropagation() {} }); nAct++; } catch (e) { errors.push(r + ' :: act ' + a + ' ' + JSON.stringify(d) + ' threw ' + e.stack.split('\n').slice(0, 3).join(' | ')); continue; }
      const h2 = render(r + ' after ' + a + JSON.stringify(d));
      // exercise acts inside newly opened drawer/modal once
      if (P.S.drawer || P.S.modal) {
        const inner = acts(h2.slice(h2.indexOf('class="scrim'))).filter((x) => !SKIP.has(x.act));
        for (const d2 of inner.slice(0, 12)) { if (!P.A[d2.act]) { missing.add(d2.act + ' (in overlay from ' + a + ' on ' + r + ')'); continue; } const keepD = P.S.drawer, keepM = P.S.modal; try { P.A[d2.act](Object.assign({}, d2), { dataset: d2, value: '', checked: true, closest: () => null }, {}); nAct++; } catch (e) { errors.push(r + ' :: overlay act ' + d2.act + ' ' + JSON.stringify(d2) + ' threw ' + e.stack.split('\n').slice(0, 3).join(' | ')); } render(r + ' after overlay ' + d2.act); P.S.drawer = keepD; P.S.modal = keepM; }
      }
      P.S.f = JSON.parse(f0).f;
    }
  }
}
console.log(`Routes: ${routes.length} · actions fired: ${nAct}`);
if (missing.size) console.log('MISSING HANDLERS:\n  ' + [...missing].join('\n  '));
if (errors.length) { console.log('ERRORS (' + errors.length + '):\n  ' + [...new Set(errors)].slice(0, 40).join('\n  ')); process.exitCode = 1; } else console.log('No errors.');
