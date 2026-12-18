# Prompt — Command Centre simplification + Needs Attention worklist

You are modifying the existing Partnr Sales Manager prototype. Implement the changes directly in code; do not stop at a plan.

## Context
- App: `Partnr Management Dashboard/manager-dashboard/` (vanilla JS, no build). Read `/Users/unthinkable-mac/Downloads/Partnr/CLAUDE.md` first: design baseline (ASM persona, hundreds of SPOCs, exception-first), and unconfirmed rules must be settings marked illustrative.
- Command Centre = `js/mod-command.js` (route `command`, `hdr2: true` clean header). Action Centre = `js/mod-actions.js` (route `actions`). Evening review = `js/mod-evening.js`. Framework and shared UI = `js/core.js` (P.route, P.A actions, P.kpi, P.card, P.table, P.drawers, P.modals, P.NAV, P.cfg). Styles: `css/refresh.css`. Command Centre-only styles are scoped under `.r-command`, using 10px card radius, 8px for inner items, 6px for chips, SE-app border and shadow, and a white canvas with a soft blue wash. Follow that design language exactly.
- Product goal: "Show less upfront; make every important insight easy to understand, investigate and act on." Monitor → Diagnose → Act → Track outcomes. AI lives inside the sections it explains, never as a standalone panel. Separate what the Manager MUST do from what the system SUGGESTS.
- Scope: change only the Command Centre, the Action Centre → Needs Attention worklist, and the sidebar entries involved. Do not restyle other modules. Keep the header and filter row as they are, except the filter list change below.
- Live copy: other sessions publish to the artifact https://claude.ai/artifact/8EKguDKfkBghyUGmtn8Q2i. Before editing, pull the latest `js/*` and `css/*` from it (Artifact read with `paths`). After editing, merge onto the newest version before publishing. Never overwrite others' changes.

## Command Centre: final structure (top to bottom)

0. **Header (exists).** Change the Command Centre page filters to Cluster, City and Dark store only (remove Performance band, Cohort and Attendance from this page). Everything on the page must recompute for the filters and the global period.

1. **Daily briefing.** One AI card using the existing blue/yellow AI gradient. It switches content by time of day, based on the prototype clock, which is 10:42 for now. Add a small toggle (Morning / Midday / Evening) so all three can be previewed.
   - **Morning:** What changed (yesterday), Needs you (today), Pending. This is the current Morning summary, capped at 3 lines per column.
   - **Midday:** today vs expected pace, SPOCs not started, visits done vs planned.
   - **Evening:** how today closed, what rolls over to tomorrow, missing EOD reports. Reuse logic from `mod-evening.js`; the standalone Evening review page and its sidebar item are then removed, with the route kept as a redirect to `#/command`.
   - Each line is one sentence with one link. Maximum about 9 lines.

2. **Needs attention.** A compact card with at most 5 rows, in two clearly labelled lanes:
   - **"Needs your action":** approvals (leave, KYC, returns, reassignments, beat changes), SPOC requests, escalations, overdue decisions, critical issues (e.g. complaint unresolved over 48h).
   - **"Suggested"** (AI badge): evidence-backed recommendations, e.g. "38 missed priority visits fit into tomorrow's plans".
   - Each row: icon · one line · count · age · one primary button (Approve / Review / Apply). Group similar items ("12 leave requests"). "View all" goes to the worklist. Use existing data: D.approvals, D.alerts, D.tasks, complaints, AI recs in mod-actions.

3. **Business performance.** Keep the six KPI cards exactly as built (Retail GMV, Partnr GMV, Total orders, Buying customers, New customers, Reactivated customers).
   - Add one line below them: "Behind pace: <store/city> −18% · <store> −11%" (the top 2–3 geographies behind target in the current scope). Clicking a name applies that filter.
   - Delete the Territory performance table.

4. **Team & field pulse.** One wide card, two halves, one visual each, no KPI walls.
   - **Team:** "X of Y SPOCs on pace", a stacked Red/Yellow/Green/New bar, a 7-day pace sparkline, and 2 movers (biggest slip, best improvement).
   - **Field today:** a ring of planned / done / missed visits, the store furthest behind, and "N plans unpublished".
   - **One AI pattern line:** e.g. "9 SPOCs: high visits, low orders, mostly Gurgaon → Review". It must be computed from data (visits vs orders), not a fixed sentence.
   - Links to Team & SPOC Performance and Beat Plans, carrying the current filters.

5. **Customer & product signals.** One wide card with 3 signal tiles:
   - **At risk:** high-value customers who stopped ordering.
   - **Reorders:** due today, and how many are not in any plan.
   - **Partnr brand:** worst category/geography share vs target.
   - Below the tiles, one AI line with a bulk action that really changes state (e.g. "Add 61 unplanned reorders to beat plans → Apply" uses the existing beat add logic and prevents duplicates).
   - Links to Customers & Opportunities and Products.

**Remove from the Command Centre:** Extended KPIs, Workforce snapshot, Territory performance table, the Team/Beat/Opportunities KPI cards, the standalone "Why GMV moved" / AI insights section, live field board, and any Action Centre panel. Do not delete the underlying functions if other pages use them. Check with grep.

## Needs Attention worklist (replaces Action Centre)
- **Navigation:** rename the route's page to "Needs attention". Keep the route id `actions` so existing links work. Sidebar: replace "Action Centre" with "Needs attention" (with an open-count badge), placed directly under Command Centre.
- **Tabs:** SPOCs · Customers · Approvals & requests.
  - **SPOCs:** not checked in, behind pace, missed priority visits, unpublished beat plans, no-call / idle flags.
  - **Customers:** unresolved complaints, cancellations not won back, high-value customers going inactive, closed-shop reports.
  - **Approvals & requests:** leave, KYC, returns, reassignment/transfer requests, beat change requests.
- **Lanes:** inside every tab, a segmented filter for All · Needs your action · Suggested, plus a status filter (Open / In progress / Done).
- **Rows:** one line each, with bulk select, a primary action, and an outcome column (open → acted → resolved / no effect).
- **Fold in, don't keep as tabs:** AI recommendations become Suggested items; act-now queues, tasks and the follow-up log become filters and outcome tracking.
- **Moved out:** nudge history, templates, compose and nudge rules go under Settings (existing `#/admin` tabs) and the Broadcast modal. Keep their functions working and reachable.
- **Old links:** update all links that point to removed tabs (`#/actions?tab=…`) across modules so nothing 404s; old tab params should map to the nearest new tab.

## Rules
- No hard-coded numbers. Every count must equal the list it opens, and must respond to filters and period.
- Unconfirmed thresholds (e.g. "behind pace" geography cut-off, high-value customer definition, complaint age) are added as `cfgItem` settings marked illustrative.
- AI lines: labelled AI, evidence-based, "potential" when unverified.
- One action per row; no success toast without a real state change.
- Mobile: blocks 1–2 must work well at 375px; cards stack.

## Verify before finishing
1. `node tools/smoke.js` → "No errors". Update its DEFAULT route list for the new and removed routes and tabs.
2. Check at 1440px and 375px in the browser (`node tools/serve.js 5178`, http://localhost:5178/#/command and #/actions): no console errors, no horizontal overflow, blocks in the order above.
3. Check that Needs attention counts on the Command Centre equal the worklist counts for the same filters.
4. Report: what was added and removed (by section), the new settings, any links remapped, and anything limited by sample data.
5. Merge onto the latest live artifact version and publish; give the version number.
