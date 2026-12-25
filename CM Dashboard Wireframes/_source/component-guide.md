# Partnr dashboard: component guide for the wireframe

This file is for Claude Code on the design side. It lists every block and part that exists in the built Partnr dashboard, each with a fixed ID. Designers are restructuring the dashboard in a new wireframe, and developers will rebuild it from that wireframe. The IDs are how both sides know which block is which.

**How to read it.** The file is long and may not fit in one read. Always read sections 1 and 2 in full. In section 5, read only the pages you are working on: search for the page's ID without a closing slash, such as `cm/overview`. That returns the page's line (its filters and data type), then its blocks, one per line. Many pages also have an `opens:` line right under the page's line. Section 6 lists the names that need a question.

Snapshot: branch `release-0.0.1`, 25 December 2026. The file stands alone. The `code:` names belong to the developers' repository, so don't look for them in this project.

The product is one app with two dashboards. **CM** (Cluster Manager) sees one cluster. **VP** (VP of Sales) sees all of India. They share the same parts but have separate pages.

## 1. Rules for Claude

1. **The designer decides the design.** This file says what exists today. It does not limit what the new wireframe may contain.
2. **Use the IDs in section 5.** An ID names a block, not its position. When a block moves to another page, it keeps its old ID.
3. **Tag every block in the wireframe** with its ID (section 2). This is the most important rule: developers match the wireframe to the code with these tags.
4. **Ask when a name is unclear.** Many titles repeat: "Needs your attention" is on 17 screens. If the designer names a block without its page, check section 6 and ask which one they mean.
5. **Reuse the parts in section 4** before drawing a new one. If the designer wants something new, draw it and log it as `NEW`.
6. **Don't invent figures.** If a block needs a number that no block in section 5 shows today, draw it, log it, and add `needs-data`. Sample values are fine in a wireframe.
7. **Mention the cost of a move, then do it.** If a block is under `data: shared` and leaves its tab, tell the designer once that developers must split its data first. Log it with `shared-data`.
8. **Never drop a block silently.** If a block from a page you redesign has no place in the new version, ask, or log it as `REMOVE`.
9. **Don't rename a title silently.** Log it as `RENAME`.

## 2. What to hand back

Hand back two things: the tagged wireframe and a change list.

### Tags

- **HTML wireframe:** put `data-block` on the outermost element of each block, and `data-page` on the page's main element.
- **Figma or another tool:** use the ID as the layer or frame name.
- **New block:** `new/<dashboard>/<page>/<short-name>`, such as `new/vp/orders/order-sources`.
- **Two blocks merged into one:** list both IDs, separated by a space.

```html
<main data-page="cm/campaigns">
  <section data-block="cm/campaigns/kpi-row">...</section>
  <section data-block="cm/overview/live-campaigns">...</section>
  <section data-block="new/cm/campaigns/budget-used">...</section>
</main>
```

### Change list

Keep a file called `WIREFRAME-CHANGES.md` next to the wireframe and update it with every change. One line per change, with these fields in this order:

```text
ACTION | block ID | to page or tab | position | width | notes
```

| Action   | Use it for                                                           |
| -------- | -------------------------------------------------------------------- |
| `MOVE`   | The block goes to another page or tab, or to a new place on its page |
| `RESIZE` | The width changes                                                    |
| `CHANGE` | The content or the parts inside it change                            |
| `RENAME` | The title changes. Put the old and new title in the notes            |
| `MERGE`  | Two or more blocks become one                                        |
| `SPLIT`  | One block becomes several                                            |
| `REMOVE` | The block goes away                                                  |
| `NEW`    | A block that doesn't exist today                                     |
| `PAGE`   | A page or tab is added, removed, renamed or moved in the sidebar     |

Example:

```text
MOVE   | cm/overview/live-campaigns | cm/campaigns | after cm/campaigns/kpi-row | full | "View All" removed, it pointed here
CHANGE | cm/overview/team-health    | -            | -                          | 1/2  | table becomes bar-list
MERGE  | vp/command-centre/top-opportunities vp/command-centre/key-risks | - | - | full | one list, risks first
MOVE   | cm/targets/progress/fair-workdays | cm/my-team/insights | last | full | shared-data
NEW    | new/vp/orders/order-sources | vp/orders/overview | after vp/orders/overview/insights | 1/2 | donut, needs-data
PAGE   | cm/live-tracking           | cm/beat-plans | new tab "Live map"        | -    | page removed from sidebar
```

Developers treat any block that isn't in the list as unchanged.

### Check before finishing a page

- Every block has a tag, and every tag is in section 5 or starts with `new/`.
- Every old block of that page is still there, or is in the change list.
- The new page has the filters its blocks need: place filters, and the period switch if a block's figures follow the period.
- "View All" links still lead somewhere useful.
- Pop-ups and side panels move with the block that opens them. They are listed as `opens:` in section 5.
- The page still looks right without the blocks marked "hidden when empty".
- Full tables have the full width, or at least 2/3.

## 3. Layout and style

### Page frame, at 1440 px wide

- Sidebar 256 px (64 px collapsed). Top bar 56 px high. Content area 1140 px.
- Gap between blocks in a row: 16 px. Gap between rows: 24 px.
- Block widths used in section 5: `full` 1140, `3/4` 824, `2/3` ~755, `3/5` ~674, `1/2` 562, `2/5` ~450, `1/3` ~370, `1/4` 300.
- Uneven pairs stack below about 1100 px, halves below 900 px. At 820 px and below, the sidebar hides behind a menu button.
- Light theme only.

### Style values

Use these when the wireframe should look like the product. For a grey wireframe, keep only the sizes.

```css
:root {
  /* surfaces */
  --page: #ffffff; /* with a very faint blue glow */
  --card: #ffffff;
  --card-border: #e8ebf1;
  --tile-border: #e3e7ef;
  --table-head: #f7f8fb;
  /* text */
  --heading: #14224a;
  --body: #333d55;
  --caption: #5b6478;
  --muted: #6b7385;
  --hint: #8a93a8;
  /* brand */
  --primary: #163a7f;
  --icon-chip: #eef2fa;
  --selected: #edf2fc;
  --selected-text: #1d4590;
  /* status: text, background, border, dot */
  --good: #0b7a47;
  --good-bg: #f6fdf9;
  --good-border: #bfe5cf;
  --good-dot: #3fa274;
  --warn: #a35a00;
  --warn-bg: #fffaf2;
  --warn-border: #f5dcb0;
  --warn-dot: #e08a3c;
  --bad: #b42318;
  --bad-bg: #fffbfa;
  --bad-border: #fecdca;
  --bad-dot: #d4483b;
  --info: #1d4590;
  --info-bg: #f4f6fb;
  --info-border: #c9d3ea;
  --info-dot: #3d63b8;
  /* charts */
  --chart-main: #163a7f;
  --chart-mid: #3d63b8;
  --chart-light: #9db7ec;
  --chart-track: #eef1f6;
  --chart-grid: #f3f5f8;
  /* SE cohorts */
  --cohort-blue: #2f6fe4;
  --cohort-green: #2fa36b;
  --cohort-orange: #e8833a;
  --cohort-yellow: #e8bf1c;
}

/* attention-card: a soft red wash from two corners */
.attention-card {
  border: 1px solid #f1e3df;
  background:
    radial-gradient(
      60% 120% at 0% 0%,
      rgb(245 118 98 / 0.1),
      rgb(245 118 98 / 0.035) 50%,
      transparent 80%
    ),
    radial-gradient(
      60% 120% at 100% 100%,
      rgb(245 118 98 / 0.08),
      rgb(245 118 98 / 0.03) 50%,
      transparent 80%
    ),
    #ffffff;
}

/* ai-strip and ai-card: violet from the top left, amber from the bottom right */
.ai {
  background:
    radial-gradient(
      75% 160% at 0% 0%,
      rgb(154 108 242 / 0.42),
      rgb(154 108 242 / 0.18) 50%,
      rgb(154 108 242 / 0.04) 85%
    ),
    radial-gradient(
      75% 160% at 100% 100%,
      rgb(240 169 59 / 0.42),
      rgb(240 169 59 / 0.18) 50%,
      rgb(240 169 59 / 0.04) 85%
    ),
    linear-gradient(#fbf9ff, #fffaf1);
}
```

- **Fonts:** Inter for text, Geist for numbers.
- **Card:** 8 px corners, 1 px border, 20 px padding, no shadow.
- **Card title:** 18 px, weight 500, `--heading`.
- **KPI card:** label 12 px capitals in `--caption`; number 30 px, weight 600; target 15 px in `--hint`; icon in a 34 px `--icon-chip` square.
- **Table:** header 11.5 px capitals, weight 600, on `--table-head`; rows about 72 px high; a cell's second line is 11.5 px.
- **Button:** 32 px high, 13 px, weight 600, 8 px corners. White-grey for normal, near-black for the one main action on a page.
- **Badge:** 24 px high, 12.5 px, weight 500, 6 px corners, optional 6 px dot.

## 4. Parts

These are the building blocks inside the blocks. Section 5 uses these IDs.

### Frame

- `sidebar`: pages in groups with count badges; collapses to icons; Settings and the profile menu at the bottom. code: `Sidebar`
- `top-bar`: on every page. Search, Quick actions menu, data issues pill (VP only), last updated time with refresh, Saved views, Broadcast, Messages, Action Centre alerts (CM only). code: `Header`
- `page-header`: title on the left; place filters, period switch and page buttons on the right. code: `PageHeader`
- `breadcrumb`: on detail pages, in place of the title row. code: `Breadcrumbs`
- `place-filters`: City and Dark store. VP also has Cluster. code: `TerritoryFilters`
- `period-switch`: Today, Yesterday, Last 7 days, Week, MTD unless section 5 says otherwise. code: `PeriodControl`
- `tabs`: underlined tabs with an optional count. code: `CountTabs`

### Key figures

- `kpi-card`: label in capitals, icon chip, big number, target after a slash, one line for pace or change. Some open an AI note on click. code: `KpiCardHead`, `TargetKpiCard`, `KpiNoteCard`, `FigureCard`
- `kpi-row`: 2 to 6 KPI cards. Treat it as one block. code: `KpiSection`
- `stat-tile`: a smaller figure inside a card. code: `FigureTile`, `ProfileTile`
- `change-value`: arrow and percentage in green or red. The colours flip where a rise is bad, such as cancellations. code: `ChangeValue`

### Cards and strips

