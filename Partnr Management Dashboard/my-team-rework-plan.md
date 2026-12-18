# My Team: rework plan (18 Nov 2026, for approval before any build)

Part A defines the page's job and judges every element against it. Part B is the global layout system that every page will follow. Nothing is built until both are agreed.

---

## Part A: what My Team is for

### Who and when
- **Cluster Manager**, in the office, with up to 50 SEs.
- Opens the page **after stand-up** (09:00), **during check-ins** (09:30–10:30) and **mid-afternoon**.
- Accountable for four numbers: **retail GMV, Partnr GMV, new customers, unique ordering customers**. Visits and orders per day are hygiene.
- **The only levers:** call an SE, send a nudge, set a focus day. No reassigning, no leave approval, no transfers.

### The one question
> **"Is my team on pace this month, and which SEs need me today?"**

Every block must answer that question or one that follows from it:
1. Are we on pace on my four numbers? *(summary)*
2. Who needs me right now, and what do I do? *(exceptions, with the lever on each)*
3. Where is the gap concentrated: which cohort, which dark store? *(breakdown)*
4. How is one specific SE doing? *(the full list, which leads to the profile)*

A block that answers none of these goes.

### What's on the page today (4 tabs, about 14 blocks)

The KPI row, Team composition and Recommended actions repeat on all four tabs. Below them:

| Tab | Blocks |
|---|---|
| All SEs | SE table (8 columns) |
| Territory summary | AI strip, Territory performance table (9 columns) |
| Performance insights | SEs on pace over time, Sales vs target (cumulative), Team GMV (Total / Partnr), Team effectiveness, Leaderboard with its AI cards |
| Attendance | Needs a nudge today, Live team availability (status bar, 48 SE cards, map) |

The problem in one line: **"who needs help" appears in seven places** with different counts, and **the four numbers the CM is accountable for never appear as the headline.**

### Element-by-element verdict

| Element | Verdict | Why |
|---|---|---|
| KPI: Total SEs 48 | **Cut** (moves into the subtitle) | Headcount doesn't change day to day, so it drives no decision. It becomes the subtitle line: "45 working today · 3 on leave". |
| KPI: Checked in today 42 | **Merge** into *Needs you today* | It only matters as an exception ("3 not checked in after 10:30"). |
| KPI: Behind expected pace 20 | **Merge** into *Needs you today* | It's a count of people needing attention, and it disagrees with Performance insights (audit). |
| KPI: Needs attention 16 | **Merge** into *Needs you today* | A second "problem SE" count that overlaps the one above. |
| **New KPI row: the four accountable numbers** | **Add** | Retail GMV, Partnr GMV, new customers and unique ordering customers. Each shows the value, % of expected pace by today (red if behind) and the month target. This is what the CM is judged on. |
| Team composition (cohort table + stacked bar) | **Merge** into *Where the gap is* | Useful only as "which cohort is behind". Its stacked % bar repeats the SEs column, so it goes. The table design is kept: it's the house style now. |
| Recommended actions (3 AI cards) | **Merge** into *Needs you today* | Good intent, but "6 SEs not active > 3 days" uses the wrong rule (audit). "Propose reactivation drive" belongs in Incentives, not here. |
| Needs a nudge today (Attendance) | **Merge** into *Needs you today* | A third copy of the same exceptions. |
| Team effectiveness (four checks) | **Merge** into *Needs you today* | The checks (finishing visits, converting visits, keeping customers buying, winning back) are the **reason** an SE is behind. They become the reasons on each exception group, not a separate block. |
| Leaderboard + "What the leaderboard says" | **Cut** (folded into *All SEs*) | A ranking is the SE table sorted by achievement. The one useful line ("Learn from Harpreet, #1") becomes a row note. |
| SEs on expected pace over time | **Cut** | An intraday % of SEs on pace, a metric about a metric. No decision follows from its shape. |
| Sales vs target (cumulative) + Team GMV (Total / Partnr) | **Merge** into one *Pace* chart | Both draw GMV against expected. One chart, with the metric picked from the KPI row (retail GMV, Partnr GMV, new, unique ordering). |
| Territory performance (dark-store table, 9 columns) | **Merge** into *Where the gap is* | The same breakdown as cohorts, by dark store. One table with a By cohort / By dark store switch, on the four numbers. "SEs checked in" and the Actions column go. |
| Territory AI strip ("Okhla is furthest behind…") | **Keep** as the one line inside *Where the gap is* | The audit rated this the best AI pattern: a reason plus one action. |
| All SEs table | **Keep, rebuilt** | It's the drill-down to individuals. Columns become: SE · retail GMV vs pace · Partnr GMV · new customers · unique ordering · **one** status reason · Call / Nudge. "Field activity" (hygiene) and the duplicate Priority / Needs attention columns go. Sorted worst-first. |
| Live team availability: status bar + 48 cards | **Merge** into *All SEs* as a **"Today" view** | Attendance is a view of the same 48 people: check-in time, status, last location update. Not 48 cards. The audit flagged the cards. |
| Live team availability: map | **Your call** | The CM works from the office and can't dispatch anyone, so I'd cut it. If the client asked to see where SEs are, it stays behind a "Map" toggle in the Today view. |
| Tabs (4) | **Cut** | With the duplicates gone, everything fits on one page in reading order. Tabs were hiding the same block repeated four times. |
| Period switcher | **Keep, fixed** | It must drive **every** block. Today it doesn't (audit H). |

