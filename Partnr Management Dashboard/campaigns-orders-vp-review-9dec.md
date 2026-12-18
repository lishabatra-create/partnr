# VP Campaigns and Orders: UX and UI review, 9 Dec 2026

Scope: the VP dashboard pages `#/vpcampaigns` (all three tabs), the create flow at `#/vpcampnew`, the campaign drawer, `#/vporders` and `#/vporder/:id`.

Method: the partnr-ux-review six passes, then the partnr-ui-review audit (`tools/ui-audit.js` at 1440, 1024, 768 and 390).

Sources:
- Features v1.0: VP-29 National order health, VP-31 National campaign performance, CM-51 to CM-57 Orders, CM-59 and CM-96 Campaigns.
- Memory: campaign types (18 Nov) and the VP campaign-flow reminder (7 Dec).
- Client reference data: order-burst, large-cancellation and order-issue escalations.

## Campaigns

| # | Sev | Section | Pass | Problem | Fix |
|---|---|---|---|---|---|
| C1 | Blocker | Create campaign | 6 | The audience step can pick only National or chosen clusters. It cannot target a city, a dark store, a cohort or chosen SEs. The VP campaign-flow reminder asked for all of these (7 Dec). There is also no target to promote and no save as draft. | Rebuild the wizard as five steps: Goal, Audience, Offer, Target and budget, Review. Audience covers All India, clusters, cities, dark stores, SE cohorts and chosen SEs, plus a customer group. The estimate updates live. Add Save as draft. |
| C2 | Blocker | Campaign detail | 1, 6 | A campaign opens only a narrow drawer. VP-31 asks for a funnel per campaign and per cluster, and the memory asks for SE execution and conversion gaps. There is no page to read a result, act on it or see its history. | Add a full campaign page at `#/vpcamp/:id` with: status and actions; KPIs; progress against an expected line; funnel; a by-cluster table with an execution or conversion gap and a Nudge CM action; behind-SE counts; setup; activity log. |
| C3 | Blocker | Numbers | 3 | Three status rules exist. The Campaigns table calls Ahmedabad "On pace", Sales impact calls it "Ahead", and the AI says "123% of pace". | Use one status rule (`stC`) everywhere, including Sales impact. |
| C4 | Blocker | CM requests KPI | 3 | "Return so far ₹5.1" is GMV per ₹1. The Campaigns tab shows ₹2.9, which is extra sales per ₹1. The same name carries two different numbers. | Use the one return definition (extra sales ÷ spend) and the label "Return per ₹1". |
| C5 | Major | CM requests | 1, 3 | "Waiting for you 3 · No change vs last month" compares a queue with a month, which says nothing. A request shows no audience, offer or goal, so the VP approves blind. Approve takes the asked amount as is. | Drop the comparison. Add audience, offer and goal to each request. Approve opens a modal with budget, goal and start date that the VP can edit. Decided requests stay listed. |
| C6 | Major | Sales impact table | 6 | Every row leads to `#/vpcampaigns`, the page you are on, so clicking does nothing useful. | Rows open the campaign page. |
| C7 | Major | Campaign list | 5 | There are no dates or days left, so the list cannot show what ends soon. Paused is missing from the status filter. There is no view of overlapping campaigns. | Add an Ends column ("Ends in N days"), the Paused filter, and a month timeline (Gantt) under the table. |
| C8 | Minor | Create campaign | 4 | Step 1 explains roles in a paragraph ("The VP creates national…"). | Cut it. Type follows the audience: All India is national, anything narrower is local. |
| C9 | Minor | Header | UI | The Create campaign button is 36 px tall; the system button is 32. | Not changed: header buttons are 36 px on every page to match the header dropdowns (app-wide, not this module). |

## Orders

| # | Sev | Section | Pass | Problem | Fix |
|---|---|---|---|---|---|
| O1 | Blocker | KPIs and table | 3 | Warranty claims, pickups pending and bursts are 30-day counts shown under "Last 7 days" (112 warranty claims in a week). | Scale every count to the period. |
| O2 | Blocker | Coverage | 1 | The VP has less than the CM (VP ≥ CM rule). The CM has an order log, analysis (trend, assisted vs self, by value, cancellation reasons) and order detail with a timeline. The VP has two tables. VP-29 asks for cancellations, bursts and returns by cluster and period, with a drill to the CM's orders. | Add tabs: Overview, Needs attention, Cancellations and returns, Order log. |
| O3 | Blocker | Needs attention | 1, 6 | Nothing surfaces the order escalations the client defined: order burst, large order cancelled (₹10k+), order issue unresolved after 24 h, stuck or not delivered. | Add a Needs attention tab: attention cards, one action each (Ask CM, Open order). |
| O4 | Major | Filters | 2 | The header has Cluster, City and Dark store filters and the page repeats a row of Cluster chips. | Use the header filters only. Keep Period and Status in the table toolbar. |
| O5 | Major | Orders per SE chart and AI | 1, 6 | Orders per SE measures field output, not order health. The AI button "See order health" links to the page you are on. | Replace the chart with Orders a day against the last period, plus cancellation rate. The AI says what drives cancellations, with Ask CM. |
| O6 | Major | Cancellations | 3 | Every cancellation reason is "Stock-out" and every non-delivery is "Delivery failed". There is no lost value. | Use real reasons (stock-out, price changed, customer cancelled, duplicate, wrong part, shop closed). Lost value is the sum of the cancelled orders' own values. |
| O7 | Major | Order detail | 1 | The page has no timeline and no source (assisted or self). Generated orders have no items. | Add a fulfilment timeline, source and the last SE contact, and items for every order. |
| O8 | Minor | Cluster table | 4 | The column "Cancelled, change in points" is hard to read. | Put the change as the second line under Cancelled ("▲ 2.0 pts vs last week"). |
| O9 | UI | Orders per SE | UI | Cluster labels overlap at 768 and 390, and the main column scrolls sideways at 390 (394 px). | The chart is replaced. The tabs scroll inside their row. |

## Build plan

1. A new module, `js/mod-vpco.js`, loaded after `mod-vpinc.js`. It takes over the `vpcampaigns`, `vpcampnew`, `vpcamp/:id`, `vporders` and `vporder/:id` renderers. It reuses the shared campaign data (`P.vpCampAll`) and order data. The older files stay as they are.
2. Campaigns:
   - the list, with Ends and the timeline;
   - the campaign page;
   - the five-step create flow with full targeting and Save as draft;
   - one status rule and one return definition;
   - CM requests with full context and an Approve modal.
3. Orders:
   - tabs: Overview, Needs attention, Cancellations and returns, Order log;
   - counts scaled to the period;
   - real reasons and lost value;
   - order detail with a timeline.
4. Re-run both reviews and the audit at four widths, then smoke and check. Log the changes in the changelog, marking my own calls.