- `card`: the standard white card. Title on the left, controls or a View All link on the right. code: `Card`, `SectionCard`, `NoteCard`
- `attention-card`: a card with a soft red wash, for things that need a decision. code: `Card`
- `ai-strip`: one sentence on the violet-to-amber band, with up to two buttons. code: `AiLine`, `AiStrip`, `AdviceStrip`
- `ai-card`: a larger violet-to-amber card holding small white cards or rows, each with a button
- `ai-list`: an AI card with a numbered list, two columns, each line with a reason and a link. code: `RankedList`
- `decision-card`: one item waiting for an answer, with its buttons stacked on the right. code: `RecordCard`
- `profile-banner`: photo, name, badges and buttons over a pale blue band, with grey tiles below. code: `SeBanner`

### Tables and lists

- `full-table`: title, search, filters and export on top; sortable columns; pager below. Scrolls sideways when it is too wide. code: `DataTable`, `ListTable`, `ServerTable`
- `short-table`: a few rows to read, no search or pager. code: `TableFrame`, `HeadCells`
- `list`: rows separated by thin lines, often with a button at the end
- `product-row`: product picture, name, brand and sales
- `podium`: top three people with photos, the winner in the middle with a crown. code: `Podium`

### Charts

- `tick-gauge`: half circle of small ticks with a percentage inside. code: `TickGauge`
- `donut`: ring with a figure inside. code: `Donut`
- `bar-chart`: vertical bars, optional change chip above each. code: `BarChart`
- `stacked-bars`: vertical bars split into colours. code: `StackedBarChart`
- `bar-list`: one horizontal bar per line, with a name and a figure. code: `BarList`, `ProgressBar`
- `progress-bar`: one thin bar, optional tick for where it should be by now. code: `ProgressBar`
- `split-bar`: one bar cut into coloured shares, with a key below
- `line-chart`: a line over time, optional dashed target. code: `LineChart`
- `funnel`: centred steps getting narrower. code: `Funnel`
- `map`: live street map with SE markers, or a map of India by cluster. code: `TeamMap`, `MapView`
- `month-calendar`: days of the month, coloured. code: `AttendanceSection`

### Small pieces

- `badge`: status label. Green is good, amber is a warning, red is bad, blue or grey is neutral. code: `DotBadge`, `PaceBadge`
- `priority-badge`: Critical, High, Medium, Low. code: `PriorityPill`, `PriorityTag`
- `lifecycle-badge`: Active, New, Reactivated, At risk, Lapsed, No first order, Never ordered. code: `StageBadge`
- `se-photo`: round photo with a ring in the SE's cohort colour. code: `SeAvatar`
- `button`: normal or main. code: `ActionButton`
- `contact-icons`: call and nudge icon buttons at the end of an SE's row. code: `SeIconActions`
- `switch`: a few choices in one box, such as City / Dark store / SE. code: `Segmented`
- `filter-dropdown`: grey name with the current choice in bold, such as "Status **All**". code: `ChoiceMenu`, `FilterSelect`
- `search-box`: search inside one table. code: `SearchField`, `SearchInput`
- `export-button`: download icon. code: `ExportButton`
- `tooltip`: dark label on hover. code: `Tooltip`
- `toast`: short message at the bottom centre after an action. code: `ToastProvider`

### Pop-ups and side panels

- `popup`: centred over the page, 560, 800 or 1040 px wide. code: `ModalPopup`
- `side-panel`: slides in from the right, 640 or 880 px wide. code: `DrawerShell`

These pop-ups belong to no page. Any block on that dashboard can open them:

- CM: Nudge an SE, Nudge several SEs, Before you call, Message an SE, Assign task
- VP: Nudge CMs, Send nudge, Nudge an SE, Assign corrective action, Request explanation, Request a report from a CM

### States

Every block already has these three. Draw them only when the designer wants something different.

- `loading`: grey bars in the shape of the content. code: `Skeleton`
- `empty`: icon, short title, hint. code: `EmptyState`, `NoSales`
- `error`: a message and a Try again button inside the card. code: `CardError`

## 5. Blocks on each page

One line per block, top to bottom, in this format:

```text
ID | title on screen | width | parts | what it shows
```

- `(untitled)` means the block has no title on screen.
- Blocks with widths that add up to a full row sit side by side.
- `data: own` means each block loads its own figures, so it can move to another page of the same dashboard with little work.
- `data: shared` means the blocks share one set of figures. Reordering inside the tab is easy. Moving one out needs developer work.
- Moving a block between CM and VP always makes a new block, because the two see different data.

### Sidebar order

- **CM:** Overview (Overview, Action Centre, Nudges) · Field Operations (My Team, Beat Plans & Field, Visits & Calls, Live Tracking, Customers & Opportunities, Communications) · Business Intelligence (Sales Analytics, Reports & MIS, Products & Brands, Campaigns) · Performance & Rewards (Targets & Allocation, Incentives & Payouts) · Operations (Orders & Service) · Settings
- **VP:** Overview (Command Centre, Daily briefing) · Business (Sales & Business Analytics, CM & Team Performance, Customers, Products & Brands, Orders) · Field (Beat plans, Visits & calls, Nudges) · Growth (Campaigns, Targets & Allocation, Incentives & Payouts) · Operations (Action Centre, Reports & MIS, Communications) · Settings

### CM / Overview

page: `cm/overview` · data: own · header: place-filters, period-switch, Morning briefing and Evening briefing buttons (each opens a popup)

