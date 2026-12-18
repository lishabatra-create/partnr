# Infographics, colour and the pre-lock review

1 Dec 2026. Part 1 is the infographic and colour plan: what good dashboards do, what we have today, and what we change once Figma is back. Part 2 is everything you need to review before we lock the dashboard.

---

# Part 1 · Infographics and colour

## 1.1 What good dashboard systems do

- **One brand colour for one measure, a neutral for "less important".** Atlassian's chart tokens use one brand colour by default and a neutral for data that should step back. Categorical colours are used in a fixed order and only for genuinely different things. ([Atlassian](https://atlassian.design/foundations/color/data-visualization-color))
- **Three palette kinds, never mixed.**
  - Categorical: different things with no order.
  - Sequential: one hue, light to dark, for "how much".
  - Alert: red, orange, green for status only.

  Gradients are not used to show meaning. ([Carbon](https://carbondesignsystem.com/data-visualization/color-palettes/), [IBM data viz basics](https://www.ibm.com/design/language/data-visualization/design/basics/))
- **Status colours mean the same thing everywhere,** and every chart that judges something uses the same success, warning and danger set. ([Atlassian](https://atlassian.design/foundations/color/data-visualization-color))
- **Bullet bars beat gauges.** A bar with a target tick says more in less space than a semicircle, starts at zero and reads faster. Gauges waste space and draw attention with colour even when nothing is wrong. ([Tableau on bullet graphs](https://www.tableau.com/blog/bullet-graphs-beat-gauge-charts), [Bullet graph](https://en.wikipedia.org/wiki/Bullet_graph), [thoughtbot on dials](https://thoughtbot.com/blog/lets-talk-about-dials))
- **Never colour alone.** Every colour is backed by a label, a legend or a marker shape. ([Atlassian](https://atlassian.design/foundations/color/data-visualization-color))

## 1.2 Every infographic in the app today

I crawled every page and tab (pop-ups and drawers excluded) and read the real colours, fills, corners and heights.

| # | Infographic | Where | How it is drawn today | What is wrong |
|---|---|---|---|---|
| 1 | **Semicircle gauge**, 4 styles | Overview · Field activity (50 ticks, two blues) · SE profile · Health score (smooth arc, peach gradient, knob, 0 / 100 labels) · SE profile · Target achievement (smooth arc, blue gradient) · old team page (small gauge, concentric bands) | Four different drawings | Same component drawn four ways |
| 2 | **Progress bar** | KPI cards (Targets), drives, campaigns, checklists, conversion by SE, live campaigns, beat execution, territory, SE earnings | Heights **6, 8, 12, 15** px; corners **0, 1, 2, 4, 50%**; fills: blue gradient, green / orange / red gradients, near-black `#111a33`, grey `#6d7794`, `#33405e` | 4 heights, 5 corner sizes, 6 fill colours for one component |
| 3 | **Bullet (progress + expected tick)** | Targets KPI cards, drives, campaigns | Same bar plus a 2px tick, sometimes a grey `#8a96b3` tick, sometimes ink | Exists, but isn't named or used consistently |
| 4 | **Split bar** | Team health, Customer base, Team composition, Beat status, Campaigns by status, Nudge outcomes, Ordering customers, Gate status by cohort | Heights **8, 12, 28, 30**; colours mix status, blues and cohort colours in one bar (Customer base: blue + orange + grey) | Status and "parts of a total" mixed; 4 heights |
| 5 | **Capsule columns** | Overview · What's selling, Beat · Weekly orders, Beat · Avg sales by plan, Products · Daily sales | Rounded 50% tops; blue + light (Overview), gradient (Beat), stacked categorical (Products) | Same chart, 3 treatments |
| 6 | **Column chart (SVG)** | Orders · SE-assisted vs self-placed | Navy + mid + light, 4px tops | Navy as the main colour; different from capsules |
| 7 | **Target vs achieved columns** | Targets · Sales target by week | Grey target, status achieved, **hatched pattern** for weeks not started | Hatching is a third fill style |
| 8 | **Line chart** | Team · Team GMV, Pace over time, Sales vs target; Targets · Daily progression; Orders · Order trend; Analytics · Month outlook | **Navy `#163a7f`** actual, mid `#5b80d0` comparison, gradient area | Navy as primary; comparison blue too close to the actual line |
| 9 | **Donut** | Incentives · Earnings composition; Orders · Cancellation reasons | Blues (after the last change) | Cancellation reasons are categories, not parts of one headline total; a list reads better |
| 10 | **Ranked bars** | Products · Partnr by dark store | Gradient bars with a grey target tick | Gradient; no system ranked list in use |
| 11 | **Heatmap table** | Products · Sales by location | Red / green tints with arrows | Good; the reference for heatmaps |
| 12 | **Map** | Customers · Coverage; Beat · Today's execution; Team · Live availability | Bubbles `#2f55a8`, district shades of their own | Map blue not on the scale |
| 13 | **Podium** | Overview · Top earners | Gold / silver / bronze | One-off style; gold not in any palette |
| 14 | **Stat tiles** | Overview Field activity, Analytics, Orders, Settings | 4 different tile styles | See the stat tile component (D10) |
| 15 | **Sparkline / trend arrow** | KPI change arrows | Arrow + % | Fine; keep |
| 16 | **Tick strip** (36 ticks, filled to the value, expected-by-now tick) | Overview KPI cards, Products KPI cards, Campaigns KPI cards | Rows of small ticks in blue | Missed in the first crawl (1 Dec user). A second way of drawing progress next to the bar |
| 17 | **Stacked columns by group** | Incentives · Gate status by cohort (counts per gate on top, a column per cohort, gate states stacked) | Status colours, number on top, axis on the left | Missed in the first crawl. The version you chose (1 Dec) |
| 18 | **Funnel** | Campaigns · Customers in live campaigns (Targeted → Contacted → Converted); Orders · visit and call funnels | Stepped bars with the share of the step before | Missed in the first crawl. Not in the chart list |
| 19 | **Bubble matrix** (x = beat adherence, y = conversion, bubble = GMV, quadrant lines at the team values) | Orders · SE Adherence and Conversion | Blue bubbles in four shades by quadrant | Missed in the first crawl. Quadrant shades are a fifth use of blue |
| 20 | **Sparkline with comparison** (dashed last period, "now" dot) | My Team · SE rows and SE profile | Small line, navy | Missed in the first crawl. Navy line |
| 21 | **Day playback bar** (an SE's day: check-in, visits, idle, now marker) | Beat Plans · SE tracking; beat plan page | Segments by visit state on a time axis | Missed in the first crawl |
| 22 | **Segment bar** (schedule segments per SE) | Beat Plans · Execution | Small coloured segments | Missed in the first crawl |
| 23 | **Bar list with values** | Visits & Calls · Products pitched; Products · Category mix, Brand mix, Partnr share; Orders · Order status | Horizontal bars, mixed blues and greys, different heights | Missed in the first crawl. Same job as the ranked bar list |
| 24 | **Health by parameter** (meter rows) | My Team · Territory summary · Team health by parameter | Rows of meters, worst first | Missed in the first crawl |
| 25 | **Goal strip** (visit goals with counts) | Visits & Calls · Most missed goals | Icon tiles with counts | Missed in the first crawl. A stat-tile variant |

**The colours used as "primary" in charts today:**
- `#5b80d0`
- `#163a7f` (navy)
- `#3d63b8`
- `#2f55a8`
- `#2450a3`
- `#111a33` (near-black)
- `#6d7794` (grey)

**Seven primaries.** This is the inconsistency you're seeing.

## 1.3 The fix: one job, one chart, one look

### Rules for every infographic

- **One primary: `#3d63b8`.**
  - **Light partner:** `#9db7ec` for a second series or last period.
  - **Track:** `#e8edf5` for "remaining".
  - **Navy:** no longer used in charts as a colour; it only outlines a selected or hovered item.
- **Flat fills only.** No gradients on bars, columns, progress or rankings. The only fade left is the soft area under a line, at 12%.
- **One corner size: 2px.** This covers bars, progress, split bars, columns (top corners only) and ranked bars. Capsule (50%) tops go.
- **Heights:**
  - progress, bullet, split and ranked bars: 8px;
  - columns: 40% of the slot, at most 28px wide;
  - lines: 2px.
- **Status only through the 4 states** (Success, Warning, Danger, Neutral), and only when the chart judges against a pace or target. A split bar is either all states or all blues, never both.
- **Target always looks the same:**
  - a 2px ink tick on bars;
  - a dashed `#8a96b3` line on line charts;
  - a light grey `#e6e9ef` column on target-vs-achieved.

  No hatching.
- **Legend** under the chart, with markers that copy the mark. Tooltip is light (white, border, soft shadow).

### Which chart for which job (the same job always uses the same chart)

| The CM asks | One chart | Replaces today |
|---|---|---|
| How far along is X against its target or pace? | **Bullet bar** (bar + expected-by-now tick + target end) | Gauge, progress bars with or without ticks, KPI-card bars, drive and campaign bars |
| How much of something is done (no judgement)? | **Progress bar** (primary, flat) | Grey `#6d7794`, near-black and gradient bars |
| What is a total made of (2 to 4 parts)? | **Donut** for a headline total (legend below); **split bar with key** inside rows and cards | Mixed donut and split-bar treatments |
| How does each group break down by state? | **Stacked columns** (Gate status by cohort) | Split bars per cohort |
| How many drop off at each step? | **Funnel** (stepped bars, share of the step before) | Today's two funnel drawings |
| How do people sit on two measures at once? | **Bubble matrix** (team-value quadrant lines, one blue) | Four quadrant blues |
| What is the short trend of one number? | **Sparkline** (primary line, dashed comparison, "now" dot) | Navy sparklines |
| How did an SE's day unfold? | **Day playback bar** (time axis, visit states) | Today's playback and segment bars |
| Progress inside a KPI card | **One of: tick strip or bullet bar** (your call) | Ticks on Overview, Products and Campaigns; bars elsewhere |
| How do 5 or more categories compare? | **Ranked bar list** | Cancellation reasons donut, Partnr by dark store, Top earners podium |
| How did each day or week go? | **Column chart** (primary, flat, 2px tops) | Capsule columns ×3 treatments, SVG columns |
| Did each week meet its own target? | **Target vs achieved columns** (grey target, achieved in its state) | Same chart, without hatching |
| Where is the month heading (cumulative)? | **Line chart** (primary actual, dashed target, light comparison) | Navy lines |
| Where is it strong or weak (place × metric)? | **Heatmap table** (state tints + arrows) | Already right |
| Where on the map? | **Map** (4-step blue ramp, primary bubbles) | `#2f55a8` bubbles |

### Decisions for you

1. **The semicircle: the Field activity tick style everywhere** (your decision, 1 Dec). Field activity, Health score and Target achievement all use the Overview tick gauge:
   - half circle of evenly spaced rounded ticks;
   - **done ticks in one colour only:** primary blue when nothing is judged, the state colour (green / orange / red) when it is. Today's mix of light and mid blue goes;
   - remaining ticks on the light track `#e8edf5`;
   - one darker tick for "expected by now" where there is a pace;
   - number centred (Number L, "/ 100" in Muted for scores), one Meta line under it, the state word under the gauge.

   The smooth arc, the gradients and the knob on the SE profile go.
2. **Donuts: kept** (your decision, 1 Dec). One donut style for a headline total made of 2 to 4 parts (Earnings composition): total in the centre, flat primary-blue parts, the legend below with values. Cancellation reasons stays a donut too unless you say otherwise.
3. **Podium (Top earners).**
   - **Recommendation:** a ranked list, with the top 3 marked by their rank number.

## 1.4 What I'll change once Figma is back

All of this comes from your review rounds. It goes into Figma first, then into the modules.

1. **Foundations (design-system-v2.md):**
   - 9 text styles and 3 text colours, with one label style everywhere;
   - 4 states;
   - one 6px pill;
   - the data colours above;
   - 20 padding on all four sides of every card.
2. **Infographics:** one component per row of the table above, built from the rules in 1.3, with every variant (2 / 3 / 4 parts, with and without target, empty, loading).
3. **Primitives:**
   - buttons (one radius, one height), icon buttons, inputs, selects, checkbox (light blue with a navy tick), radio, toggle;
   - dropdown and its menu, tooltip (light), toast (light);
   - View All with a navy chevron.
4. **Display:**
   - KPI card (the Overview card) with its bullet bar;
   - stat tile and stat row;
   - table card (title inside, table full-bleed);
   - list row, person cell, fact tile, timeline (dot rail), empty state;
   - item card (campaigns, drives, schemes, nudges, SE cards).
5. **Patterns:**
   - Needs your attention (list, and summary + table) with even padding;
   - AI card / strip / line / KPI note / list;
   - page header on one row;
   - tabs, toolbar;
   - pop-ups S / M / L and drawers, every section in a sub-card;
   - the request form with a one-sentence approval line;
   - sidebar with a proper active item and even spacing.
6. **Module components** from the inventory: checklist card, conversation thread, map with side panel.
7. **Then the rollout,** module by module, replacing each module's copies with the components. You sign off each module, and once signed off it's frozen.

---

# Part 2 · Everything to review before we lock

## 2.1 Modules

| Module | Status (your last word, or mine) | What's left to review |
|---|---|---|
| Overview | Almost done (24 Nov) | Gauge decision; header row; KPI subtexts; Field activity tiles; podium |
| Nudges | Almost done (24 Nov) | Rules & parameters table framed inside a card; Nudge outcomes bar colours |
| My Team | Final (24 Nov) | Team composition, Leaderboard, Coaching list against the components |
| Beat Plans & Field | Complete (24 Nov) | `tab=directory` still opens an older 3-tab version; capsule charts |
| Visits & Calls | You were going to check it after the 25 Nov publish; no feedback yet | Whole module; the 213-item Needs your attention list (narrowing pending) |
| Customers & Opportunities | Done except KPIs, subtexts and customer detail pages (partly unbuilt) | KPIs, subtexts, customer detail page, coverage map colours |
| Communications | Done (24 Nov) | Inbox and thread against the components |
| Sales Analytics | **Not reviewed** | Whole module |
| Reports & MIS | **Not reviewed**; "Reports & MIS (old)" is still in the sidebar | Whole module; remove the old page |
| Products & Brands | **Not reviewed** | Whole module; Daily sales chart; Partnr by dark store |
| Campaigns | Not reviewed since 18 Nov | Whole module; campaign cards (item card) |
| Targets & Allocation | Done 1 Dec | Your sign-off; naming of Total GMV vs Retail GMV |
| Incentives & Payouts | Done 1 Dec | Your sign-off |
| Orders & Service | A few minor changes (24 Nov) | Analysis tab charts; Order log |
| Settings | Almost done (24 Nov) | Settings sections against the form component |

## 2.2 Pop-ups and drawers

The code defines **147 pop-ups and 103 drawers**. Many belong to retired screens: the old Command Centre, old Actions, old My Team, and the VP views. 32 have nothing left that opens them.

- **To review (reachable from the CM sidebar), by module:**
  - **Overview / Actions:**
    - pop-ups: nudge, broadcast, call, message, confirm, plus the Needs attention decisions (`naDecideM`, `naEscM`, `naResM`…);
    - drawers: alert / case (`naCase`).
  - **Nudges:**
    - pop-ups: `ng3Out`, `ng3Edit`, `ng3Add`, `ng3Send`, `ng3All`, `ng3Skip`;
    - drawer: SE (`ng3SE`).
  - **My Team:**
    - pop-ups: `t2g`, `t2terr`, `t2hp`, `t2ra`, `t3hs`, `t3int`, `t3ord`, cohort (`tmCohM`), attendance (`tmAttM`);
    - drawers: territory, diagnosis and finder drawers from the old team module that the new pages still open.
  - **Beat Plans:**
    - pop-ups: `bxAichAll`, `bxFocus`, `bxPush`, `bxkDay`, `bxCal`, `b4Past`, `b4Focus`;
    - drawers: playback, `bxIss`, `bxProd`, `bxPrio`, `bxHist`, `bxJourney`.
  - **Visits & Calls:**
    - pop-ups: `vcGroup`, `vcFu`, `vcSes`, `vcInt` (visit / call detail);
    - plus the interaction steps (`ixStep`, `ixTags`, `ixResolve`, `ixExotel`, `ixCallMech`).
  - **Customers:**
    - pop-ups: `cxRe`, `cxWiz`, `cxBulk`, `cxEdit`, `cxReport`, `cxNudgeD`;
    - drawers: `cxSpocs`, `cxCell`, `cxAdv`, `cxPoolC`, `cxTransfers`, `cxCase(s)`, `cxOpps`, `cxOpp`.
  - **Communications:**
    - pop-ups: `cmNeed`, `cmNew`, `cmMembers`, `cmCallD`;
    - drawers: `cmInbox`, `cmSum`.
  - **Sales Analytics:**
    - pop-up: `saDrv`;
    - drawer: `saLoc`.
  - **Reports:** pop-ups `rqGen`, `rqBundle`, `roDl`.
  - **Products:**
    - pop-ups: `pb3Ins`, `pb3Rng`, `pb2Why`, `pb2Focus`, `pb2Ops`;
    - drawers: `pb3Cust`, `pb2Stop`, `pb2SeCust`.
  - **Campaigns:**
    - pop-ups: `campaignNew`, `cq3Focus`, `cpxInc`;
    - drawers: `cpxSes`, `cpxDefs`, `cqaCust`.
  - **Targets:**
    - pop-up: `tgReq`;
    - drawers: `tgDetail`, `tgStoreAl` (done 1 Dec).
  - **Incentives:**
    - pop-ups: `in2Prop`, `in2Wk`, `discrepancyNew`, `changeRequest`, `localInc`;
    - drawers: `in2SE` (done), `in2Scheme`, `in2Req`, `in2Ai`, `discrepancy`.
  - **Orders:**
    - pop-ups: `or2Defs`, `or2Case`, `or2EscVp`, `or2Wasted`, `or2ConvL`, `or2Ord` (order detail);
    - drawer: complaint.
  - **Settings:**
    - pop-ups: `stCovM`, `stRuleEdit`, `stDelegM`, `stContact`;
    - drawer: rule (`stRule`).
- **To delete (nothing opens them, or they're on retired screens):** 18 pop-ups and 14 drawers with no opener, for example `saveView`, `brMorning`, `brEvening`, `acSgEdit`, `spAddCall`, `spNote`, `ixNote`, `cq5Req`, `orComplaintNew`, `rqFile`, `vcCats`, `t2all`, `b2Sched`, `b2New`, `b2Ord`, `pb3Mv`, `stReqM`, `newView`, `tmAsk`, `dsTgt`, `dsAtt`, `spNudgesAll`, `spInt`, `spHist`, `cxAudit`, `cxOppD`, `cpxIv`, `in2Propose`, `t3ng`, `stHist`, `filters`. The VP views (`mod-vp` to `mod-vp7`) and the old Command Centre are not in the CM sidebar; I need your yes to remove them.
- **Every reachable pop-up and drawer** gets the v2 anatomy: sections in sub-cards, fact tiles, one primary, light toast after actions. `popups-review-1dec.md` has the per-pop-up notes from the last pass.

## 2.3 Flows that are missing or only in retired screens (from the feature list)

| Feature | Status in the list | In the app today |
|---|---|---|
| CM-06 Location fixes queue | Proposed | Only on the retired Actions and Command screens |
| CM-09 Shop (mechanic) requests queue | Locked | **Not found** |
| CM-56 Not in stock / lost demand | Proposed | Only on the retired Orders screen |
| CM-63 Planned-route map for an SE's day | Proposed | Only on the retired Beat / Team screens |
| CM-02 Evening review | Proposed | Code exists (`mod-evening`); not in the sidebar |
| CM-07 Leave queue | Confirmed by client | Shown as "on leave" only (approval is in Darwinbox), which is correct |
| CM-81 Gross margin KPI | Proposed | No margin data; needs a source |
| CM-45 Edit SE target | Proposed | Conflicts with "the CM cannot change SE targets"; your call |
| CM-74 Retail GMV | Proposed | Total GMV already excludes KAM orders, so it is retail GMV; naming decision |
| CM-84 Call SOP compliance | Proposed | Partly in Visits & Calls; to check |
| CM-85 Battery warranty claims | Proposed | In Orders (`mod-orders2`); to check |

## 2.4 Decisions waiting on you

1. Gauge: replace with a bullet bar, or keep one gauge style?
2. Donuts: drop them, or keep one style?
3. Podium: ranked list?
4. Item card: one component for campaigns, drives, schemes, nudges and SE cards?
5. Delete the 32 unreachable pop-ups and drawers, the retired Command Centre, old Actions and old team screens, and the VP views?
6. Remove "Reports & MIS (old)" from the sidebar?
7. Beat `tab=directory`: remove the old 3-tab version?
8. Visits & Calls Needs your attention: how to narrow the 213 items?
9. Total GMV → Retail GMV naming?
10. Missing flows in 2.3: which are in scope for this version?
