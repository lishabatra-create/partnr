# Infographic audit: CM and VP dashboards (7 Dec 2026)

**Scope:** every chart, gauge, bar, donut and progress strip on every page and tab of both dashboards, including the SE, customer and CM detail pages.
- CM dashboard: 64 pages.
- VP dashboard: 76 pages.
- 137 distinct infographics after removing repeats.

**Method:**
1. Each page was rendered in a headless browser, and each chart's values, axis labels, legend and hover text were captured.
2. Totals were checked: parts add up to the whole, shares add to 100%, and the same KPI shows the same figure on every page.
3. The code behind each chart was read: what the x and y axes are, what is divided by what, and which period and target it uses.

**Verdicts:**
- **OK:** the logic holds.
- **Fixed:** the chart was wrong and is corrected (details in the Fixes table).
- **Note:** acceptable, with a caveat for you to know about.
- **Open:** a real issue that needs your decision.

## Fixes made

| # | Where | What was wrong | Fix |
|---|---|---|---|
| F1 | VP: every NC1 figure. Analytics, Targets, CM & Team, CM profile | The VP counted North Cluster 1's target as **₹2.14 Cr**, the sum of SE targets. The CM dashboard shows **₹1.86 Cr**. The client rule (13 Nov) is that SE targets carry a 15% buffer over the cluster target. So NC1 read "Slightly behind, 90%" on the VP and "On pace, 103%" on the CM. | The VP divides the buffer out of every cluster target, as the CM does. Generated SEs get buffered targets, like the real ones. NC1 now reads ₹1.86 Cr and 103% on both. National totals use the same rule. |
| F2 | CM: Sales Analytics › Hourly. GMV per hour, cumulative, Day target | The chart assumed it was 10:xx, but the snapshot time is 15:50. Every hour after 11:00 showed **₹0**, and 9:00 showed 7× last Tuesday. The day target included the SE buffer (₹8.57 L). | Hours fill up to 15:50, with the 15:00 hour part-filled. The "Today so far" comparison and the "expected by now" marker use the same hours. The day target is the cluster's, without the buffer. |
| F3 | CM: Targets, Overview, Products, Customers, SE page. VP: SE and CM targets | The **Unique customers target (5,112) was larger than the whole customer base (3,059)**. One SE (SE-0202) had a target of 159 with a book of 53 customers. Last month's unique buyers had been scaled up in step with orders, but customers reorder. | Last month's unique customers now grow far less than orders and never pass 80% of the SE's book. The target stays "last month + 8%", now **2,473**. |
| F4 | Same places as F3 | Unique customers were paced in a straight line. Most of a month's buyers order early, so with a realistic target every unit would read "70% ahead". | New shared rule, `P.uExp`: "expected by now" is the share of last month's unique customers who had ordered by the same day. Used on Overview, Targets, Products, Customers, the SE and dark-store pages, Sales Analytics and the VP SE and CM pages. NC1 now reads 1,598 of 2,473, slightly behind. |
| F5 | VP: SE profile Targets, CM & Team grid and scorecard, CM profile | For the real NC1 SEs, the VP made up Partnr GMV, new customers and unique customers from cluster shares. **SE-0202 showed different figures on each dashboard** (₹19.5 K vs ₹22.7 K Partnr; 8 of 38 vs 27 of 159 unique). A random ±33% factor was also multiplied onto every SE's Partnr and new-customer pace. This is why whole clusters read 0% or 100% on pace. | Real SEs use their own records and targets, so SE-0202 is identical on both dashboards. Generated SEs vary around their cluster's rate in the data itself; no random factor is added on top. The cluster sums divide out the buffer (F1). |
| F6 | VP: SE health score, for the real NC1 SEs | SE-0202 scored **39 on the VP and 67 on the CM**: two different models. | The VP reads the CM page's 13-parameter score and parameters for the real SEs. |
| F7 | CM Overview › Live campaigns. Command Centre campaign cards | They showed **₹5.75 L of ₹21.5 L** for Partnr 20W40, while the Campaigns page showed ₹1.81 L of ₹6.86 L. The shared record was synced once at load, before the order records settle. | Campaign achieved and target figures are re-synced before each render. Both now show ₹1.81 L of ₹6.86 L. |
| F8 | CM Overview › Field activity | Visits read against the plan to date (76%), orders against the **full month's** target (34%), and calls against last month, all labelled "of plan". The "68% of plan done" gauge averaged the three. | Orders read against the target expected by now (99%). Calls are labelled "of last period" and left out of the average, because there is no calls plan. The gauge averages visits and orders. |
| F9 | Visit-to-order rate: CM Overview (49%), CM Orders (35%), VP Beat plans (74% for NC1) | Three definitions: assisted orders ÷ planned visits, visits with an order ÷ all visits, and all orders ÷ planned visits. | One definition everywhere: visits that led to an order ÷ all visits done (planned and unplanned), as on Orders. Overview reads it from Orders. The VP applies the same ratio, so NC1 is about 35%, and all VP beat orders and sales built on it scale down. The VP "Half or more convert" wording became "A third or more convert". |
| F10 | CM Sales Analytics › Month outlook | "Needed a day ₹7.32 L" (per working day) sat beside "Last 7 days ₹6.91 L a day". That figure counted a Sunday and today's part-day. It read as behind while the projection said 103%. | Both are per working day: "So far · ₹7.68 L a day", the same run rate the projection uses. |
| F11 | CM Sales Analytics › Comparisons › Per-SE productivity | **Orders per SE were drawn on the ₹ axis as "×1k"** (58 orders showed as ₹58 K). Side B defaulted to NC2, outside the CM's scope, so it showed ₹0. The legend colours did not match the bars. | Only ₹ measures are on the chart; orders stay in the table. The default is this month vs Oct, same days. A geography out of scope falls back to "My territory". The legend now matches the bars. |
| F12 | VP Analytics › Sales by day, Overview and territory pages | Bars rose by exactly ₹0.6 L a day (a hashing artefact). Bars were labelled 1–9 Nov, counting working days as dates, so today showed as "9 November". | One bar per real working date (Sundays off) up to **10 Nov (so far)**, with properly varied values. The total is unchanged. |
| F13 | CM Overview › What's selling | It grouped products by the old category list, so the categories and totals disagreed with Products › Category mix. Electricals was ₹15.2 L on one and ₹1.06 L on the other. | What's selling, and the home card, use the Products page's category list. |
| F14 | VP Beat plans › Weekly orders from beats | Weeks started on Wednesdays (the CM's start on Mondays). The current part week was compared with full weeks. The hover said "Value". | Monday-to-Sunday weeks. This week counts only its working days so far and has no change pill. The hover says "Orders". |
| F15 | VP SE profile › Beat › Next 7 days | The day off fell on a Tuesday, the 7th day; Sunday had visits. | Sunday is the day off. |
| F16 | VP Analytics › Drivers › Sales concentration | "Top 20% of customers" was taken over every customer, including those who never bought. Customers shows top 10% over buyers only. The two pages contradicted each other: top 10% brought 19%, but top 20% brought 51%. | Both use buyers only, excluding key accounts. The tile reads "customers who bought". |
| F17 | Legends with numbers. VP Customers › Customer lifecycle; Drivers › Sales mix and Sales concentration | The legends carried counts or percentages, which breaks the legend rule. | Legends show labels only; hover and the centre figure carry the numbers. |

## Every infographic

### CM dashboard

| # | Page › Chart | What it shows (axes / values) | Logic check | Verdict |
|---|---|---|---|---|
| 1 | Overview › Field activity | Gauge = average completion; tiles for visits / calls / orders; conversion | See F8, F9 | Fixed |
| 2 | Overview › Team health | 29 on track + 5 recoverable + 8 at risk = 42 scored; 6 new; cities slowest first | Parts add to 48 SEs; pace = MTD GMV ÷ expected by now | OK |
| 3 | Overview › Customer base | 1,598 this month + 1,107 earlier + 354 never = 3,059 | Adds up; city share = bought ÷ customers | OK |
| 4 | Overview › What's selling | x = category, y = ₹; Partnr / other stacked; % = change vs same days last month | Scaled so the total equals Retail GMV; categories now match Products (F13) | Fixed |
| 5 | Overview › Live campaigns | Achieved / target, % = achieved ÷ target, days left | F7 | Fixed |
| 6–9 | Beat plans › SEs on schedule, Priority visits, New customers won, Orders from beats | Counts against today's plan | 17 + 25 + 3 = 45 on duty; overdue is part of the priority plan | OK |
| 10 | Live › Field activity | Per-SE visits done / planned, status | Visits due by now come from the beat schedule up to 15:50 | OK |
| 11 | Customers › Customer coverage | Bubble = customers, shade = share ordering; 1,610 + 753 + … | Shares add up; the map size scale is the square root of customers | OK |
| 12 | Sales Analytics › Month outlook | x = 1–30 Nov, y = ₹; actual, projection, target lines | F10 | Fixed |
| 13–14 | Products › Partnr share, SKUs selling | 17.1% of 18%; 40 of 49 SKUs | Share = Partnr ÷ retail GMV | OK |
| 15 | Products › Daily sales | x = day, y = ₹, stacked top 5 categories + other | The stacks add to each day's total | OK |
| 16–17 | Products › Category mix, Brand mix | Share of retail GMV; change vs Oct | Shares add to 100%; top 3 = 59% / 36% | OK |
| 18 | Products › Partnr share by category | Partnr ÷ category GMV; target 18% | Filters at 100% are Partnr-only SKUs (correct, but not useful) | Note |
| 19 | Products › Partnr by dark store | Partnr GMV / its target by now | Status uses the shared pace bands | OK |
| 20 | Campaigns › Campaigns by status | 5 + 3 + 1 + 2 = 11; % of 11 | Adds up | OK |
| 21 | Campaigns › All campaigns | Progress against goal and pace | Expected = target × working days used ÷ campaign working days | OK |
| 22–27 | Targets › six KPI cards | Achieved / month target, pace | Unique customers fixed (F3, F4); the rest divide out the buffer | Fixed / OK |
| 28 | Targets › Sales target by week | Week target vs achieved | 4 × ₹46.6 L = ₹1.86 Cr. Week 4 (22–30 Nov, 8 working days) gets the same target as the 6-day weeks | Note |
| 29 | Targets › Fair workdays | x = date, y = SEs; fair / not fair stacked | Each day adds to 48; 42 + 3 + 3 = 48 | OK |
| 30 | Incentives › Gate status by cohort | x = cohort, y = SEs stacked by status | 7 + 28 + 13 = 48; cohorts 18 + 11 + 12 + 7 = 48 | OK |
| 31 | Incentives › Earnings composition | Donut of ₹1.38 L | 86% + 6% + 8%; parts add up | OK |
| 32–35 | SE page › Health, Targets, Top brands, Category mix | Score 0–100; four targets; shares | Unique customers fixed (F3, F4); mixes add to about 100% | Fixed / OK |
| 36–38 | Customer page › Purchase trend, Category & brand, Top SKUs | x = week (7), y = ₹; shares; SKU rows | Bars, shares and the SKU table come from the same 45-day basket | OK |
| 39 | SKU page | Retail GMV, buyers, orders vs Oct, same days | Consistent | OK |
| 40–41 | Campaign page › Customers ordering per day, SEs on this campaign | Before vs during; per-SE reached / converted | Before = the 14 working days before the start | OK |
| 42–45 | Sales Analytics KPI cards | GMV vs due by today; achievement; projection | ₹66.7 L ÷ ₹64.7 L = 103%; projection = run rate × 25 working days | OK |
| 46, 49, 74–77 | Sales Analytics tables (cluster, SE, national, city, store, CM) | MTD, growth, achievement, Partnr share | Sum of the rows = the total row | OK |
| 47 | Sales Analytics › Daily GMV, last 30 days | x = date, y = ₹; dashed daily target | Today is marked partial | OK |
| 48 | What drove the variance | Biggest declines / gains vs Oct | Net −₹1.78 L = declines + gains | OK |
| 50–51 | Hourly › Day target, GMV per hour | x = hour, y = ₹ | F2 | Fixed |
| 52–53 | SE beat page › Visits done, Today's beat | 0 / 13; 8 due by now | Due by now = visits scheduled before 15:50 | OK |
| 54 | My Team › Territory performance | Per dark store: retail, Partnr, target, unique, achievement | Unique customers now on the new target (F3) | Fixed |
| 55 | My Team › Live team availability | 37 + 5 + 3 + 0 + 2 + 1 = 48 | Adds up | OK |
| 56 | Beat › Territories | Sales from beats / beat share of target | Beat share of target, prorated for days | OK |
| 57 | Beat › Avg sales per SE by plan followed | x = band of plan followed, y = average ₹ | 14 + 20 + 14 = 48 | OK |
| 58 | Beat › Weekly orders from beats | x = week (Mon), y = orders | Monday weeks; % = visits that became orders | OK |
| 59 | Beat › Today by territory | Per city: SEs on schedule, visits, calls … | Sum of the rows = the cluster | OK |
| 60, 63 | Visits & calls › Checklists | % of visits / calls where each step was done | Each step is out of 839 visits / 391 calls (last 7 days) | OK |
| 61, 64 | Products pitched | Pitched count, % ordered | % = ordered ÷ pitched | OK |
| 62, 65 | Conversion by SE | Orders ÷ visits (calls) per SE, lowest first | Small bases (7–10 calls) give 0% / 10% swings | Note |
| 66 | Products › All products | Customers, orders, GMV, share per SKU | Shares add to 100% | OK |
| 67–68 | Incentives › Your performance drives, All schemes | Progress / target, projection | Completed drives over target (46 / 40) are real over-achievement | OK |
| 69 | Orders › SE-assisted and self-placed | x = day, y = orders stacked by channel | Each day = the Outcomes total for that day | OK |
| 70 | Orders › Orders by value | 4 + 28 + 58 + 10 = 100% | Adds up | OK |
| 71 | Orders › Field conversion | Visits with an order ÷ all visits | Now the one rate used everywhere (F9) | Fixed |
| 72–73 | Orders › Outcomes per day, Cancellation reasons | Stacked outcomes; 158 cancelled by reason | Reasons add to 100% | OK |
| 78 | Comparisons › Per-SE productivity | ₹ per SE, A vs B | F11 | Fixed |

### VP dashboard

| # | Page › Chart | What it shows | Logic check | Verdict |
|---|---|---|---|---|
| 79–80 | Command Centre › India map, Performance by cluster | State shading by cluster pace; cluster table | NC1 now on the CM's target (F1) | Fixed |
| 81 | Analytics › Progress to target | Gauge = sold ÷ month target, tick = expected | National target now divides out the buffer (F1) | Fixed |
| 82 | Analytics › Sales by day | x = working date, y = ₹, plan line | F12 | Fixed |
| 83 | Analytics › Target progress by cluster | Sold / target, tick = expected by today | F1 | Fixed |
| 84 | Analytics › Campaign sales | Donut: campaign ÷ retail GMV | ₹20.5 L + ₹4.81 Cr = ₹5.01 Cr (before F1 rescaling) | OK |
| 85 | CM & Team › SEs by pace status | Share of SEs in each pace band, per target | Bands: ≥110 / 100–109 / 85–99 / 50–84 / <50%. More SEs now read behind, because SE targets carry the buffer (client rule) | OK |
| 86, 106 | Team health score | Donut = average score; bands below | 80 + 183 + 47 + 29 = 339; NC1 now uses the CM's score (F6) | Fixed |
| — | CM & Team › SEs on pace grid, Pace by cohort | Share of each CM's SEs at or above pace; cohort average and on-pace count | Random factor removed (F5); "on pace" ≥100% everywhere | Fixed |
| — | CM & Team › Needs your attention vs Absence | "Idle now 28" vs Idle 9 + 20 = 29 | Attention lists each SE once (one idle SE is already under another reason) | Note |
| 87 | Customers › Customer lifecycle | Share bar of 21,940 customers | Parts add up; legend counts removed (F17) | Fixed |
| 88 | Customers › Customer base change | +1,300 + 795 − 1,996 = +99; top 10% share | Adds up. The top 10% bringing only 19% is very flat for auto parts (real books are usually 35–45%): sample data | Open |
| 89 | Customers › Customer map | Bubble = customers, shade = share ordering | 12,401 + 6,840 + 2,699 = 21,940 | OK |
| 90, 117 | Products › Sales by category, GMV by category | 6 categories (Transmission, Lubricants …) | **The VP has its own 6-category list; the CM has 15 (F13).** National categories cannot be traced to NC1's | Open |
| 91–92 | Products › Sales / Partnr share by territory | Clusters ranked; 18% target | Shares are per cluster | OK |
| 93 | Orders › Orders per SE | Orders ÷ SEs per cluster | NC1 2,786 ÷ 48 = 58 | OK |
| 94–95 | Beat › Plan adherence, Visits per SE a day | Bands of visits a day; adherence | Bands add to each cluster's SEs; visit-to-order fixed (F9) | Fixed |
| 96, 130–131 | Campaigns › table, sales by cluster, funnel | Spend, GMV, return; targeted → ordered | Cluster sales add to ₹20.5 L; the funnel narrows at each step | OK |
| 97 | Targets › Achievement and pacing by cluster | Target, MTD, achieved, projected | F1 | Fixed |
| 98–105 | SE profile › Health, Targets, Top brands, Category mix | As on the CM page | F5, F6 (real SEs now identical) | Fixed |
| 107 | CM profile › Targets | Cluster's four targets | Divides out the buffer; unique customers on the new curve | Fixed |
| 108–110 | Customer page | 7 weekly bars, shares, SKUs | One 45-day basket | OK |
| 111–114 | Analytics › Territory: pace map, gap, weekly pace trend, table | Pace %, ₹ gap, weekly pace | Gaps add to the national gap. The weekly trend labels every point (busy, but readable) | OK |
| 115 | Drivers › Sales mix | Four donuts, each adding to 100% | Legend numbers removed (F17) | Fixed |
| 116 | Drivers › Sales concentration | Top 20% of SEs / stores / buyers | F16, F17 | Fixed |
| 118 | Products › Brand share by category | Brands within a category | Adds to 100% | OK |
| 119 | Products › Partnr share trend | x = fortnight, y = 12–20%, target line | OK | OK |
| 120–122 | Products › Pitch funnel, Cancellations, Returns | 6,474 → 3,208 → 1,038; reasons; returns | 50% / 32% / 16% check out; reasons add to 100% | OK |
| 123–128 | Beat › Results: territories, orders by type, visits vs calls, table, sales by plan followed, weekly | Built on each SE's visits × visit-to-order | All scale down with F9 (VP beat sales were about twice the CM's); weekly chart fixed (F14) | Fixed |
| 129 | Beat › Field activity | Per CM: flagged, on field, nudged | Counts from the SE model | OK |
| 132 | Reports › Weekly trend | GMV and orders per SE a week | ₹5 Cr ÷ 339 SEs ≈ ₹1.1 L a week | OK |
| 133, 135 | SE › Next 7 days | Planned visits per day | F15 | Fixed |
| 134, 136 | SE › How the orders came in | Donut: SE-placed vs self-ordered | Adds to 100% | OK |
| 137 | CM profile › Trend | Weekly pace vs India average | 6 weeks back across two months; every point labelled | Note |

## Open: needs your decision

1. **VP product categories.** The VP Products page uses 6 broad categories. The CM uses the client's 15. Should the VP use the same 15, with an option to roll them up?
2. **Customer concentration.** In the sample data, sales are spread very evenly: the top 10% of buyers bring 19%. Should the sample book be made more realistic (top 10% bringing about 35–40%)? This changes the Customers and Drivers figures.
3. **Elapsed working days.** The data uses 8.68 working days elapsed on 10 Nov. Counting Mon–Sat from 2 Nov, it is 7.68. This was a fixed setting before; changing it would move every pace figure by about 13%.
4. **Week 4 target.** Week 4 runs 22–30 Nov (8 working days) but has the same target as the 6-day weeks.