- `cm/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Retail GMV, Partnr GMV, New customers, Unique customers
- `cm/overview/field-activity` | Field activity | 2/5 | tick-gauge, stat-tile ×3 | Share of plan done; Visits, Calls, Orders; conversion line
- `cm/overview/needs-attention` | Needs your attention | 3/5 | attention-card, short-table | Counts to Approve, Verify and Call; issues with a button each
- `cm/overview/team-health` | Team health | 1/2 | split-bar, short-table | SEs on track, recoverable, at risk; cities, slowest first
- `cm/overview/customer-base` | Customer base | 1/2 | split-bar, short-table | Customers who bought; cities, lowest first
- `cm/overview/sales-by-category` | What's selling · by category | 1/2 | stacked-bars | Partnr against other products
- `cm/overview/sales-by-brand` | What's selling · by brand | 1/2 | bar-list | Sales, share and change per brand
- `cm/overview/top-products` | Top selling products | 1/2 | product-row ×5 | Best sellers and where they sell
- `cm/overview/least-products` | Least selling products | 1/2 | product-row ×5 | Worst sellers, each with Create campaign
- `cm/overview/live-campaigns` | Live campaigns | 1/2 | progress-bar per campaign | Progress, dates, days left
- `cm/overview/top-earners` | This week's top earners | 1/2 | podium, list | Ranks 1 to 6, then "One push from this week's payout" with Nudge

### CM / Action Centre

page: `cm/action-centre` · data: own · header: place-filters, period-switch, its own Quick actions menu
opens: case side-panel, record side-panel, items at one priority, Escalate Issue, Resolve alert, approve or reject, Request VP Approval

- `cm/action-centre/open-items` | Open items | full | split-bar | Total open, by priority
- `cm/action-centre/category-cards` | (untitled) | full | kpi-card ×4 | SE & Team, Beat plans & field, Customers, Orders & service. Each filters the list below
- `cm/action-centre/system-strip` | (untitled) | full | one-line card | "Handled by the system today", with Show log. Hidden when empty
- `cm/action-centre/cases` | All actions | full | tabs, full-table | Tabs: All actions, Approvals & requests, Sales & follow-ups, Issues & escalations

### CM / Nudges

page: `cm/nudges` · data: own · header: place-filters, Send a nudge button (Today); Set a new parameter button (Rules)
opens: nudge side-panel, Set a new parameter, edit a rule, SEs behind one outcome, Skip this nudge

Tab Today: `cm/nudges/today`

- `cm/nudges/today/kpi-row` | (untitled) | full | kpi-card ×4 | Sent automatically, Fixed by the SE, Still with the SE, Escalated to you
- `cm/nudges/today/held` | Waiting for your approval | full | list | Nudges on hold. Hidden when empty
- `cm/nudges/today/outcomes` | Nudge outcomes today | full | split-bar | Fixed, read but not fixed, ignored, info only
- `cm/nudges/today/leadership` | From leadership | full | cards, 2 at a time | Messages with Reply, Remind SEs, Acknowledge. Hidden when empty
- `cm/nudges/today/needs-nudge` | Needs your nudge | full | cards, 2 per row | One card per reason with its SEs and Nudge all or Call
- `cm/nudges/today/follow-ups` | Follow-ups due | full | list | Tasks with Send reminder
- `cm/nudges/today/log` | Nudge log | full | full-table | Every nudge today, with Resend

Tab Rules & parameters: `cm/nudges/rules`

- `cm/nudges/rules/tables` | Attendance & activity, Plan & customer, Targets & incentives, Orders, Ignored | full | short-table ×5 | One table of rules per group

### CM / My Team

page: `cm/my-team` · data: own · header: place-filters, period-switch
opens: lists of SEs (popup and side-panel), one day's attendance
note: the Performance band filter inside the All SEs table filters the whole page

- `cm/my-team/kpi-row` | (untitled) | full | kpi-card ×4 | Checked in, Not checked in, On leave, Behind expected pace
- `cm/my-team/cohorts` | Team by cohort | 2/5 | donut, stat-tile ×5 | SEs per cohort; the picked cohort's figures
- `cm/my-team/needs-attention` | Needs your attention | 3/5 | attention-card, list | Groups of SEs with photos and Call or Nudge all

Tab All SEs: `cm/my-team/all-ses`

- `cm/my-team/all-ses/table` | All SEs | full | full-table or cards | Sales, customers, pace and issues per SE

Tab Territory summary: `cm/my-team/territory`

- `cm/my-team/territory/performance` | Territory performance | full | ai-strip, full-table | By dark store or city

Tab Performance insights: `cm/my-team/insights`

- `cm/my-team/insights/numbers-say` | What the numbers say | 1/3 | ai-card | 3 statements and one Nudge button
- `cm/my-team/insights/pace-trend` | SEs on expected pace over time | 2/3 | line-chart | This period against last
- `cm/my-team/insights/attendance` | Team attendance | full | month-calendar | Check-in rate per day
- `cm/my-team/insights/by-city` | Team by city | full | short-table, split-bar per row | Attendance, check-in rate, behind pace, main gap
- `cm/my-team/insights/leaderboard` | Leaderboard | full | ai-card, full-table | "What the leaderboard says", then ranked SEs
- `cm/my-team/insights/coaching` | Coaching list | full | short-table | SEs under target, with Plan coaching

### CM / SE profile

page: `cm/se-profile` (opened from My Team) · data: shared, per tab · header: breadcrumb; period-switch on two tabs
opens: health score details

- `cm/se-profile/banner` | the SE's name | full | profile-banner | Cohort, badges, SE ID, dark store, phone, customers

Tab Overview: `cm/se-profile/overview`

- `cm/se-profile/overview/verdict` | (untitled) | full | ai-strip | On track or not, why, with Call and Send nudge
- `cm/se-profile/overview/health` | Health score | 1/3 | tick-gauge | Score out of 100, strongest and weakest
- `cm/se-profile/overview/targets` | Targets | 2/3 | tick-gauge, progress-bar ×5 | Target reached; GMV, Partnr GMV, orders, new, reactivated
- `cm/se-profile/overview/brands` | Top brands | 1/2 | bar-list | Share per brand
- `cm/se-profile/overview/categories` | Category mix | 1/2 | bar-list | Share per category
- `cm/se-profile/overview/training` | Training | full | stat-tile ×3, short-table | Modules, results, next step
- `cm/se-profile/overview/day` | Where the day went | full | split-bar, stat-tile ×4, ai-strip | Time on visits, calls, travel, breaks
- `cm/se-profile/overview/attendance` | Attendance | full | ai-strip, stat-tile ×6, month-calendar | On time, late, leave, off, absent

Tab Today's activity: `cm/se-profile/today`

- `cm/se-profile/today/status` | Today's status | full | card | Where the SE is now
- `cm/se-profile/today/needs-attention` | Needs your attention | full | attention-card, list | This SE's open issues
- `cm/se-profile/today/planned-work` | Today's planned work | full | switch, list | Visits or calls

Tab Visits, calls & orders: `cm/se-profile/visits-orders`

- `cm/se-profile/visits-orders/visits` | Visits & calls | full | full-table | Each visit or call and its outcome
- `cm/se-profile/visits-orders/orders` | Orders | full | full-table | Each order
- `cm/se-profile/visits-orders/sources` | How these orders came in | full | card | Orders by source

Tab Customer book: `cm/se-profile/customers`

- `cm/se-profile/customers/book` | Customer book | full | full-table | This SE's customers
- `cm/se-profile/customers/organic` | Organic customers | full | full-table | Customers who order without an SE

### CM / Dark store

page: `cm/dark-store` (opened from Territory summary) · data: shared · header: breadcrumb, period-switch

- `cm/dark-store/banner` | the store's name | full | profile-banner | Store facts
- `cm/dark-store/targets` | Target achievement | full | tick-gauge, progress-bar | Store targets
- `cm/dark-store/field-activity` | Field activity | full | kpi-card ×4 | Visits done, Orders, Visit to order, SEs checked in
- `cm/dark-store/opportunities` | Store opportunities | full | ai-card | Customers to win. Hidden when empty
- `cm/dark-store/ses` | SE performance | full | full-table | The store's SEs

### CM / Beat Plans & Field

page: `cm/beat-plans` · data: shared, per tab · header: place-filters, Beat plan calendar button; Last 7 / Last 30 days switch on Results
opens: Beat plan calendar with Set focus, the list behind a tile, overdue priority visits side-panel

Tab Today's beats: `cm/beat-plans/today`

- `cm/beat-plans/today/so-far` | Today's beats so far | full | split-bar, stat-tile ×4 | SEs on schedule, Priority visits done, First orders won, Orders from beats
- `cm/beat-plans/today/needs-attention` | Needs your attention | full | attention-card, list | SEs with overdue priority visits, with Call
- `cm/beat-plans/today/execution` | Today's beat execution | full | full-table or map | Check-in, visits, calls, orders and status per SE

Tab Beat plan results: `cm/beat-plans/results`

- `cm/beat-plans/results/kpi-row` | (untitled) | full | kpi-card ×4 | Orders from beats, Sales from beats, Visits that became orders, Plan followed
- `cm/beat-plans/results/ai-note` | (untitled) | 1/4 | ai-card | Two sentences and Take action
- `cm/beat-plans/results/territories` | Territories | 3/4 | bar-list, switch ×2 | One measure by city or dark store
- `cm/beat-plans/results/sales-by-adherence` | Avg sales per SE by plan followed | 1/2 | bar-chart | Under 70%, 70 to 90%, 90% and over
- `cm/beat-plans/results/weekly-orders` | Weekly orders from beats | 1/2 | bar-chart | Last 6 weeks
- `cm/beat-plans/results/top-ses` | Top SEs on beats | 1/2 | list, contact-icons | Best 5
- `cm/beat-plans/results/push-ses` | SEs who need a push | 1/2 | list, contact-icons | 5 SEs and why
- `cm/beat-plans/results/today-by-territory` | Today by territory | full | ai-strip, short-table | Today's progress by city or dark store

### CM / One SE's beat plan

page: `cm/se-beat-plan` (opened from Beat Plans) · data: shared · header: breadcrumb

- `cm/se-beat-plan/banner` | the SE's name | full | profile-banner | Attendance, beat status, planned route
- `cm/se-beat-plan/days` | (untitled) | full | day picker | Monday to Saturday
- `cm/se-beat-plan/alert` | (untitled) | full | ai-strip | What is late, with Call and Send nudge. Hidden when empty
- `cm/se-beat-plan/kpi-row` | (untitled) | full | kpi-card ×4 | Visits done, Priority visits, Calls made, Next stop
- `cm/se-beat-plan/route` | Today's beat | full | map | Route and stops
- `cm/se-beat-plan/stops` | Today's visits and calls | full | switch, list | Each stop
- `cm/se-beat-plan/extra` | Additional visits | full | list | Visits outside the plan
- `cm/se-beat-plan/reasons` | Reasons behind this plan | full | ai-card | Why the AI planned it this way. Hidden when empty

### CM / Visits & Calls

page: `cm/visits-calls` · data: shared, whole page · header: place-filters, period-switch
opens: one wide popup that shows a visit, a call or a list

- `cm/visits-calls/kpi-row` | (untitled) | full | kpi-card ×4 | Visits that got an order, Calls that got an order, Beat adherence, Orders likely missed
- `cm/visits-calls/ai-note` | (untitled) | full | ai-strip | The main problem; text and button change with the tab

Tab Needs your attention: `cm/visits-calls/review`

- `cm/visits-calls/review/issue-cards` | (untitled) | full | stat-tile ×4 | Goals not met, Mechanic complaints, Follow-ups & promises, Suspicious visits
- `cm/visits-calls/review/table` | Needs your attention | full | full-table | Each visit or call that went wrong

Tab Visits: `cm/visits-calls/visits`

- `cm/visits-calls/visits/checklist` | Visit checklist | 1/2 | bar-list | How often each step was done
- `cm/visits-calls/visits/pitched` | Products pitched | 1/2 | bar-list | What SEs pitched
- `cm/visits-calls/visits/promises` | Promises & follow-ups | 1/2 | list | Promises due and overdue
- `cm/visits-calls/visits/conversion` | Visit to order conversion by SE | 1/2 | bar-list | Share of visits with an order
- `cm/visits-calls/visits/log` | All visits | full | full-table | Every visit

Tab Calls: `cm/visits-calls/calls`

- `cm/visits-calls/calls/checklist` | Call checklist | 1/2 | bar-list | How often each step was done
- `cm/visits-calls/calls/pitched` | Products pitched | 1/2 | bar-list | What SEs pitched
- `cm/visits-calls/calls/promises` | Promises & follow-ups | 1/2 | list | Promises due and overdue
- `cm/visits-calls/calls/conversion` | Call to order conversion by SE | 1/2 | bar-list | Share of calls with an order
- `cm/visits-calls/calls/log` | All calls | full | full-table | Every call

### CM / Live Tracking

page: `cm/live-tracking` · data: shared · header: place-filters, Beat Plans & Field link. Always today, so no period-switch

- `cm/live-tracking/kpi-row` | (untitled) | full | kpi-card ×2 | Visit progress, SEs behind schedule
- `cm/live-tracking/field-activity` | Field activity | full | list of SE cards, map | SEs on the left, live map on the right. Tracking one SE replaces it with that SE's day

### CM / Customers & Opportunities

page: `cm/customers` · data: shared, whole page · header: place-filters, period-switch
opens: Nudge SEs, Products to pitch, reassign customers

Tab All customers: `cm/customers/all`

- `cm/customers/all/kpi-row` | (untitled) | full | kpi-card ×4 | Total customers, New customers, Reactivated customers, Unique customers
- `cm/customers/all/opportunities` | Customer opportunities | full | ai-card | Customer recovery, First-order conversion, Partnr brand opportunity
- `cm/customers/all/coverage` | Customer coverage | full | map or full-table | Customers by area, with a side list

Tab Open pool: `cm/customers/pool`

- `cm/customers/pool/kpi-row` | (untitled) | full | kpi-card ×4 | Open pool, To reassign, Monthly GMV at stake, Waiting for sales ops
- `cm/customers/pool/ai-note` | (untitled) | full | ai-strip | Who to reassign first
- `cm/customers/pool/table` | Open pool | full | full-table | Customers without an SE

### CM / Customer profile

page: `cm/customer-profile` (opened from Customers) · data: shared · header: breadcrumb

- `cm/customer-profile/banner` | the shop's name | full | card | Badges, SE, dark store, Call and Send nudge

Tab Overview: `cm/customer-profile/overview`

- `cm/customer-profile/overview/kpi-row` | (untitled) | full | kpi-card ×4 | GMV (last 45 days), Avg order value, Purchase frequency, Partnr share
- `cm/customer-profile/overview/ai-insight` | AI customer intelligence | full | ai-card | What to pitch and why
- `cm/customer-profile/overview/trend` | Purchase trend | 3/5 | bar-chart | GMV by week
- `cm/customer-profile/overview/mix` | Category & brand contribution | 2/5 | bar-list ×2 | Categories, Brands
- `cm/customer-profile/overview/ai-opportunities` | AI sales opportunities | full | ai-card | 3 products, each with Share with SE
- `cm/customer-profile/overview/coverage` | SE coverage & follow-up | full | stat-tile ×6 | Coverage grade, last visit, next visit
- `cm/customer-profile/overview/facts` | Customer profile | full | 3 inner cards | Shop & contact, KYC & verification, SE ownership
- `cm/customer-profile/overview/skus` | Top SKUs bought | full | short-table | Units, value, share of spend

Tab History & activity: `cm/customer-profile/history`

- `cm/customer-profile/history/log` | Orders, calls & visits | full | full-table | Everything with this customer
- `cm/customer-profile/history/follow-ups` | Follow-ups & commitments | full | list | Open promises

### CM / Sales Analytics

page: `cm/sales-analytics` · data: own · header: place-filters, period-switch
opens: side-panel that explains one dark store's gap

- `cm/sales-analytics/kpi-row` | (untitled) | full | kpi-card ×6 | Retail GMV, Partnr GMV, Orders, Unique customers, New customers, Reactivated customers

Tab Business overview: `cm/sales-analytics/overview`

- `cm/sales-analytics/overview/needs-attention` | Needs your attention | full | attention-card, 3 cards at a time | Forecasts and stores behind
- `cm/sales-analytics/overview/outlook` | Month outlook | full | stat-tile ×3, ai-strip, line-chart, ai-card | Month-end forecast, and Where to recover
- `cm/sales-analytics/overview/margin` | Gross margin | full | stat-tile ×3, short-table | By dark store or SE, with its own period switch
- `cm/sales-analytics/overview/territory` | Sales by territory | full | ai-strip, full-table | By city, dark store or SE
- `cm/sales-analytics/overview/compare` | Compare two dark stores | full | 2 lists side by side | Two dark stores or two cities

Tab Sales drivers: `cm/sales-analytics/drivers`

- `cm/sales-analytics/drivers/ai-note` | (untitled) | full | ai-strip | What moved sales
- `cm/sales-analytics/drivers/movement` | Customer movement | 3/5 | split-bar ×2, stat-tile ×5 | Before, lost, first-time, came back, now
- `cm/sales-analytics/drivers/frequency` | Purchase frequency | 2/5 | split-bar, short-table | Customers by number of orders
- `cm/sales-analytics/drivers/sources` | Order sources | 1/2 | donut, short-table | SE, after a visit or call, organic
- `cm/sales-analytics/drivers/conversion` | Visit and call conversion | 1/2 | donut ×2 | Visits, connected calls
- `cm/sales-analytics/drivers/beats` | Beat plan effectiveness | full | bar-list | Planned visits done and converted
- `cm/sales-analytics/drivers/products` | Products & brands | full | stat-tile ×3 | Partnr share, biggest gain, biggest drop

### CM / Reports & MIS

page: `cm/reports` · data: shared · header: place-filters, Generate report button
opens: Generate report, report preview

- `cm/reports/insights` | AI performance insights | full | ai-card | 2 findings with a report each. Hidden when empty
- `cm/reports/weekly` | Weekly reports | full | list in folding groups | Reports per week, with View and download
- `cm/reports/monthly` | Monthly reports | full | list in folding groups | Reports per month, with View and download

### CM / Products & Brands

page: `cm/products` · data: own · header: place-filters, period-switch
opens: Flag to store ops, Set a focus day, Products to pitch, an SE's Partnr customers side-panel

- `cm/products/kpi-row` | (untitled) | full | kpi-card ×4 | Partnr share of sales, SKUs selling, Out of stock, Customers buying Partnr
- `cm/products/insights` | Product insights | full | ai-card, rows | 4 products, each with a button

Tab Overview: `cm/products/overview`

- `cm/products/overview/daily-sales` | Daily sales | full | stacked-bars, product-row | Last 15 days, with Top-selling SKUs beside it
- `cm/products/overview/category-mix` | Category mix | 1/2 | split-bar, bar-list | Sales per category
- `cm/products/overview/brand-mix` | Brand mix | 1/2 | split-bar, bar-list | Sales per brand
- `cm/products/overview/by-location` | Sales by location | full | short-table, cells tinted green or red | Category, sub-category or brand by city
- `cm/products/overview/partnr-share` | Partnr share | 1/2 | split-bar with target, short-table | Partnr share per category
- `cm/products/overview/partnr-stores` | Partnr by dark store | 1/2 | ai-strip, progress-bar | Weakest dark stores
- `cm/products/overview/ses` | All SEs | full | full-table | What each SE sells

Tab All products: `cm/products/all`

- `cm/products/all/categories` | Categories | 1/3 | tree | Category tree that filters the table
- `cm/products/all/table` | All products | 2/3 | full-table | Every product

### CM / One product

page: `cm/product-detail` (replaces the All products table, keeps the category tree) · data: shared, except Who stopped buying

- `cm/product-detail/summary` | the product's name | 2/3 | card, stat-tile | Price, offer, sales
- `cm/product-detail/why-moved` | Why it moved | 2/3 | card | Reasons for the change
- `cm/product-detail/daily-sales` | Daily sales | 2/3 | bar-chart, switch | Last 15 days
- `cm/product-detail/lapsed` | Who stopped buying | 2/3 | full-table, switch | By customer or SE
- `cm/product-detail/by-store` | By dark store | 1/3 | list | Sales per store
- `cm/product-detail/top-ses` | Who sells it most | 1/3 | list | Best SEs

### CM / Campaigns

page: `cm/campaigns` · data: shared · header: place-filters, period-switch, Request a campaign button
opens: Request a campaign, request status

- `cm/campaigns/kpi-row` | (untitled) | full | kpi-card ×4 | Live campaigns on pace, Customers who ordered, SEs behind on campaigns, Your campaign requests
- `cm/campaigns/by-status` | Campaigns by status | full | split-bar | Active, pending, scheduled, completed
- `cm/campaigns/needing-action` | Campaigns needing action | full | ai-card | 3 campaigns with a button each. Hidden when empty
- `cm/campaigns/all` | All campaigns | full | cards, 3 per row | Progress, dates, SEs behind
- `cm/campaigns/suggested` | Suggested campaigns | full | ai-card | 2 ideas with Request. Hidden when empty

### CM / One campaign

page: `cm/campaign-detail` (opened from Campaigns) · data: shared · header: breadcrumb

- `cm/campaign-detail/facts` | (untitled) | full | card | Promotes, Goal, Who, When, Offer
- `cm/campaign-detail/kpi-row` | (untitled) | full | kpi-card ×4 | Earnings from campaign, Days left, Credited customers, Campaign's share
- `cm/campaign-detail/ai-note` | (untitled) | full | ai-strip | Whether it is working
- `cm/campaign-detail/result` | the goal's name, such as Partnr GMV | 3/5 | line-chart | Result against expected
- `cm/campaign-detail/drivers` | What's driving results | 2/5 | ai-card | Not working, Working
- `cm/campaign-detail/per-day` | Customers ordering per day | 1/2 | progress-bar ×2 | Average a day before the campaign and during it
- `cm/campaign-detail/pitched` | Products the SE pitches | 1/2 | list | Promoted products
- `cm/campaign-detail/se-contribution` | SE contribution | 1/2 | short-table | Gap per SE
- `cm/campaign-detail/stores-behind` | Dark stores behind pace | 1/2 | short-table | Converted, not contacted
- `cm/campaign-detail/ses` | SEs on this campaign | full | full-table | Progress per SE
- `cm/campaign-detail/customers` | Customers who ordered during the campaign | full | full-table | Orders with proof

### CM / Targets & Allocation

page: `cm/targets` · data: shared · header: place-filters, period-switch
opens: Request a target change, target detail side-panel

- `cm/targets/kpi-row` | (untitled) | full | kpi-card ×6 | Retail GMV, Partnr GMV, Orders, Unique customers, New customers, Reactivated customers

Tab Progress: `cm/targets/progress`

- `cm/targets/progress/close-gap` | Ways to close the gap | full | ai-card | 3 actions with a Nudge button. Hidden when empty
- `cm/targets/progress/by-week` | Sales target by week | 1/2 | bar-chart | Target against achieved
- `cm/targets/progress/daily` | Daily progression | 1/2 | line-chart | Achieved against target to date
- `cm/targets/progress/by-place` | Progress by city | full | full-table | Six targets by city, dark store or SE
- `cm/targets/progress/fair-workdays` | Fair workdays | full | stat-tile ×3, stacked-bars | Compliant, at risk, below the gate

Tab Allocation: `cm/targets/allocation`

- `cm/targets/allocation/gaps` | Allocation gaps | full | ai-card | 3 dark stores whose target looks wrong
- `cm/targets/allocation/targets` | Allocated targets | full | full-table | Targets by city, dark store or SE
- `cm/targets/allocation/requests` | Target change requests | full | short-table | Requests sent to the VP

### CM / Incentives & Payouts

page: `cm/incentives` · data: shared · header: place-filters, Week / Month switch, Propose a drive button
opens: Propose a drive, side-panels for a dispute, a scheme and an SE

Tab Overview: `cm/incentives/overview`

- `cm/incentives/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Earned in the month, Active schemes, SEs earning, Earnings at risk
- `cm/incentives/overview/needs-attention` | Needs your attention | full | attention-card, short-table | Counts, then disputes and requests
- `cm/incentives/overview/at-risk` | Earnings at risk | full | ai-card | 3 risks with a button each
- `cm/incentives/overview/gate-by-cohort` | Gate status by cohort | 3/5 | stat-tile ×3, stacked-bars | On track, behind pace, at risk
- `cm/incentives/overview/composition` | Earnings composition | 2/5 | donut, list | Core incentives, drives, product campaigns
- `cm/incentives/overview/fair-workday` | Below the fair-workday gate | full | full-table | SEs with a payout cut
- `cm/incentives/overview/payouts` | (month) payouts | full | short-table | Pay periods and status

