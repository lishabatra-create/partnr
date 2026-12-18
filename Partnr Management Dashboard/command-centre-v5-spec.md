# Command Centre v5 — one card system, numbers and graphs first

Working design assumptions, not client-confirmed (see CLAUDE.md).

## What the references do (and we don't)

References: `references/` folder (Rexora CRM/Sales, Raxon crypto, Investment portfolio, Ultraleads, Luminous, AgentOps), the L'AZURDE Gold admin dashboard, and the graph refs shared on 11 Nov.

1. **Every card has the same anatomy:** title (2–3 plain words) → one hero number + a tinted delta chip → one visual → at most 3–5 list rows. There are no paragraphs.
2. **Numbers carry the message.** Hero numbers are 28–40px, labels 12–13px muted, and a delta chip ("▲ 3.1%") sits next to every number with "vs last week".
3. **One visual per card**, matched to the job: bars with the current period highlighted (Rexora), a gauge/arc for a % of a whole (AgentOps, Ultraleads), a segmented bar for a mix (Spending), a line with a dashed comparison (Investment), a table of areas for "needs attention" (L'AZURDE).
4. **Headers are short and literal:** "Total Sales", "Active Customers", "Needs attention", "Top Products". The right side of a header holds exactly one thing: a period segmented control, VIEW ALL ↗, or an ↗ icon button.
5. **Mini-stat rows** ("Easy 3,922 · Medium 2,118 · Difficult 378") replace sentences.
6. **Lists** are icon/avatar + name + one muted line + a right-aligned value or pill.
7. **Colour is sparse:** one brand accent and neutrals; status colours only on pills and dots; a hatched grey for the "rest".
8. **L'AZURDE:** the first KPI card is highlighted (warm tint plus border). Needs attention is a clean table (Area · Open · Priority · Latest issue · Updated · OPEN →). Every chart card puts its legend numbers top right (BUY 61,535 · SELL 32,922 · TOTAL).

## Rules for every Command Centre card

- `.cc5` card: white, 20px radius, hairline border, 20px padding, no shadow.
- Header: `h3` 15px/600 ink, plus an optional 12px muted subtitle (≤ 6 words). The right slot holds one control.
- Hero number: 32px/600, tabular, ink. Delta chip: 11.5px/600, tinted pill (green `#e8f6ee`/`#17895c`, red `#fdecec`/`#c8423b`) with ▲/▼, then muted "vs last week".
- Mini-stat: 11px uppercase muted label above a 20px/600 number, with an optional chip.
- List row: 44px tall, 32px avatar/icon tile, name 13px/600, sub-line 12px muted, right value 13px/600 or a status pill.
- No sentence longer than about 8 words on the card. Longer explanations go into hover tooltips.
- Graph colours: the `--viz-*` tokens only. Navy = the measure. Dashed navy or hatched = comparison. Ink tick = target. Status colours are limited to SPOC bands (Green/Yellow/Red) and priority dots.
- The AI insight shows as one highlighted chip at the top of the card it belongs to: sparkle icon + ≤ 10 words + bold numbers, on the blue-to-yellow AI gradient. It is never a separate grey strip.
- No "Illustrative" tags anywhere in the UI.

## Page layout (1440, 12-column grid, gap 16)

0. **Greeting** ("Good Morning, Amit Joshi" / "Here's what you need to know") with filters, unchanged.
1. **Today at a glance** (the replacement for the Morning briefing, one slim row, about 110px): 4 stat tiles, each icon chip + big number + 3-word label + chip.
   - Decisions waiting: 138 (40 overdue)
   - SPOCs checked in: 157/165 (8 not in)
   - Plans published: 132/165
   - Visits done vs expected: 72% (behind)
   Each tile links through. The stand-up line "For your stand-up meeting today" stays as the row subtitle. This replaces the 4 text tiles.
2. **Needs your attention** (8 cols) + **Today's plan** (4 cols).
   - Needs your attention: an L'AZURDE-style table of the top 5 issue types: Area · Need you (big number) · Priority dot · Why (one line, ≤ 6 words, number bolded) · OPEN →. The header subtitle reads "138 need you · 3 critical". The soft red wash runs **left to right** (`linear-gradient(90deg, #fff3f1 0%, #fff 45%)`), not top to bottom. VIEW ALL ↗.
   - Today's plan: a gauge of stand-up acknowledgements (137 of 157), the 3 team priorities as compact numbered rows (product thumbnail kept), and the "Next: 12:00 Midday check-in" line. VIEW ALL opens the agenda drawer/edit.
3. **Sales performance** section header with a segmented control on the right: **Today · This week · This month**, bound to the period filter. Then 4 KPI cards:
   - Retail GMV, the highlighted first card (L'AZURDE style)
   - Partnr GMV
   - Orders
   - Buying customers (new and reactivated as two mini-stats inside)
   Each card: icon chip, hero number, delta chip vs the comparison period, and the pace bar with the ink tick (hover tooltip kept). The AI chip ("Partnr GMV 87% of pace, behind Retail 98%") sits in the section header row as a highlighted chip. There is no since-last-week strip and no separate insight line.
4. **Sales trend** (8 cols): GMV by day this month as bars, today highlighted navy, other days light navy, last month's same day as a hatched bar behind, and a dashed target line. Legend numbers top right (THIS MONTH ₹2.62 Cr · LAST MONTH ₹2.58 Cr · TARGET ₹8.03 Cr).
   **Field today** (4 cols): a gauge of visits done vs expected (72%) with "260 of 361" underneath; mini-stats for Calls 530, Field orders 50, High-priority 259/360; the Visits/Calls/Orders tab is removed. This replaces Sales execution pulse, which repeated the same data in a chart and in bars.
5. Three equal cards:
   - **Your SPOCs**: a segmented band bar Green/Yellow/Red/New with mini-stats (number + "▲2 vs last week" chip), plus 3 "Slipped this week" rows (avatar, name, Green→Yellow pill).
   - **Customers to win**: hero "1,940 due to reorder" + chip; mini-stats Declining **89** (red chip), No visit planned 1,169, Unassigned 124; plus 3 high-value rows.
   - **Lagging areas**: city/store ranking bars vs target pace (navy, ink 100% tick, red % value only when below the cut-off), worst 5.
6. Two cards:
   - **Campaigns**: each live campaign as a row (name, navy progress bar + time-elapsed tick, % and days left); a red "At risk" pill only when it applies.
   - **Incentives**: hero "15 SPOCs close to a payout" + 3 rows (avatar, name, "₹420 to next slab"); mini-stats Open disputes 5 · Next payout 14 Nov.
7. Two cards:
   - **Category sales**: category change bars (navy), value text green/red, "Lubricants ▲ ₹57.6 L" as the hero.
   - **Orders & returns**: a donut (fulfilled navy, cancelled red, returned amber, not delivered hatched) with the cancellation rate as the hero + chip.

**Removed:**
- "Why GMV changed"
- the "Business intelligence" naming
- the Since-last-week strip
- the standalone AI strips
- the Visits/Calls/Field-orders tabs
- the 4-column text briefing
- "Your day" as a long list (it becomes the "Next:" line plus the drawer)

**Mobile (< 900px):** everything stacks; tables become cards; tiles are 2-up.
