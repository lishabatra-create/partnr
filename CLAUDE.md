# Partnr Sales — design baseline (applies to every design change)

These are **working design assumptions, not client-confirmed facts**. Use them for all requirements, screens, workflows and design prompts, and never present them as confirmed.

## Organisational hierarchy (4 levels)
1. VP of Sales
2. National Distribution Head
3. ASM + Cluster Head (combined Manager) — **primary dashboard persona**
4. SPOC / Sales Executive

Approvals and escalations: ASM → National Distribution Head → VP, according to approved authority rules.

## Scale
- Each combined Manager may oversee hundreds of SPOCs.
- There are more ASMs overall.
- Coverage varies: a Manager may own several dark stores, cities or clusters.
- One core Manager role; scope and access permissions decide what each Manager sees and controls.
- Exact headcounts and territory assignments are not confirmed.

## Client-confirmed (12 Nov 2026 call) — these override the assumptions above where they differ
- **CM = Cluster Manager** (ASM + cluster head combined). **7 CMs, 350 SEs; at most 50 SEs per CM.** CMs work **from the office**.
- **Geography: dark store → city → cluster.** No "area" level anywhere.
- **Beat plans:** AI generates a rolling 7-day (ideally 14-day) plan and **updates it on its own, with no CM approval** (CM only sees what changed). No manual visit inserts or manual plans; the CM's levers are **nudges** and a pre-set **focus day** (campaign priority for chosen stores / SE cohorts, a day ahead or that morning — never mid-day).
- **Leave:** approved in Darwinbox, not here; the dashboard only shows who is on leave. No one-day cover reassignment.
- **CM is accountable for** new customers, Partnr GMV, unique ordering customers and retail GMV; visits / orders per day are hygiene.
- **Times:** stand-up 8:30–9:00; SE check-ins 9:30–10:30.
- **Not for the CM:** mapping organic customers to SEs, SE transfers, account creation. CM may reassign only a deactivated SE's customers. Local incentives: CM designs, SEP/VP approves.

## Design impact
| Area | What to account for |
| --- | --- |
| Dashboard overview | Aggregated KPIs, territory summaries, exception-based prioritisation |
| SPOC management | Hundreds of SPOCs: grouping, advanced search, filters, bulk actions |
| Geography | Cluster, city and dark-store reporting with flexible assignments |
| Alerts & nudges | Prioritisation, deduplication, bulk communication, escalation |
| Beat plans | Reviewing and monitoring many simultaneous plans |
| Targets | Distribution across a large team; individual and territory monitoring |
| Incentives | Bulk eligibility monitoring, scheme progress, exceptions |
| Analytics | Comparisons across many ASMs, stores and SPOCs |
| Approvals | ASM → National Distribution Head → VP |
| Navigation | Summary first, progressive drill-down to individual SPOCs |

## Critical principle
More SPOCs must not proportionally increase what a Manager reviews manually. Aggregate routine activity; surface exceptions, opportunities and decisions that need intervention.

## Visual direction
Follow the Figma design system (file `1jwi4fhnbSyFFFRXgbTuOF`) through `design-system.md`. Older visual notes (Nov refresh, §6.69, `#/system` sheet) are retired as of 8 Dec 2026.

## Design system (must follow)
`Partnr Management Dashboard/design-system.md` is the only design system. It is generated directly from the Figma file "Partnr design system" (key `1jwi4fhnbSyFFFRXgbTuOF`); 8 Dec 2026, user: follow the Figma design system always, the MD made from Figma directly, no other design-system files. Read it before any design change on any page and follow it exactly. A new pattern goes into Figma first, then the MD is regenerated from Figma.

## Prototype
`Partnr Management Dashboard/manager-dashboard/` — check changes with `node tools/smoke.js`, serve with `node tools/serve.js 5178`.

## Sales executive app (Partnr Sales)
- Lives in `Partnr Sales (App)/`. **This git repo is the source of truth** (moved off the claude.ai artifact on 18 Dec 2026). Don't publish to or edit the old artifact (https://claude.ai/artifact/2VeUo8YseLU4gFzH74ehGu) unless the user asks.
- `index.html` was taken from the artifact's last live version, `1797496349-9956` (17 Dec). It's one compiled file: the original Vite/React bundle plus CSS/JS layers on top (`<style id="fixNN">`, `<script id="fixNNjs">`, `se-layer`, `ps-tokens`). Add a change as the next numbered layer (next free: `fix76`) instead of rewriting existing ones.
- Its design rules are the ones in the 15–17 Dec layers (Sparsh's Figma components, Poppins) and `HANDOFF-partnr-sales-app.md`; the dashboard's `design-system.md` doesn't apply here unless the user says so.
- Run it with `node "Partnr Sales (App)/tools/serve.js" 5174`; missing files are logged as `404`. Check every change at phone width (390×844).
- Known missing demo photos: `IMG_2041.jpg`, `IMG_2231.jpg`, `IMG_3302.jpg`.