### The proposed page (one page, no tabs)

```
My Team                                   [Today | Week | MTD]
45 working today · 3 on leave · NC1 + NC2

┌ Retail GMV ─┬ Partnr GMV ─┬ New customers ┬ Unique ordering ┐  ← the four accountable numbers
│ ₹7.18 L     │ ₹1.52 L     │ 38            │ 252             │     value · % of expected pace · target
│ 103% pace   │ 81% pace ▼  │ 92% pace      │ 76% pace ▼      │     (click = picks the Pace chart's metric)
└─────────────┴─────────────┴───────────────┴─────────────────┘

┌ Needs you today (8 cols) ───────────────┐┌ Pace (4 cols) ───────┐
│ Not checked in after 10:30 · 3 SEs  [Call]││ Partnr GMV vs expected │
│ Checked in, nothing logged · 5  [Nudge all]││ (cumulative line,     │
│ Partnr share fell 4+ pts · 31   [Nudge]  ││  dashed expected,     │
│ Behind: visits not converting · 11 [Call]││  "today" marker)      │
│ Follow-ups due, SE absent · 14  [See]    ││                       │
└──────────────────────────────────────────┘└───────────────────────┘
   each group: reason · count · face pile · one lever

┌ Where the gap is ────────────── [By cohort | By dark store] ┐
│ ✦ Okhla is furthest behind: its 3 SEs haven't logged… [Nudge] │
│ Cohort/store · SEs · Retail GMV · Partnr GMV · New · Unique   │  ← the Cohort table style
└──────────────────────────────────────────────────────────────┘

┌ All SEs (48) ─────── [Performance | Today]  search · filters ┐
│ worst vs pace first; one status reason per row; Call / Nudge  │
└──────────────────────────────────────────────────────────────┘
```

**From about 14 blocks to 5.** Everything that answers the one question sits on the first screen at 1440×900: the summary, the exceptions and the pace chart.

### Data fixes needed with this
These are from audit 2. They come with the rebuild because these blocks show the numbers.
- One denominator: scheduled SEs (45).
- Use the correct inactivity rule.
- The period switcher drives every block.
- Each SE has one target, shared by My Team and the profile.
- Use the label **"Unique ordering customers"** everywhere. Today the same metric is called "Transacting", "Buying" and "Ordering".
- **Already written by the other session,** as a patch against live `mod-team.js` (to apply during the build): `/private/tmp/claude-501/-Users-unthinkable-mac-Downloads-Partnr/97678d7c-c7a0-4800-9f3a-a66604020f24/scratchpad/team-number-fixes.patch`. It covers:
  - inactivity measured from real last activity;
  - profile GMV no longer ₹0;
  - dates taken from `D.now`;
  - the All SEs Partnr target for the full period;
  - Territory "checked in" divided by SEs scheduled today;
  - the behind count using the KPI rule;
  - Late meaning after 10:30, and the health score using month to date.
- **In `mod-seplus.js` (SE profile, mine):**
  - Partnr share reads 20 / 30 / 27 / 30% on one profile;
  - the brand mix sums to about ₹3.7 L against ₹59.8k MTD;
  - the field discipline and last-call dates are wrong.

---

## Part B: global layout system (goes into design-system.md, applies to every page)

These rules replace per-element padding patches. Every value comes from the scale. Anything not on the scale is a bug.