Tab Schemes & drives: `cm/incentives/schemes`

- `cm/incentives/schemes/drives` | Your performance drives | full | cards or short-table | Drives this CM proposed
- `cm/incentives/schemes/core` | Core incentives | full | short-table | Company schemes
- `cm/incentives/schemes/products` | Product campaigns | full | short-table | Product schemes

Tab SE earnings: `cm/incentives/earnings`

- `cm/incentives/earnings/table` | (untitled) | full | full-table | Earned, at risk and on hold per SE

### CM / Orders & Service

page: `cm/orders` · data: own · header: place-filters, period-switch
opens: order details, a list of cases, complaint side-panel
note: case lists (cancellations, escalations, warranty claims, returns, part requests, stock) replace the whole page when opened

- `cm/orders/kpi-row` | (untitled) | full | kpi-card ×4 | Orders placed, Orders after a visit, Orders after a call, Cancelled orders
- `cm/orders/needs-attention` | Needs your attention | full | attention-card, 3 cards | Cases with a Review button

Tab Order log: `cm/orders/log`

- `cm/orders/log/table` | Order log | full | full-table | Every order

Tab Analysis: `cm/orders/analysis`

- `cm/orders/analysis/drivers` | Order drivers | 1/2 | ai-card | 3 findings with links. Hidden when empty
- `cm/orders/analysis/trend` | Order trend | 1/2 | line-chart, switch | Orders or average order per day
- `cm/orders/analysis/assisted` | SE-assisted and self-placed orders | 1/2 | stacked-bars | Who placed the order, per day
- `cm/orders/analysis/by-value` | Orders by value | 1/2 | bar-list, stat-tile ×3 | Orders per value band
- `cm/orders/analysis/customers` | Ordering customers | 1/2 | split-bar, stat-tile ×2 | Repeat, new, reactivated, didn't order
- `cm/orders/analysis/conversion` | Field conversion | 1/2 | progress-bar ×3 | Visits, calls and self-placed orders
- `cm/orders/analysis/outcomes` | Outcomes per day | 1/2 | stacked-bars | Delivered, cancelled, returned
- `cm/orders/analysis/cancellations` | Cancellation reasons | 1/2 | donut | Share per reason
- `cm/orders/analysis/geography` | Order performance by geography | full | ai-strip, full-table | By city, dark store or SE

