# Needs attention + Team & SPOC Performance: v6 page design

Working design assumptions, not client-confirmed (see CLAUDE.md).

References (11 Nov), image paths in `/private/tmp/claude-501/-Users-unthinkable-mac-Downloads-Partnr/a20f621d-a67c-4a1e-9a86-b81da4afa105/images/`:

| Image | Shows |
|---|---|
| 34.png | Warehouse dashboard |
| 35.png | Inventory table |
| 36.png | Untitled UI team members |
| 37.png | Ledgers snapshot + side panel |
| 38.png | Our period dropdown |
| 39.png | Zendenta detail drawer |

Earlier references:
- `Partnr Management Dashboard/references/*.jpeg`
- L'AZURDE: images/16.webp

## What the references do

1. **Page header.** Large title (24px/600) with a one-line muted subtitle on the left. The right side holds controls only:
   - search with a ⌘K hint
   - one outlined primary button
   - one quiet secondary button
   - a filter icon button
   (Inventory, Untitled.)
2. **Snapshot strip** (Ledgers "Yesterday Snapshot"): one white card with 3–4 metrics separated by vertical hairlines. Each metric has a small label, a big number and an icon chip. This replaces separate stat boxes.
3. **Tabs.** Underline tabs (Ledgers: Dashboard / The Cashup / …) or a segmented control (Untitled: 12 months / 30 days / 7 days) for views. Never several stacked pill rows.
4. **Tables** (Inventory, Untitled, Warehouse "Incoming stocks"):
   - **Header:** a tinted header row (light grey or brand tint, rounded ends) with 12px medium labels. Sortable headers show ⇅ in the brand colour.
   - **Rows:**
     - Row height 64–72px with hairline dividers.
     - Checkbox column; avatar or icon + name in bold + a muted second line.
     - Status shown as soft pills with a dot (Untitled "• Admin", "• Data export").
     - Numbers in brand colour where they are the point (Inventory Qty), with signed deltas in brackets.
     - Row actions as icon buttons (pencil, open) or a kebab ⋮. A chevron › opens the row.
   - **Selection:** "3 selected" replaces the first header cell when rows are checked, and bulk actions appear in the header.
   - **Footer:** "Items per page: 10 ⌄" on the left; "‹ Page 1 of 10 ›" or Previous · 1 2 3 … 10 · Next on the right.
5. **Detail opens in a right-side drawer** (Ledgers profile, Zendenta bill):
   - Header with the ID/title, small actions and a close button.
   - Content in stacked white section cards with icon + label/value rows.
   - The primary decision sits at the bottom of the drawer.
6. **Charts in cards:** KPI cards carry a mini chart on the right (Warehouse: mini bars, sparkline with a dashed comparison and a "now" marker). Stacked bars use 2–3 hues; a gauge comes with a list of label · % · count ↗ rows.
7. **Lists** ("Top moving products"): name + coloured status text + an outlined small action button (View / Create PO).
8. **Colour:**
   - One brand accent (for us, navy `#163a7f` plus tint `#eef3fd`) used for links, sortable headers and selected tabs.
   - Status colours only in pills and dots.
   - Everything else neutral; white cards with 8px corners and `#e8ebf1` hairlines.

## Partnr tokens to use
- Font: Inter.
- Cards: white, 8px corners, `#e8ebf1` border, no shadow.
- Navy `#163a7f`, tint `#eef3fd`, ink `#14224a`, muted `#6d7794`.
- Status:
  - green `#17895c` / `#e8f6ee`
  - red `#c8423b` / `#fdecea`
  - amber `#b45309` / `#fff3e6`
- Band colours (Green/Yellow/Red/New) only for SPOC bands.
- Graph tokens: the `--viz-*` variables in `css/refresh.css`.

## A. Needs attention (`#/actions`, `js/mod-actions.js`)
- **Header:**
  - Left: title "Needs attention" and subtitle "Decisions and cases across your SPOCs, customers and orders".
  - Right: search (⌘K), "Bulk actions" (quiet, enabled when rows are selected), and a filter icon button that opens the Owner / Priority / Status / Category filters as a popover or panel.
- **Snapshot strip** (one card, 4 metrics with vertical dividers, each with an icon chip, clickable):
  - Needs my action 138
  - Critical 3 (red)
  - Overdue 40
  - Being handled 605
