/* Design-system audit (1 Dec 2026): turns the last checker run (tools/check-baseline.json) into a page-by-page list,
   grouped by module, for the module-by-module rollout.  Usage: node tools/check.js --accept && node tools/audit.js
   Writes ../design-audit.md. Hand-reviewed items (things the checker cannot see) live in tools/audit-manual.json. */
const fs = require('fs'); const path = require('path');
const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'check-baseline.json'), 'utf8'));
const manualPath = path.join(__dirname, 'audit-manual.json');
const manual = fs.existsSync(manualPath) ? JSON.parse(fs.readFileSync(manualPath, 'utf8')) : {};
const MOD = [['#/overview', 'Overview'], ['#/nudges', 'Nudges'], ['#/team', 'My Team'], ['#/beat', 'Beat Plans & Field'], ['#/interactions', 'Visits & Calls'], ['#/mechanics', 'Customers & Opportunities'], ['#/comms', 'Communications'], ['#/analytics2', 'Sales Analytics'], ['#/reportsold', 'Reports & MIS (old)'], ['#/reports', 'Reports & MIS'], ['#/products2', 'Products & Brands'], ['#/campaigns', 'Campaigns'], ['#/targets', 'Targets & Allocation'], ['#/incentives', 'Incentives & Payouts'], ['#/orders', 'Orders & Service'], ['#/admin', 'Settings']];
const modOf = (r) => (MOD.find(([p]) => r === p || r.startsWith(p + '?') || r.startsWith(p + '/')) || [r, r])[1];
const TAB = (r) => { const q = r.split('?')[1] || ''; const m = q.match(/(?:tab|view|s)=([a-z0-9]+)/i); return m ? m[1] : 'main'; };
const RULE = {
  'C1 control height': 'Controls not 32px (C1)', 'A6 uppercase': 'Uppercase outside KPI labels and table headers (A6)', 'A6 Title Case': 'Title Case (A6)',
  'D3 pill colour': 'Old tinted pills (D3)', 'A3 off-scale blue': 'Chart blue not on the data scale (A3)', 'I1 subtext number-led': 'Subtext led by numbers (I1)',
  'I1 subtext two lines': 'Subtext on two lines (I1)', 'B3 header controls below the title': 'Header filters below the title, not on one row (B3)', 'D11 table framed inside a card': 'Table framed inside a card (D11)',
  'F AI says no why': 'AI text with no reason (F)', 'F AI more than 3 lines': 'AI text over 3 lines (F)', 'D2 ID under name': 'ID under a name (D2)', 'D2 absolute date': 'Absolute date instead of "N days ago" (D2)',
  'C2 filter on the left': 'Filter on the left of its row (C2)', 'I1 internal note': 'Internal / prototype note visible (I1)', 'A8 section gap': 'Section gap not 24 (A8)', 'A8 gap between cards': 'Gap between cards not 16 (A8)',
  'A8 card padding': 'Card padding not 20 (A8)', 'A8 title to content': 'Title to content not 16 (A8)', 'A8 table spacing': 'Table row / column spacing (A8)', 'A8 tile padding': 'Tile padding (A8)', 'A8 shadow in page': 'Shadow inside the page (A8)', 'A8 card corners': 'Card corners not 8 (A8)',
  'D2 three items in a cell': 'More than two items in a cell (D2)', 'D2 action column not last': 'Action column not last (D2)', 'C1 one primary': 'More than one dark primary (C1)', 'C3 row count': 'Row count in a toolbar (C3)', 'I1 dash': 'Dash in text (I1)', 'I1 pts': '"pts" in text (I1)', 'I1 ≈': '"≈" in text (I1)', 'I1 mechanic': '"mechanic" in the CM view (I1)',
};
const byMod = new Map();
for (const [r, v] of Object.entries(base)) { const m = modOf(r); if (!byMod.has(m)) byMod.set(m, []); byMod.get(m).push([r, v]); }
const L = []; const stamp = new Date().toISOString().slice(0, 10);
let total = 0, pagesBad = 0; const ruleTotals = {};
for (const [, pages] of byMod) for (const [, v] of pages) { total += v.hits.length; if (v.hits.length) pagesBad++; v.hits.forEach((h) => { ruleTotals[h.rule] = (ruleTotals[h.rule] || 0) + 1; }); }
L.push(`# Design-system audit · ${stamp}`, '', `Every page and tab the sidebar reaches (${Object.keys(base).length}), checked at 1440 × 900 against the design system (block IDs in brackets; sheet #/system and the Figma file). ${pagesBad} of them break at least one rule, ${total} hits in all.`, '', 'What the checker cannot see is listed under "From review" (from your feedback and my own pass). Pop-ups and drawers are not crawled yet.', '');
L.push('## Rules broken most', '', '| Rule | Hits |', '|---|---|');
Object.entries(ruleTotals).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => L.push(`| ${RULE[k] || k} | ${n} |`)); L.push('');
for (const [m] of MOD) {
  const name = m; const mod = MOD.find((x) => x[0] === name)[1]; const pages = byMod.get(mod) || []; if (!pages.length && !manual[mod]) continue;
  const n = pages.reduce((a, [, v]) => a + v.hits.length, 0);
  L.push(`## ${mod}`, '', `${pages.length} page${pages.length === 1 ? '' : 's'} checked · ${n} hits`, '');
  for (const [r, v] of pages) {
    L.push(`### ${TAB(r) === 'main' ? 'Main page' : 'Tab: ' + TAB(r)} · \`${r}\``, '');
    if (!v.hits.length) { L.push('- Passes every automatic rule.', ''); continue; }
    const g = {}; v.hits.forEach((h) => { (g[h.rule] = g[h.rule] || []).push(h); });
    Object.entries(g).sort((a, b) => b[1].length - a[1].length).forEach(([k, hs]) => { const ex = [...new Set(hs.map((h) => (h.where ? h.where + ': ' : '') + h.detail))].slice(0, 3).map((x) => x.replace(/\|/g, '/').slice(0, 110)); L.push(`- **${RULE[k] || k}** · ${hs.length} · e.g. ${ex.join(' · ')}`); });
    L.push('');
  }
  if (manual[mod]) { L.push('### From review', ''); manual[mod].forEach((x) => L.push(`- ${x}`)); L.push(''); }
}
fs.writeFileSync(path.join(__dirname, '..', '..', 'design-audit.md'), L.join('\n'));
console.log(`design-audit.md · ${Object.keys(base).length} pages · ${pagesBad} with problems · ${total} hits`);