### CM / Settings

page: `cm/settings` · data: own
opens: Edit profile, coverage list, Delegate approvals

Tab My account: `cm/settings/account`

- `cm/settings/account/profile` | the CM's name | full | profile-banner | Contact details
- `cm/settings/account/coverage` | Assigned coverage | full | stat-tile | Cities, stores and SEs
- `cm/settings/account/preferences` | Preferences | full | form rows | App preferences
- `cm/settings/account/notifications` | Notifications | full | form rows | What to be told about, quiet hours
- `cm/settings/account/rules` | Rules & alerts | full | form rows | When the app raises an alert
- `cm/settings/account/approvals` | Approvals | full | form rows | Who approves what
- `cm/settings/account/help` | Help | full | list | Help links, then Sign out

Tab Activity log: `cm/settings/log`

- `cm/settings/log/table` | Activity log | full | full-table | What this CM did

### VP / Command Centre

page: `vp/command-centre` · data: own · header: place-filters, period-switch
opens: Add follow-up, new incentive program

- `vp/command-centre/kpi-row` | (untitled) | full | kpi-card ×6 | Retail GMV, month projection, Partnr GMV, New customers, Unique customers, CMs on pace
- `vp/command-centre/impact` | Impact by lever | full | ai-card, rows | What isn't working, with buttons, and what is
- `vp/command-centre/needs-attention` | Needs your attention | 2/3 | attention-card, switch, short-table | All, Escalations, Approvals
- `vp/command-centre/your-week` | Your week | 1/3 | day picker, list | To-dos, with Add follow-up
- `vp/command-centre/by-cluster` | Performance by cluster | full | short-table or map | Four targets, on track, issues
- `vp/command-centre/cm-leaderboard` | This month's CM leaderboard | 1/2 | podium, list | CMs by pace
- `vp/command-centre/top-ses` | This month's top SEs | 1/2 | podium, list | SEs by pace
- `vp/command-centre/top-opportunities` | Top opportunities | 1/2 | list | 3 opportunities
- `vp/command-centre/key-risks` | Key risks | 1/2 | list | 3 risks with priority
- `vp/command-centre/quick-actions` | Quick actions | full | row of buttons | Create campaign, Set or revise targets, Create incentive program, Request business report
- `vp/command-centre/daily-changes` | Daily changes | full | ai-list | What changed since yesterday. Hidden when empty

### VP / Daily briefing

page: `vp/daily-briefing` · data: shared · header: Morning / Evening switch only
opens: side-panel with the evidence behind What is working

- `vp/daily-briefing/verdict` | (untitled) | full | ai-strip | The day in one sentence
- `vp/daily-briefing/kpi-row` | (untitled) | full | kpi-card ×4 | Orders yesterday, Not working, Dark stores struggling, Clusters behind pace
- `vp/daily-briefing/order-problems` | Order problems | 1/2 | ai-strip, short-table | By cluster, with a button per row
- `vp/daily-briefing/order-flow` | Order flow | 1/2 | ai-strip, short-table | Orders per SE a day by cluster
- `vp/daily-briefing/not-working` | Not working | 1/2 | ai-strip, short-table | SEs who didn't work
- `vp/daily-briefing/struggling-stores` | Dark stores struggling | 1/2 | ai-strip, short-table | Stores by pace
- `vp/daily-briefing/weakest-target` | Weakest target | 1/3 | card, ai-strip | One figure and why
- `vp/daily-briefing/opportunity` | Biggest opportunity | 1/3 | card, ai-strip | One figure and why
- `vp/daily-briefing/working` | What is working | 1/3 | card, ai-strip | One figure and why
- `vp/daily-briefing/behind-pace` | Clusters behind pace | full | ai-strip, short-table | Clusters, CMs and pace

### VP / Sales & Business Analytics

page: `vp/sales-analytics` · data: own · header: place-filters, period-switch (Today, Week, Month)

Tab Overview: `vp/sales-analytics/overview`

- `vp/sales-analytics/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Retail GMV, Partnr GMV, New customers, Unique customers
- `vp/sales-analytics/overview/ai-note` | (untitled) | full | ai-strip | Where the month is heading
- `vp/sales-analytics/overview/progress` | Progress to target | 1/2 | tick-gauge, stat-tile ×3 | Sold so far, Expected by now, Month projection
- `vp/sales-analytics/overview/by-day` | Sales by day | 1/2 | bar-chart, switch | Against the plan line
- `vp/sales-analytics/overview/change` | Sales change by cluster | full | ai-list | Biggest changes on last month
- `vp/sales-analytics/overview/by-cluster` | Performance by cluster | full | full-table or map | By cluster, city or dark store
- `vp/sales-analytics/overview/pace-trend` | Weekly pace trend | full | line-chart | Last 8 weeks against plan
- `vp/sales-analytics/overview/top-skus` | Top SKUs by sales | 1/2 | product-row | Top 5
- `vp/sales-analytics/overview/campaign-sales` | Campaign sales | 1/2 | donut, progress-bar | Share from campaigns
- `vp/sales-analytics/overview/risks` | Risks and opportunities | full | ai-card | 3 items with Assign. Hidden when empty

Tab Sales drivers: `vp/sales-analytics/drivers`

- `vp/sales-analytics/drivers/kpi-row` | (untitled) | full | kpi-card ×4 | Sales per SE, Orders per visit, Order size, Repeat customers
- `vp/sales-analytics/drivers/ai-note` | (untitled) | full | ai-strip | The biggest driver
- `vp/sales-analytics/drivers/chain` | Sales drivers | full | stat-tile ×5, short-table | SEs × visits × orders × order size, then by cluster
- `vp/sales-analytics/drivers/mix` | Sales mix | full | donut ×6 | Order channel, SE visits, Customer type, Campaign sales, Campaign orders, Brand
- `vp/sales-analytics/drivers/concentration` | Sales concentration | full | line-chart, short-table ×2, switch | How much depends on a few customers, SKUs, stores or SEs

### VP / One territory

page: `vp/territory` (opened from Analytics) · data: shared · header: breadcrumb

- `vp/territory/glance` | the territory's name | full | card | Main facts and buttons
- `vp/territory/kpi-row` | (untitled) | full | kpi-card ×4 | Retail GMV, month projection, Partnr GMV, New customers
- `vp/territory/ai-note` | (untitled) | full | ai-strip | Why it is behind or ahead
- `vp/territory/by-day` | Sales by day | 1/2 | bar-chart | Against plan
- `vp/territory/drivers` | Pace drivers | 1/2 | list | What holds the pace back
- `vp/territory/targets` | Targets | 1/2 | progress-bar | Progress per target
- `vp/territory/customers` | Customers | 1/2 | stat-tile ×3 | Active, at risk, first order pending
- `vp/territory/parts` | Cities or Dark stores | full | full-table | The places inside it
- `vp/territory/top-ses` | Top SEs | 1/2 | list | Best SEs
- `vp/territory/attention-ses` | SEs needing attention | 1/2 | list | Weakest SEs
- `vp/territory/top-skus` | Top SKUs by sales | full | product-row | Best sellers

### VP / CM & Team Performance

page: `vp/team` · data: own · header: period-switch (Today, Week, Month), place-filters
opens: call and message popups, health score details, lists of SEs

Tab Overview: `vp/team/overview`

- `vp/team/overview/kpi-row` | (untitled) | full | kpi-card ×4 | CMs on pace, SEs on pace, SEs working now, Flags followed up
- `vp/team/overview/needs-attention` | Needs your attention | full | attention-card, list | Groups of SEs, each with Nudge CMs
- `vp/team/overview/ai-note` | (untitled) | full | ai-strip | Which CM needs the VP most
- `vp/team/overview/cm-performance` | CM performance | full | full-table or cards, switch | Sales, Team today, Discipline
- `vp/team/overview/working-day` | CM working day | full | full-table | Stand-up, check-ins, nudges, flags
- `vp/team/overview/pace-changes` | Pace changes by CM | full | ai-list | Since last week. Hidden when empty
- `vp/team/overview/pace-by-target` | SEs on pace by target | full | split-bar ×4 | Ahead, on pace, behind
- `vp/team/overview/health` | Team health score | full | donut, stat-tile ×4 | Healthy, watch, at risk, new joiner
- `vp/team/overview/absence` | Absence and idle time | full | list | 5 groups by length

Tab Entire team: `vp/team/all`

- `vp/team/all/cms` | All CMs | full | short-table | CMs, opening to their SEs
- `vp/team/all/ses` | All SEs | full | full-table | Every SE

### VP / CM profile

page: `vp/cm-profile` (opened from CM & Team) · data: shared; Performance is own · header: breadcrumb, period-switch, Plan / Last month switch

- `vp/cm-profile/banner` | the CM's name | full | profile-banner | Cities, stores, SEs, phone, email

Tab Overview: `vp/cm-profile/overview`

- `vp/cm-profile/overview/ai-note` | (untitled) | full | ai-strip | How this CM is doing
- `vp/cm-profile/overview/kpi-row` | (untitled) | full | kpi-card ×4 | SE counts, Flags not followed up, CM discipline gaps
- `vp/cm-profile/overview/health` | Team health score | 1/3 | donut, stat-tile | Healthy, watch, at risk
- `vp/cm-profile/overview/targets` | Targets | 2/3 | tick-gauge, progress-bar | The team's targets
- `vp/cm-profile/overview/discipline` | Management discipline | full | stat-tile | Links to the Discipline page
- `vp/cm-profile/overview/breakdown` | Where it breaks down | full | full-table, switch | Cities or dark stores

Tab Performance: `vp/cm-profile/performance`. A switch picks one of four views. Indicators, Trend and Where to focus show in all four

- `vp/cm-profile/performance/indicators` | Indicators | 3/5 | short-table | This CM, India average, best CM
- `vp/cm-profile/performance/trend` | Trend | 2/5 | line-chart | Six weeks against India
- `vp/cm-profile/performance/focus` | Where to focus | 2/5 | ai-card | 3 weakest indicators, with buttons
- `vp/cm-profile/performance/stores` | Dark stores by pace | 3/5 | full-table or map | View: Business delivery
- `vp/cm-profile/performance/incentive-spend` | Incentive spend against results | 3/5 | short-table | View: Business delivery
- `vp/cm-profile/performance/slowest-ses` | SEs pulling field execution down | 3/5 | list | View: Field execution
- `vp/cm-profile/performance/app-adoption` | SE app adoption | 3/5 | list | View: Field execution
- `vp/cm-profile/performance/waiting-flags` | Flags not yet acted on | 3/5 | list | View: Management discipline
- `vp/cm-profile/performance/stand-ups` | Stand-ups and at-risk follow-up | 3/5 | day strip, list | View: Management discipline
- `vp/cm-profile/performance/issues` | Issue response and resolution | 3/5 | list | View: Problem resolution

Tab SEs: `vp/cm-profile/ses`

- `vp/cm-profile/ses/table` | SEs | full | full-table | This CM's SEs

Tab Actions & history: `vp/cm-profile/actions`

- `vp/cm-profile/actions/ongoing` | Ongoing actions and commitments | 3/5 | list | Open items
- `vp/cm-profile/actions/previous` | Previous commitments | 3/5 | list | Closed items
- `vp/cm-profile/actions/history` | History | 2/5 | list | Everything between the VP and this CM

### VP / CM discipline

page: `vp/cm-discipline` (opened from the CM profile) · data: shared · header: breadcrumb

- `vp/cm-discipline/figures` | the CM's name and cluster | full | kpi-card ×6 | Nudges acted, Exceptions actioned, Red SEs contacted, Coaching sessions, Explanations waiting, Call-assist
- `vp/cm-discipline/lapses` | Lapses | full | decision-card | Mark reviewed, Assign action, Request explanation

### VP / SE profile

page: `vp/se-profile` (opened from CM & Team) · data: shared, per tab · header: breadcrumb

- `vp/se-profile/banner` | the SE's name | full | profile-banner | Cohort, badges, details

Tab Overview: `vp/se-profile/overview`

- `vp/se-profile/overview/verdict` | (untitled) | full | ai-strip | On track or not, and why
- `vp/se-profile/overview/health` | Health score | 1/3 | tick-gauge | Score and lowest parameters
- `vp/se-profile/overview/targets` | Targets | 2/3 | tick-gauge, progress-bar | Progress per target
- `vp/se-profile/overview/brands` | Top brands | 1/2 | bar-list | Share per brand
- `vp/se-profile/overview/categories` | Category mix | 1/2 | bar-list | Share per category
- `vp/se-profile/overview/attendance` | Attendance | full | month-calendar | This month
- `vp/se-profile/overview/cm-actions` | (CM)'s actions on (SE) | full | list | What the CM did about this SE

Tab Today: `vp/se-profile/today`

- `vp/se-profile/today/kpi-row` | (untitled) | full | kpi-card | Today's figures
- `vp/se-profile/today/day` | Where the day went | full | split-bar, stat-tile ×4 | Time per activity
- `vp/se-profile/today/journey` | Today's journey | 1/2 | list | Stops so far
- `vp/se-profile/today/now` | Where now | 1/2 | map | Position and next stop

Tab Beat plan: `vp/se-profile/beat`

- `vp/se-profile/beat/kpi-row` | (untitled) | full | kpi-card | Plan figures
- `vp/se-profile/beat/plan` | Today's beat | full | day picker, full-table | Stops and why the AI planned them
- `vp/se-profile/beat/next-days` | Next 7 days | 1/2 | bar-chart | Visits planned per day
- `vp/se-profile/beat/ai-changes` | What the AI changed this week | 1/2 | list | Changes to the plan

Tab Visits, calls & orders: `vp/se-profile/visits-orders`

- `vp/se-profile/visits-orders/kpi-row` | (untitled) | full | kpi-card | Visit, call and order figures
- `vp/se-profile/visits-orders/sources` | How the orders came in | 1/2 | donut | By source
- `vp/se-profile/visits-orders/calls` | Call summaries | 1/2 | list | Latest calls
- `vp/se-profile/visits-orders/log` | Visits and calls | full | full-table | Every visit and call

Tab Customer book: `vp/se-profile/customers`

- `vp/se-profile/customers/kpi-row` | (untitled) | full | kpi-card | Customer figures
- `vp/se-profile/customers/table` | (SE)'s customers | full | full-table | This SE's customers

### VP / Customers

page: `vp/customers` · data: own · header: period-switch (Today, Week, Month), place-filters
opens: Assign an SE, reassignment history side-panel

- `vp/customers/kpi-row` | (untitled) | full | kpi-card ×6 | Total customers, New customers, Unique customers, Reactivated, At risk, Customers per SE
- `vp/customers/lifecycle` | Customer lifecycle | full | split-bar | Customers by stage
- `vp/customers/signals` | Customer signals | full | ai-list | Overview tab only. Hidden when empty
- `vp/customers/leak` | (untitled) | full | ai-strip | Cluster losing customers fastest. Hidden when empty

Tab Overview: `vp/customers/overview`

- `vp/customers/overview/opportunities` | Customer opportunities | full | ai-card | Customer recovery, First-order conversion, Partnr brand opportunity
- `vp/customers/overview/missed` | High-value customers missed | full | attention-card, 3 cards | One per CM. Hidden when empty
- `vp/customers/overview/pipeline` | New customer pipeline | full | bar-list, stat-tile ×3, ai-strip | From added to first order
- `vp/customers/overview/map` | Customer map | full | map or short-table, donut | India, with a side panel
- `vp/customers/overview/base-change` | Customer base change | full | bar-list, donut, ai-strip | New, came back, gone quiet
- `vp/customers/overview/by-territory` | Customer base by territory | full | full-table | By cluster, city or dark store

Tab Customer book: `vp/customers/book`

- `vp/customers/book/needs-attention` | Needs your attention | full | attention-card, list | SE changes the CMs asked for, with Approve and Reject. Hidden when empty
- `vp/customers/book/table` | All customers | full | full-table, switch | All, Reassignment, New customers
- `vp/customers/book/backlog` | Reassignment backlog | full | short-table | Only when the switch is on Reassignment

### VP / Customer profile

page: `vp/customer-profile` (opened from Customers) · data: shared · header: breadcrumb

- `vp/customer-profile/banner` | the shop's name | full | card | Badges, SE, dark store

Tab Overview: `vp/customer-profile/overview`

- `vp/customer-profile/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Sales figures
- `vp/customer-profile/overview/ai-insight` | AI customer intelligence | full | ai-card | What to know about this customer
- `vp/customer-profile/overview/trend` | Purchase trend | 3/5 | bar-chart | GMV by week
- `vp/customer-profile/overview/mix` | Category & brand contribution | 2/5 | bar-list ×2 | Categories, Brands
- `vp/customer-profile/overview/coverage` | SE coverage & follow-up | full | stat-tile | Last and next visit
- `vp/customer-profile/overview/facts` | Customer profile | full | 3 inner cards | Shop & contact, KYC & verification, SE ownership
- `vp/customer-profile/overview/skus` | Top SKUs bought | full | short-table | Units, value, share of spend