- **Underline tabs** (with counts): Needs my action · Being handled · Suggestions · Resolved. They replace the "Show everything" link and the status/owner selects. A segmented control on the right switches between "By priority" and "By category".
- **Main table** (Inventory/Untitled style):
  - Columns: checkbox · Case (icon chip by issue type, bold title, muted why-line) · Category (soft pill with dot) · Priority (dot + word; red text only for Critical/overdue) · Owner (avatar + name, or "You") · Due (red when overdue) · Status (soft pill) · Action (one outlined small button, e.g. Approve / Escalate / Call) · kebab menu (Reject…, Ask for info…, Assign…, Open).
  - Grouping by issue type stays as a slim group header row ("Unresolved complaint · 3 · ● Critical") with "Act on all N" as an outlined button on the right. Keep it collapsible.
  - "N selected" replaces the header when rows are checked, with bulk buttons inline.
  - Footer: "Items per page" select + "‹ Page 1 of N ›".
- **Row click** opens a right drawer (Zendenta/Ledgers):
  - Header: case ID, title, priority pill, close.
  - Sections as white cards: Evidence (icon + label/value rows) · What happens next · History (timeline).
  - Sticky bottom bar with the decision buttons: Approve (primary) / Reject / Ask for info, or the case's action.
- **Category view:** a grid of category cards in the Warehouse KPI style (title + big "need you" number + mini bar of priority mix + View ↗). Clicking one filters the table below.
- **Mobile (<820px):** the table becomes cards, the snapshot strip goes 2×2, and the tabs scroll.

## B. Team & SPOC Performance (`#/team`, `js/mod-team.js`) and the SPOC profile (`#/se/:id`)
- **Header:**
  - Left: title "Team & SPOC Performance" and subtitle "How your N SPOCs are doing".
  - Right: search, "Ask Partnr AI" (keep it if present, as the outlined primary), and a filter icon.
  - The period comes from the global filter; if this page has its own period, use the same segmented control style as the Command Centre (`.pseg`).
- **KPI cards** (Warehouse style): 3–4 cards, each with label + icon, big number, delta "▲ 3.6% vs last week" and a mini chart on the right (mini bars for daily GMV with today highlighted, a sparkline for conversion). Cards: Sales achievement · Partnr sales · Customer acquisition · Visit completion.
- **Team snapshot:** a stacked band bar plus a gauge-with-list in the Warehouse "Stock health" style:
  - The gauge shows the band mix: Green / Yellow / Red / New.
  - The list rows read "Green 70 · 40% ↗", "Yellow 75 · 43% ↗" and so on, and each row filters the table.
- **Underline tabs:** Territory summary · All SPOCs (175) · Performance insights · Attendance & availability · Coaching.
- **All SPOCs table** (Inventory/Untitled style):
  - Header: grey header row and "N selected".
  - Columns: checkbox · SPOC (avatar + name + store) · Band pill · GMV vs target (number + slim bar) · Pace (brand-coloured %) · Visits done/planned · Orders · Last active · kebab.
  - Footer: page controls.
- **Territory summary:** the same table language for cities/stores, with the right-side insight panel restyled as a drawer-like card (sections as white cards with label/value rows).
- **SPOC profile (`#/se/:id`):**
  - Header card: avatar, name, band pill, status pills, contact actions as outlined buttons, and one primary "Review beat plan".
  - Underline tabs.
  - Overview: Warehouse-style KPI cards with mini charts, a "recommended action" banner, and tables in the same table language.
- Keep all existing data, actions, drawers and counts working; this is a visual/layout redesign. Reuse the shared table (`P.table`), which will get the new table styling from `css/tables.css`.

## File ownership (two agents run in parallel)
- **Needs attention agent:**
  - `js/mod-actions.js`, `css/na.css`.
  - Shared table: `css/tables.css` (global restyle of `.tbl-wrap` / `table.t` / table footer for ALL pages) and the pagination/footer markup in `js/core.js` `P.table` only (keep the API backward compatible).
- **Team agent:**
  - `js/mod-team.js`, `css/team.css`.
  - Does NOT edit `core.js`, `refresh.css`, `tables.css`, `mod-actions.js` or `mod-command.js`.
- Neither agent edits `artifact.html`/`index.html`; the link tags already exist. Neither publishes.