### B1. Spacing scale
**4 · 8 · 12 · 16 · 24 · 32 · 48** (px). Nothing else.

| Use | Value |
|---|---|
| Inside a control (icon to label) | 8 |
| Between related items in a card (label → value, row → row meta) | 4–8 |
| Between elements inside a card (header → body, body → footer) | 16 |
| **Card padding** | **20** desktop · **16** phone. All four sides equal. |
| **Gutter** between cards, horizontal and vertical | **16** everywhere: KPI rows, two-up rows, stacks |
| Title row → first block | 24 |
| Between page sections (summary, exceptions, breakdown, list) | 32 |
| Canvas side padding | 32 desktop · 16 phone |

*20 is the one value off the 4-step pattern, kept because it's the existing card padding.*

### B2. Type hierarchy (5 sizes per page, max)

| Role | Size / weight |
|---|---|
| Page title (h1, one per page) | 28 / 600 |
| Card title | 16 / 600 |
| KPI value | 28 / 600 Geist, tabular |
| Body, table cells | 14 / 400 |
| Labels, meta, table headers | 12 |

- A card title has **no sub-text** under it (existing rule).
- The period, scope or one finding goes **in the title row**, never as a caption at the foot of a card.

### B3. Placement
- **Title row:** title on the left. Period and scope controls on the right. Nothing else.
- **Card header:** title on the left. Its own controls (switch, legend, "View all") on the right, on the same centre line. Controls never go below the title.
- **Filters** sit directly above the content they filter, inside that card. Page-level filters apply to every block, or they don't exist.
- **The lever sits where the problem is shown.** A Call or Nudge button goes on the row or group that needs it, never in a separate action panel.
- Every overview list is **capped at 5 rows**, with "View all (N)" in the card header.

### B4. Grid
- 12 columns. Allowed row splits: **12 · 8+4 · 6+6 · 4+4+4 · 3+3+3+3**.
- The column count follows the item count: 4 KPIs get 4 columns, never 3+1.
- **Cards in one row share a bottom edge.** The content is balanced, or the row aligns to the top. A card is never stretched over empty space (no gap of more than 40px inside a card).
- A narrow table (5 columns or fewer) or a short list (5 rows or fewer) takes 6–8 columns, not the full width.

### B5. Hierarchy and reading order (every page)
1. **Summary:** the numbers the page is judged on, with pace.
2. **Exceptions:** who or what needs action now, with the lever.
3. **Breakdown:** where the gap is.
4. **Full list:** the drill-down.

Blocks 1 and 2 are visible without scrolling at 1440×900.

### B6. Colour and emphasis
- **Red means behind target or pace, or failing.** Everything else is ink or grey. No orange, no green, no decorative colour on numbers.
- **One AI block per page at most.** It's the purple AI card style, it carries a reason plus one action, and it never restates a KPI.
- One primary (filled) button per page.

### B7. The relevance rule (before any element is built)
Every block names, in a code comment, **the question it answers** and **the action it leads to**. If either is missing, the block isn't built. The same metric gets the same name on every page.

---

## Built (18 Nov, V510) as "My Team (new)" at `#/team2`, beside the untouched My Team
The files are `js/mod-team2.js` and `css/team2.css`. Changes from the sketch above, and why:
- **Total GMV instead of retail GMV.** The client Q&A says targets are set on total GMV. The card shows retail (orders of ₹50k or less) and KAM underneath.
- **"Unique customers" has no target.** It's compared with the same point last period.
- **No pace chart.** The sample data has no daily series that reconciles with the KPI totals, and a chart that disagrees with the numbers is the exact problem we're fixing. Instead, each KPI has a bar against the month target with an expected-by-now marker (MTD). The right-hand slot holds **Today's attendance**.
- **Map cut** (recommended; not yet confirmed).
- **Exceptions use month-to-date pace,** labelled as such; check-in exceptions use today.
- **The layout rules (Part B) are applied inside this page only** until they're approved for all pages.

## Decisions I need from you
1. **Approve the five-block My Team** (or mark any verdict you disagree with).
2. **Map:** cut, or keep behind a "Map" toggle in the Today view?
3. **Approve the layout system (Part B)** for design-system.md. It will then be applied page by page, starting with My Team.

**Next, once My Team is approved:** the same audit for the SE profile, then Beat, Visits & Calls, Customers and the Command Centre.