Tab History & activity: `vp/customer-profile/history`

- `vp/customer-profile/history/visits` | Visits and calls | 1/2 | list | Past contact
- `vp/customer-profile/history/next` | Next steps | 1/2 | list | What is due

### VP / Products & Brands

page: `vp/products` · data: own · header: period-switch (Today, Week, Month), place-filters
opens: Flag stock to supply, side-panels for stock-outs and for categories behind on Partnr share

- `vp/products/kpi-row` | (untitled) | full | kpi-card ×4 | Retail GMV, Partnr GMV, Lost demand, Suggestions ordered

Tab Overview: `vp/products/overview`

- `vp/products/overview/movers` | Biggest movers by sales change | full | ai-card, rows | 3 products with a button each
- `vp/products/overview/by-category` | Sales by category | 1/2 | donut | Share per category
- `vp/products/overview/brand-share` | Brand share by category | 1/2 | bar-list, filter-dropdown | Brands in one category
- `vp/products/overview/lost-demand` | Lost demand | full | ai-list | Sales lost to stock-outs
- `vp/products/overview/by-territory` | Sales by territory | 1/2 | bar-list, switch | Against target
- `vp/products/overview/share-by-territory` | Partnr share by territory | 1/2 | bar-list, switch | Against the share target
- `vp/products/overview/share-trend` | Partnr share trend | 1/2 | line-chart | By week, with target
- `vp/products/overview/sellers` | Best and worst sellers | 1/2 | product-row, switch | Most sold, least sold

Tab All products: `vp/products/all`

- `vp/products/all/categories` | Categories | 1/3 | tree | Category tree that filters the table
- `vp/products/all/table` | All products | 2/3 | full-table | Every product

Tab Pitch & availability: `vp/products/pitch`

- `vp/products/pitch/funnel` | Pitch funnel | 1/2 | funnel | Suggested, pitched, ordered
- `vp/products/pitch/conversion` | SKUs by pitch conversion | 1/2 | product-row, switch | Best converting, rarely ordered
- `vp/products/pitch/by-cm` | Pitching by CM team | 1/2 | bar-list | Against India
- `vp/products/pitch/lost-by-product` | Lost demand by product | 1/2 | bar-list | Value lost per product
- `vp/products/pitch/cancellations` | Cancellations by reason | 1/2 | stat-tile ×3, bar-list | Cancelled, rate, value lost
- `vp/products/pitch/returns` | Returns and warranty claims | 1/2 | bar-list, switch | Per product

### VP / One product

page: `vp/product-detail` (opened from Products) · data: own · header: breadcrumb, place-filters, Create campaign button

- `vp/product-detail/kpi-row` | (untitled) | full | kpi-card ×4 | Sales, Buyers, Orders, Ran out
- `vp/product-detail/ai-note` | (untitled) | full | ai-strip | What changed and why
- `vp/product-detail/trend` | Sales trend | full | line-chart | Sales by week
- `vp/product-detail/by-territory` | Sales by territory | 1/2 | bar-list, switch | Cluster, city or dark store
- `vp/product-detail/together` | Bought together | 1/2 | list | Products in the same orders

### VP / Orders

page: `vp/orders` · data: own on Overview and Order log, shared on the other two tabs · header: place-filters, Last 7 / Last 30 days switch

Tab Overview: `vp/orders/overview`

- `vp/orders/overview/kpi-row` | (untitled) | full | kpi-card ×6 | Orders, Cancelled, Returns, Not delivered, Value lost, Order bursts
- `vp/orders/overview/insights` | Order insights | full | ai-list | Main findings. Hidden when empty
- `vp/orders/overview/per-day` | Orders a day | 3/5 | line-chart | Orders per day
- `vp/orders/overview/placed-by-se` | Placed by the SE | 2/5 | bar-list | Share per cluster
- `vp/orders/overview/health` | Order health by cluster | full | full-table | Cancelled, returned, not delivered

Tab Needs attention: `vp/orders/attention`

- `vp/orders/attention/kpi-row` | (untitled) | full | kpi-card ×4 | Order bursts, Large cancellations, Issues open past 24 h, Stuck orders
- `vp/orders/attention/cases` | Needs your attention | full | attention-card, list | Cases and the CM to ask

Tab Cancellations and returns: `vp/orders/cancellations`

- `vp/orders/cancellations/kpi-row` | (untitled) | full | kpi-card ×6 | Cancelled orders, Value lost, Won back, Returns, Warranty claims, Pickups pending
- `vp/orders/cancellations/cancel-reasons` | Why orders were cancelled | 1/2 | bar-list | Orders per reason
- `vp/orders/cancellations/return-reasons` | Why orders came back | 1/2 | bar-list | Orders per reason
- `vp/orders/cancellations/by-cluster` | By cluster | full | full-table | Problems per cluster

Tab Order log: `vp/orders/log`

- `vp/orders/log/table` | Orders | full | full-table | Every order

### VP / One order

page: `vp/order-detail` (opened from Orders) · data: shared · header: breadcrumb

- `vp/order-detail/kpi-row` | (untitled) | full | kpi-card ×4 | Order value, Placed, Placed by, Counts in retail GMV
- `vp/order-detail/items` | Items | 3/5 | short-table | Products and value
- `vp/order-detail/timeline` | Timeline | 2/5 | list | Steps so far
- `vp/order-detail/owner` | Customer and owner | full | card | Customer, dark store, cluster, SE

### VP / Beat plans

page: `vp/beat-plans` · data: own on Beat plans, shared on Field activity · header: period-switch (Today, Week, Month), place-filters, Beat plan calendar button
opens: Beat plan calendar, the SEs or clusters behind one issue

Tab Beat plans: `vp/beat-plans/plans`

- `vp/beat-plans/plans/kpi-row` | (untitled) | full | kpi-card ×4 | Sales from beats, New customers, Plan adherence, Visits per SE a day
- `vp/beat-plans/plans/ai-note` | (untitled) | full | ai-strip | The weakest cluster and why
- `vp/beat-plans/plans/needs-attention` | Needs your attention | full | attention-card, switch, short-table | All, Clusters, SEs
- `vp/beat-plans/plans/by-cluster` | Beat plans by cluster | full | full-table | By cluster, city or dark store
- `vp/beat-plans/plans/plan-and-pace` | Plan followed and pace by cluster | 3/5 | progress-bar ×2 per row | Planned visits done, month pace
- `vp/beat-plans/plans/insights` | Beat plan insights | 2/5 | ai-list | One line per cluster
- `vp/beat-plans/plans/funnel` | Planned-visit funnel | 1/2 | funnel, switch | Planned, visited, ordered
- `vp/beat-plans/plans/trend` | Weekly plan trend | 1/2 | line-chart, switch | Planned visits done, month pace
- `vp/beat-plans/plans/visit-spread` | SEs by visits a day | 3/5 | stacked-bars | SEs per visit band, by cluster
- `vp/beat-plans/plans/weekly-orders` | Weekly orders from beats | 2/5 | bar-chart | Last 6 weeks

Tab Field activity: `vp/beat-plans/field`

- `vp/beat-plans/field/kpi-row` | (untitled) | full | kpi-card ×5 | On field now, Not checked in, Behind schedule, Idle 2 h+, Nudged by CM
- `vp/beat-plans/field/activity` | Field activity | full | list, map; or full-table | Live by cluster, city or dark store

### VP / One cluster's beat plans

page: `vp/cluster-beat-plans` (opened from Beat plans) · data: own · header: breadcrumb, period-switch

- `vp/cluster-beat-plans/kpi-row` | (untitled) | full | kpi-card ×4 | The same four as Beat plans
- `vp/cluster-beat-plans/by-place` | Beat plans by city | full | full-table | By city or dark store
- `vp/cluster-beat-plans/flagged-ses` | Flagged SEs | full | full-table | SEs with a problem, with Nudge

### VP / Visits & calls

page: `vp/visits-calls` · data: own · header: period-switch (Today, Week, Month), place-filters
opens: one issue, one visit or call, one checklist step

Tab Overview: `vp/visits-calls/overview`

- `vp/visits-calls/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Visits that got an order, Calls that got an order, Planned calls made, Orders likely missed
- `vp/visits-calls/overview/ai-note` | (untitled) | full | ai-strip | The main reason orders were missed
- `vp/visits-calls/overview/needs-attention` | Needs your attention | full | attention-card, switch, short-table | All, Patterns, CMs not acting, Orders lost
- `vp/visits-calls/overview/by-cm` | Visits and calls by CM | full | full-table | Conversion, risk, complaints

Tab Visit log: `vp/visits-calls/visits`

- `vp/visits-calls/visits/checklist` | Visit checklist | 1/2 | bar-list | How often each step was done
- `vp/visits-calls/visits/pitched` | Products pitched | 1/2 | bar-list, switch | By category or CM
- `vp/visits-calls/visits/promises` | Promises and follow-ups by CM | 1/2 | bar-list | Promises kept
- `vp/visits-calls/visits/conversion` | Visit to order conversion by CM | 1/2 | bar-list | Share with an order
- `vp/visits-calls/visits/log` | Visit log | full | full-table | Every visit

Tab Call log: `vp/visits-calls/calls`

- `vp/visits-calls/calls/checklist` | Call checklist | 1/2 | bar-list | How often each step was done
- `vp/visits-calls/calls/pitched` | Products pitched | 1/2 | bar-list, switch | By category or CM
- `vp/visits-calls/calls/promises` | Promises and follow-ups by CM | 1/2 | bar-list | Promises kept
- `vp/visits-calls/calls/conversion` | Call to order conversion by CM | 1/2 | bar-list | Share with an order
- `vp/visits-calls/calls/log` | Call log | full | full-table | Every call

### VP / Nudges

page: `vp/nudges` · data: own · header: period-switch, place-filters, send button (Nudges); Set a new parameter button (Rules)
opens: Set a new parameter, edit or delete a rule, one nudge, a conversation

Tab Nudges: `vp/nudges/nudges`

- `vp/nudges/nudges/kpi-row` | (untitled) | full | kpi-card ×4 | Nudges sent, Opened by the SE, Not opened by CMs, Fixed by the SE
- `vp/nudges/nudges/ai-note` | (untitled) | full | ai-strip | The rule that works least. Hidden when empty
- `vp/nudges/nudges/needs-attention` | Needs your attention | full | attention-card, list | One row per issue
- `vp/nudges/nudges/replies` | Recent replies | 1/2 | list | Newest answers
- `vp/nudges/nudges/suggestions` | Suggested nudges | 1/2 | ai-card, rows | Ready to send
- `vp/nudges/nudges/log` | Nudge log | full | full-table | Every nudge

Tab Rules and parameters: `vp/nudges/rules`

- `vp/nudges/rules/to-ses` | Nudges to SEs | full | short-table | Rules for SEs
- `vp/nudges/rules/to-cms` | Nudges to CMs | full | short-table | Rules for CMs

### VP / Campaigns

page: `vp/campaigns` · data: own on Campaigns, shared on the other two tabs · header: place-filters, period-switch, Create campaign button
opens: approve or reject a request, confirm a change

Tab Campaigns: `vp/campaigns/campaigns`

- `vp/campaigns/campaigns/levers` | Campaigns, Focus days | full | ai-strip ×2, side by side | Whether each is working
- `vp/campaigns/campaigns/kpi-row` | (untitled) | full | kpi-card ×4 | Campaign budget, Spent so far, GMV from campaign orders, Live campaigns on pace
- `vp/campaigns/campaigns/results` | Campaign results | full | ai-list | Furthest from their pace. Hidden when empty
- `vp/campaigns/campaigns/table` | Campaigns | full | full-table | Every campaign
- `vp/campaigns/campaigns/calendar` | Campaign calendar | full | bars across the month | Live and scheduled. Hidden when empty

Tab Sales impact: `vp/campaigns/sales`

- `vp/campaigns/sales/kpi-row` | (untitled) | full | kpi-card ×4 | Campaign sales, Return per ₹1, Live campaigns on pace, Shops ordering
- `vp/campaigns/sales/ai-note` | (untitled) | full | ai-strip | Best and worst campaign
- `vp/campaigns/sales/table` | Campaigns this month | full | full-table | Sales per campaign
- `vp/campaigns/sales/by-cluster` | Campaign sales by cluster | 1/2 | bar-list | Sales per cluster
- `vp/campaigns/sales/steps` | From targeted to ordering | 1/2 | bar-chart | Shops at each step

Tab CM requests: `vp/campaigns/requests`

- `vp/campaigns/requests/kpi-row` | (untitled) | full | kpi-card ×3 | Waiting for you, Budget left, Return per ₹1
- `vp/campaigns/requests/cards` | the campaign's name | full | decision-card, ai-strip | One card per request, with Approve and Reject

### VP / One campaign

page: `vp/campaign-detail` (opened from Campaigns) · data: shared · header: breadcrumb, campaign buttons

- `vp/campaign-detail/kpi-row` | (untitled) | full | kpi-card ×4 | Progress against goal, Spent, Sales on campaign orders, Return per ₹1
- `vp/campaign-detail/ai-note` | (untitled) | full | ai-strip | What to do next
- `vp/campaign-detail/progress` | Progress against goal | 3/5 | line-chart | Result against expected
- `vp/campaign-detail/funnel` | Funnel | 2/5 | progress-bar per step | Targeted, reached, ordered
- `vp/campaign-detail/by-cluster` | By cluster | full | full-table | Progress per cluster
- `vp/campaign-detail/setup` | Setup | 3/5 | card | Goal, audience, offer, dates, budget
- `vp/campaign-detail/activity` | Activity | 2/5 | list | Changes to the campaign

### VP / Create campaign

page: `vp/campaign-form` · a form with 5 steps: goal, audience, offer, target and budget, review

- `vp/campaign-form/steps` | (untitled) | full | step list | Where you are
- `vp/campaign-form/form` | the step's name | full | card, form fields | One step at a time

### VP / Targets & Allocation

page: `vp/targets` · data: own · header: place-filters, Set (month) targets button; Day / Week / Month switch beside the tabs
opens: Set (month) targets, target details

Tab Overview: `vp/targets/overview`

- `vp/targets/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Retail GMV, Partnr GMV, New customers, Unique customers
- `vp/targets/overview/insights` | Target insights | full | ai-list | Main findings
- `vp/targets/overview/needs-attention` | Needs your attention | full | attention-card, list | 3 at first, then more
- `vp/targets/overview/health` | Target health | full | split-bar ×4 | Too hard, about right or too easy
- `vp/targets/overview/coverage` | Target coverage | full | half-circle gauge, progress-bar | SEs who have been sent their targets
- `vp/targets/overview/hit-rate` | Hit rate by month | 1/2 | line-chart, switch | SEs who hit each target
- `vp/targets/overview/ask-vs-result` | Ask vs result | 1/2 | scatter chart | One dot per cluster
- `vp/targets/overview/requests` | Target change requests | full | list | From CMs, with Approve and Reject. Hidden when empty
- `vp/targets/overview/cohort-gates` | Cohort gates | full | 4 cards | Weekly and monthly gate per cohort
- `vp/targets/overview/next-month` | (next month) targets | full | 4 cards | This month against next

Tab All targets: `vp/targets/all`

- `vp/targets/all/table` | All targets | full | full-table or cards, switch ×2 | By cluster, city, dark store or SE; published or draft
- `vp/targets/all/versions` | Version history | full | short-table | Published versions

### VP / Upload targets

page: `vp/target-upload` · a form with 5 steps: template, upload, validate, preview, publish

- `vp/target-upload/steps` | (untitled) | full | step list | Where you are
- `vp/target-upload/form` | the step's name | full | card, form fields | One step at a time

### VP / Incentives & Payouts

page: `vp/incentives` · data: own · header: place-filters, New incentive program button
opens: new or edit incentive program, Review scheme, scheme details, one cluster's gate, nudge the SEs at risk

Tab Overview: `vp/incentives/overview`

- `vp/incentives/overview/kpi-row` | (untitled) | full | kpi-card ×4 | Earned in the month, Weekly gate open, Earnings at risk, Live schemes
- `vp/incentives/overview/insights` | Incentive insights | full | ai-list | Main findings. Hidden when empty
- `vp/incentives/overview/decisions` | Needs your decision | full | attention-card, list | Disputes and schemes, with Review
- `vp/incentives/overview/gate-by-cluster` | Monthly gate by cluster | 1/2 | split-bar per row | SEs at risk per cluster
- `vp/incentives/overview/by-target` | Earned by target | 1/2 | bar-list | Paid per target
- `vp/incentives/overview/ses-at-risk` | SEs at risk of losing incentives | full | full-table | With Nudge all
- `vp/incentives/overview/schemes` | Schemes | full | cards, 3 per row, switch ×2 | Published and draft schemes

Tab Payouts: `vp/incentives/payouts`

- `vp/incentives/payouts/kpi-row` | (untitled) | full | kpi-card ×4 | Confirmed so far, Due next month, Fair-workday cuts, Open payout disputes
- `vp/incentives/payouts/ai-note` | (untitled) | full | ai-strip | How much is held. Hidden when empty
- `vp/incentives/payouts/disputes` | Payout disputes | full | full-table | Every dispute
- `vp/incentives/payouts/schedule` | Payout schedule | full | progress-bar, list | What each week adds
- `vp/incentives/payouts/by-cm` | Earnings by CM | full | full-table | Per CM
- `vp/incentives/payouts/by-se` | Earnings by SE | full | full-table | Per SE

### VP / One incentive program

page: `vp/program-detail` (opened from Incentives) · data: shared · header: breadcrumb

- `vp/program-detail/kpi-row` | (untitled) | full | kpi-card ×4 | Status, Payout this month, SEs earning, Result
- `vp/program-detail/rules` | Rules | full | card | How it pays, with Edit and Launch
- `vp/program-detail/result` | Result since launch | full | kpi-card ×4 | Before launch, Now, Change, Cost per extra unit
- `vp/program-detail/earners` | Earners by cluster | full | short-table | Who earns
- `vp/program-detail/history` | History | full | list | Changes to the program

### VP / Payout dispute

page: `vp/dispute-detail` (opened from Incentives) · data: shared · header: breadcrumb

- `vp/dispute-detail/summary` | the dispute's number and SE | full | kpi-card ×4 | Amount in question, Cluster, Waiting, CM view
- `vp/dispute-detail/claim` | Claim | full | card | The claim and its evidence
- `vp/dispute-detail/decision` | Decision | full | card | Accept or reject

### VP / Action Centre

page: `vp/action-centre` · data: own, per tab · header: place-filters, period-switch
opens: Reject request

- `vp/action-centre/kpi-row` | (untitled) | full | kpi-card ×4 | Approvals waiting, Open escalations, Waiting on CMs, Interventions working
- `vp/action-centre/approvals` | tab Approvals | full | decision-card list | Approve, Reject, Request changes
- `vp/action-centre/escalations` | tab Escalations | full | decision-card list | Accept, reject, assign or resolve
- `vp/action-centre/requests` | tab Requests to CMs | full | decision-card list | Remind, or follow up with an action
- `vp/action-centre/interventions` | tab Interventions | full | short-table | Actions, with the figure before and now
- `vp/action-centre/history` | tab History | full | list | Everything decided

Tab CM discipline: `vp/action-centre/discipline`

- `vp/action-centre/discipline/kpi-row` | (untitled) | full | kpi-card ×4 | Discipline figures
- `vp/action-centre/discipline/table` | CM discipline | full | short-table | Per CM
- `vp/action-centre/discipline/needs-attention` | Needs your attention | full | decision-card list | Lapses to review
- `vp/action-centre/discipline/call-assist` | Call-assist adoption | full | card | Use of call-assist per CM

Tab CM stand-in: `vp/action-centre/stand-in`

- `vp/action-centre/stand-in/assign` | Assign a stand-in | full | card, form fields | Who covers for whom, and when
- `vp/action-centre/stand-in/active` | Active stand-ins | full | short-table | Running now
- `vp/action-centre/stand-in/log` | Log | full | short-table | Past stand-ins

### VP / Reports & MIS

page: `vp/reports` · data: own, per tab · header: place-filters on Report library, Executive review and Requests to CMs; period-switch on Report library
opens: generate a report, schedule a report, report preview

- `vp/reports/library` | tab Report library | full | cards, 3 per row | 10 reports, each with Generate
- `vp/reports/requests` | tab Requests to CMs: Reports requested from CMs | full | list | What was asked for
- `vp/reports/health` | tab Data health | full | short-table ×4 | Missing or delayed feeds, Unmapped records, Dark-store counts, Missing baselines
- `vp/reports/saved` | tab Saved & scheduled | full | short-table | Saved reports and next run
- `vp/reports/exports` | tab Export history | full | short-table | Reports made

Tab Executive review: `vp/reports/review`

- `vp/reports/review/this-week` | This week | full | stat-tile | This week's figures
- `vp/reports/review/before-after` | Before and after | full | short-table | What was tried and what it changed
- `vp/reports/review/trend` | Weekly trend | full | line-chart, short-table | GMV and orders per SE
- `vp/reports/review/weekly` | Weekly summary | full | card | Last week in words
- `vp/reports/review/monthly` | Monthly executive summary | full | card | Last month in words

### VP / Settings

page: `vp/settings` · data: own
opens: edit contact

- `vp/settings/account/profile` | the VP's name | full | card | Tab My account
- `vp/settings/account/defaults` | Dashboard defaults | full | form rows | Tab My account
- `vp/settings/account/security` | Security | full | card | Tab My account
- `vp/settings/access` | Access rights | full | short-table | What a CM can do, and who approves
- `vp/settings/campaign-permissions` | Campaign permissions | full | short-table | Who can do each campaign step

### Not built yet

These exist only as placeholders, so there is no block to move. If the wireframe covers them, tag the blocks `new/...`.

- `cm/communications` and `vp/communications`: the sidebar link opens a "coming soon" page.
- `sign-in`: a plain stand-in screen. It has never been designed.
- `vp/settings`, five more tabs: Business rules, Config approvals, Rule audit, CM health model, SE health model.

## 6. Names that clash

If the designer uses one of these names without a page, ask which one they mean.

- **Needs your attention** (17):
  - CM: `cm/overview/needs-attention`, `cm/my-team/needs-attention`, `cm/se-profile/today/needs-attention`, `cm/beat-plans/today/needs-attention`, `cm/visits-calls/review/table`, `cm/sales-analytics/overview/needs-attention`, `cm/incentives/overview/needs-attention`, `cm/orders/needs-attention`
  - VP: `vp/command-centre/needs-attention`, `vp/team/overview/needs-attention`, `vp/customers/book/needs-attention`, `vp/orders/attention/cases`, `vp/beat-plans/plans/needs-attention`, `vp/visits-calls/overview/needs-attention`, `vp/nudges/nudges/needs-attention`, `vp/targets/overview/needs-attention`, `vp/action-centre/discipline/needs-attention`
- **Field activity:** `cm/overview/field-activity` (gauge), `cm/live-tracking/field-activity` (map), `cm/dark-store/field-activity` (KPI cards), `vp/beat-plans/field/activity` (map or table)
- **All SEs:** `cm/my-team/all-ses/table`, `cm/products/overview/ses`, `vp/team/all/ses`
- **Targets:** `cm/se-profile/overview/targets`, `vp/se-profile/overview/targets`, `vp/cm-profile/overview/targets`, `vp/territory/targets`. Also the page Targets & Allocation on both dashboards
- **Sales by territory:** `cm/sales-analytics/overview/territory`, `vp/products/overview/by-territory`, `vp/product-detail/by-territory`
- **Performance by cluster:** `vp/command-centre/by-cluster`, `vp/sales-analytics/overview/by-cluster`
- **Category mix:** `cm/products/overview/category-mix` (the team), `cm/se-profile/overview/categories` and `vp/se-profile/overview/categories` (one SE)
- **Target change requests:** `cm/targets/allocation/requests` (sent), `vp/targets/overview/requests` (to approve)
- **Quick actions:** the `top-bar` menu on every page, the menu in the `cm/action-centre` header, `vp/command-centre/quick-actions`
- **KPI row:** on almost every page. Always use the ID

The dashboard also uses different words for the same thing. If the designer wants to settle on one, log it as `RENAME`:

- customer, mechanic, shop
- on pace, on track
- MTD, Month
- High priority is red on some pages and amber on others

## 7. Glossary

- **SE:** Sales Executive. Visits and calls customers.
- **CM:** Cluster Manager. Runs a team of SEs.
- **Cluster:** a CM's area. It has cities, and each city has dark stores.
- **Dark store:** a local warehouse that serves nearby customers. Each SE belongs to one.
- **Customer:** a garage or mechanic's shop that buys from Partnr.
- **GMV:** the value of orders placed.
- **Retail GMV:** GMV without very large key-account orders.
- **Partnr GMV:** GMV of Partnr's own brand.
- **Beat plan:** an SE's list of visits and calls for the day, planned by AI.
- **Nudge:** a short message asking an SE or a CM to act.
- **Pace:** how a figure compares with where it should be by today.
- **Cohort:** a group of SEs with the same kind of target: Blue, Green, Orange, Yellow.
- **Gate:** a minimum an SE must reach before incentives are paid.
- **Fair workday:** a day on which an SE did enough work to count. The exact rule is still being confirmed.
- **Reactivated:** a customer who had stopped ordering and has ordered again.
- **KYC:** checking a customer's identity documents.
- **L, Cr, K:** lakh (100,000), crore (10,000,000), thousand. Money is in rupees (₹).
