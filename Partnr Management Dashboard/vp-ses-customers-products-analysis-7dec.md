# VP · SEs, Customers, Products & Brands: in-depth analysis and proposed structure (7 Dec 2026)

**Method.** I went through the current VP pages, their CM-dashboard equivalents (My Team, SE profile, the SE's beat plan, Customers & Opportunities, Products & Brands) and the feature list (VP-03, 06, 07, 08, 21, 22, 25, 26, 29, 39, 40, 41, 42, 43). Every element was checked against think.md:
- **L:** does it fit the VP's job?
- **S:** is it the simplest form?
- **V:** does it belong on this page?
- **U:** can it be read in 5 seconds?
- **D:** is the data right?

Nothing below is built yet. Items marked **(my call)** are mine; **(FL)** cites the feature list.

**The VP's job across these three modules.** The VP doesn't run SEs or customers day to day; the CMs do. The VP needs to:
1. See where the national picture breaks down: which cluster, city, dark store or SE.
2. Check that the CMs are acting on it.
3. Act through the CMs (nudge, ask for a plan, broadcast, approve).

So each module is: national summary, then where it breaks down, then a read-only drill to the person or customer, then one action aimed at the CM.

---

## 0. Problems that cut across all three

| # | Problem today | Why it matters |
|---|---|---|
| 1 | **SEs appear in three places**: the SEs module, CM & Team → All SEs, and SE-level rows inside other modules. Each shows a different table. | The VP doesn't know which one to trust. |
| 2 | **Detail pages are thin.** The SE page has 3 tabs (Overview, Visits, Calls); the customer page has 4 tiles and one table. The CM's SE page has 4 rich tabs plus a full beat plan. | VP-06 asks for the *same* SE drill tabs as the CM's, read-only and audited. |
| 3 | **Breadcrumbs are wrong.** The SE page reads "SEs / Prateek Jain / Neha Gill"; a customer page reads "Products & Brands / M-EST-ac0". | Fails U and D. |
| 4 | **Tabs used as filing cabinets.** Customers has 7 tabs and Products has 6. Most are one chart and one table on a single theme. | Fails S: the VP has to visit 7 tabs to get one picture. |
| 5 | **No map.** There's no geography view of where customers, orders or SEs are. | Asked for, and the strongest "where" view there is. |
| 6 | **Cohort labels are wrong on the VP SE page** ("Red cohort", "Green cohort"). Real cohorts are Yellow, Orange, Blue and Green, and health bands are a separate thing. | Fails D. |

**Rule for all three modules (my call):** at most 3 tabs per module. Themes that are one chart and one table become **sections** on the overview, not tabs.

---

## 1. SEs module

### What the VP asks here
1. How many SEs do we have, how many are working right now, and how many aren't?
2. Who has been idle or not checked in, and for how long (hours today, days in a row)?
3. Which cluster, city or dark store has the most SEs needing attention?
4. Who are the best and worst SEs, and why?
5. Has the CM nudged them, and did the SE act on it?
6. For one SE: their targets, health, today's journey, beat plan, customers, calls and visits.

### Today
- **KPIs:** SEs 339, Not working today 53, At risk 47, Healthy 80.
- **AI line:** "29 SEs idle 2 h+…".
- **Charts:** a health-band donut and an "idle by cluster" bar.
- **All SEs table:** SE, CM, dark store, pace, orders, status, today.
- **Missing:**
  - How long someone has been idle or not checked in.
  - Customers per SE.
  - Targets.
  - CM nudges and whether they were acted on.
  - Any city or dark-store breakdown.
  - Leaders and laggards.
  - The health parameters (VP-43).
  - The "execs needing attention" list (VP-41).

### Feature list
- **VP-41 All-India execs needing attention:** a table sorted by severity, with flags and whether the CM has acted or pushed.
- **VP-42 SE health distribution:** by territory and CM, health bands, average score with week-on-week change, persona mix.
- **VP-43 Parameter heatmap:** 13 locked parameters by territory and CM.
- **VP-06 SE read-only drill:** the CM's SE tabs, read-only, every view audited.
- **VP-07 and VP-08:** call summaries and visit recordings inside the drill.
- **VP-25:** SE–customer next steps.
- **The FL rule:** *"VP does not nudge SEs directly (3-role rule; VP uses broadcast VP-12)."* See decision D1.

### Proposed structure

**KPIs**
- **Total SEs:** 339 on the books, with "16 on leave" in the footer.
- **Working now:** 299 of 323 on duty, with "24 not checked in".
- **Not working:** 53, with "idle 2 h+ · not checked in"; the footer names the longest stretch ("6 not in for 3+ days").
- **At risk:** 47 SEs, health under 60, with the week-on-week change.

**AI line:** one sentence, with an action on the CM: "Hyderabad has 12 of the 47 at-risk SEs, mostly because 7 have not checked in for 2+ days; Ravi has not nudged 5 of them." Buttons: "Nudge Ravi" and "See them".

**Tab 1 · Overview (sections)**
1. **Where SEs need attention (table).**
   - Level switch: Clusters, Cities, Dark stores.
   - Columns: SEs · working now · idle 2 h+ · not checked in (today, and 2+ days) · at risk · average health (with week-on-week change) · CM nudges this week (sent and acted) · flags waiting for a CM.
   - A row drills to the next level; a dark store opens its SEs. This is the VP-03 drill, shared with Territories.
2. **Team health (VP-42):** the overall donut with bands and score, plus health by territory as one bar per cluster split into bands.
3. **What pulls health down (VP-43):** the parameter heatmap with territories as rows and the 13 locked parameters as columns, coloured by band, with a week-on-week arrow. Clicking a cell lists the SEs.
   - *Data note:* the prototype has data for 7 of the 13: visits, orders, calls, beat-plan adherence, attendance, conversion and AI adoption. The other 6 have none: pay rules, coaching follow-through, visit-note quality, lead response time, customer feedback and training. They would show greyed as "missing", which is an FL state.
4. **Top and bottom SEs:** two ranked lists, each with its reason (e.g. "+ more orders per visit" or "− idle 3 days").
5. **Not working, by duration (bar):** idle 2–4 h, 4 h+, not in today, 2–3 days, 4+ days, so long absences stand out from today's blips.

**Tab 2 · Needs attention (VP-41)**
- One all-India list, sorted by severity.
- Columns: SE (store) · CM · main flag and how long ("not checked in · 3 days") · last month's GMV · today's orders and visits · CM action (nudged at, acted or not) · days the flag has been open.
- Filters: cluster, flag, CM action (not nudged / nudged, not acted / acted).
- Row action: "Nudge the CM about this SE". A bulk version covers the selected rows.

**Tab 3 · All SEs (the one SE directory)**
- **Moves here** from CM & Team → All SEs (that tab is removed; CM & Team links here).
- **Columns:**
  - SE (cohort · store)
  - CM
  - Status now (working / idle 3 h / not in 2 days / on leave)
  - Health score and band
  - Retail GMV / target
  - Partnr GMV / target
  - New customers / target
  - Customers in book (active / total)
  - CM nudges (sent / acted)
- **Filters:** cluster, city, dark store, cohort, health, status, saved views.

**SE detail page (VP-06): the CM's SE page, read-only, audited**
- **Header:**
  - Name and cohort (the real cohort colour).
  - Store, city, cluster and CM.
  - Phone.
  - Gate status (weekly and monthly).
  - Actions: "Nudge CM about this SE" and "Ask CM for a plan". Direct contact: decision D1.
  - "Viewed by the VP" audit note.
- **Tabs, mirroring the CM's SE page:**
  1. **Overview:**
     - Health score with its parameters (VP-43 row for this SE).
     - Targets for the six KPIs with pace.
     - Attendance (30-day strip).
     - Top brands and category mix.
     - CM actions on this SE: nudges, coaching notes, acted or not.
  2. **Today:** the journey timeline (check-in, visits, calls, idle gaps, drive-bys), the last known location and the next stop.
  3. **Beat plan (read-only):**
     - Today's beat, with visits planned and done, priority visits and the reasons behind the plan.
     - The rolling 7-day plan and what the AI changed.
     - The focus day if one is set.
     - The same content as the CM's #/beat/SE page, without edit controls.
  4. **Visits, calls & orders:**
     - The visits and calls list.
     - Call summaries (VP-07) and visit recordings (VP-08, behind a "consent pending" state).
     - How orders came in (SE-placed vs organic).
     - The orders list.
  5. **Customer book:** the SE's customers by lifecycle, key accounts, lapsing customers and next steps with overdue counts (VP-25).

**VP actions in this module:** nudge a CM (one or bulk), ask a CM for a plan, broadcast to a cohort or cluster (VP-12), and read every SE detail. No edits to beat plans.

---

## 2. Customers module

### What the VP asks here
1. How many customers do we have, and how many are active, new, reactivated, at risk and lapsed?
2. Where are they, and where do most orders come from? (a map)
3. Where is the book growing, and where is it leaking?
4. How dependent are we on a few big customers?
5. Who has no SE, or is waiting on a reassignment, and is that being handled?
6. For one customer: their orders, SE, last visit, next step.

### Today
- **7 tabs:** Overview, Acquisition, Retention & risk, Concentration, Without an SE, Reassignment, Customer book.
- **Each tab:** 4 KPIs, an AI line, 1–3 charts and a table, all on one theme.
- **Customer page:** 4 tiles and a next-steps table, with the wrong breadcrumb.
- **No map.**

### Feature list
- **VP-22 National customer lifecycle book:** counts and GMV by lifecycle per territory, drill to the cluster book, read-only.
- **VP-25 SE–customer next steps:** open and overdue per CM.
- **Client rule (12 Nov):** mapping organic customers to SEs and SE transfers are *not* the CM's job. The CM only reassigns a deactivated SE's customers.

### Proposed structure: 2 tabs (my call: Reassignment and Without an SE merge into the book)

**KPIs (one row, above the tabs)**
- **Customers:** the total book, with "N ordering this month".
- **New this month:** against target, with first-order conversion.
- **Reactivated:** against target.
- **At risk and lapsed:** count, with "₹X a month at stake".

**AI line:** "Hyderabad's book is leaking fastest: 34% gone quiet, mostly 60+ days, because its SEs visit lapsing customers least." Buttons: "Nudge Ravi" and "See them".

**Tab 1 · Overview (sections)**
1. **Customer map (new).**
   - The India map with a bubble per cluster: size = customers, colour = share active.
   - A switch for Customers / Orders / Sales.
   - Zooming into a cluster shows its cities. For North Cluster 1 we have real store locations, so dark-store pins.
   - Clicking a bubble sets the scope.
   - *Data note:* the other 6 clusters have no coordinates, so they get state-level bubbles (my call).
2. **Lifecycle (VP-22):**
   - A funnel or stacked bar: Signed up → Ordered once → Active → At risk → Lapsed, plus Reactivated.
   - A table by territory with a level switch: customers, active, new, reactivated, at risk, lapsed, and GMV per lifecycle.
3. **Growth (was Acquisition):**
   - New customers by cluster against target.
   - First-order conversion.
   - Organic vs SE-led sign-ups.
4. **Leakage (was Retention & risk):** how long customers have been quiet (7–14, 15–30, 31–60, 60+ days) by cluster, sales at risk, and won back this month.
5. **Dependence (was Concentration):** the share of sales from the top 10% and top 20% of customers by cluster, key accounts, and a watch list of big customers who have slowed.
6. **Opportunities (new, from the CM's Customers & Opportunities):**
   - Customer recovery (reorders due).
   - First-order conversion.
   - Partnr brand opportunity (customers buying competitors).
   - Each by cluster: what the CMs' teams could still win this month.
7. **Follow-through (VP-25):** SE–customer next steps, open and overdue by CM.

**Tab 2 · Customer book (book + without an SE + reassignment)**
- **Banner at the top:** "3 reassignments waiting for your approval · 327 customers without an SE · 4 deactivated SEs with customers waiting". Each opens a filtered view of the same table.
- **One table:**
  - Customer
  - City / dark store
  - SE (or "No SE" / "SE deactivated")
  - Lifecycle
  - Last order
  - GMV (30 days)
  - Orders (30 days)
  - Key account tag
  - Next step
- **Filters:** lifecycle, cluster, city, dark store, SE status (has SE / no SE / deactivated SE), key account.
- **Row actions:**
  - Approve a reassignment, if one is waiting on the VP.
  - "Ask CM to reassign" for a deactivated SE.
  - "Send to sales ops" for no SE: mapping organic customers isn't the CM's job (client rule), and isn't the VP's either (my call; see D3).
- **Reassignment history:** a small "History" link opening a drawer with the backlog and past moves.

**Customer detail page (read-only)**
- **Header:** name, lifecycle, key account tag, dark store and city, SE and CM, and the correct breadcrumb (Customers › Hyderabad › Nellore South › Sharma Bike Care).
- **Sections:**
  - Orders over 90 days (bars), average order and last order.
  - What they buy: categories, brands, Partnr share.
  - Visits and calls by the SE, with the last 5.
  - Next steps (VP-25).
  - Reassignment history.
- **Actions:** "Nudge CM" and "Ask CM about this customer".

---

## 3. Products & Brands module

### What the VP asks here
1. What sells, and where?
2. How is Partnr (our own brand) doing against other brands, and where is it weak?
3. Which SKUs are rising or falling?
4. Are we losing sales to stock-outs, and where?
5. Do SEs pitch what the AI recommends, and does it convert?

### Today
- **6 tabs:** Overview, SKU sales, Categories, Brands & Partnr share, Pitch effectiveness, Availability.
- **The same facts repeat:** Partnr share by cluster sits on 3 tabs, and category mix on 3 tabs.
- **No SE angle:** which SEs sell Partnr least. The CM page has it ("All SEs" with Partnr share).

### Feature list
- **VP-21:** brand and L3 category GMV share nationally and by cluster, with a drill.
- **VP-26:** pitch effectiveness (recommended → pitched → ordered) per territory, with an AI line.
- **VP-29 / VP-39:** order health, cancellations and bursts (availability ties in here).

### Proposed structure: 3 tabs

**KPIs**
- **Retail GMV:** with category count.
- **Partnr GMV:** with Partnr share and the change in share.
- **SKUs selling:** with the number rising and falling.
- **Sales lost to stock-outs:** with cancelled orders.

**AI line:** "Partnr share is lowest in Hyderabad (12.7% vs 17% India), mostly because Partnr engine oil is out of stock at 6 of its dark stores." Buttons: "Nudge Ravi" and "See stock-outs".

**Tab 1 · Overview (sections)**
1. **Category mix (VP-21):** a share bar for India, plus a cluster × category table of GMV share with change.
2. **Brand mix and Partnr share:** brand share for India, and Partnr share by cluster as bars against the India average.
3. **Where Partnr gains and loses:** by category, the change in Partnr share.
4. **Top, rising and falling SKUs:** three short ranked lists with product pictures.
5. **SEs selling the least Partnr (new, from the CM page):** by cluster, the SEs with the lowest Partnr share and their CM.
6. **Availability summary:** sales lost to stock-outs by cluster, and the top 3 SKUs running out.

**Tab 2 · Products:** the full SKU table.
- **Columns:** SKU (picture) · category · brand · sales · orders · customers · growth · Partnr flag · dark stores out of stock.
- **Filters:** category, brand, Partnr only, rising / falling, cluster.
- **Row:** opens a SKU drawer with sales by cluster, trend, top dark stores and stock-out days.

**Tab 3 · Pitch & availability**
- **Pitch funnel (VP-26):** recommended → pitched → ordered, by cluster and CM, plus "pitched often, rarely ordered".
- **Availability (VP-29 / 39):** why orders were cancelled, stock-outs by cluster, and dark stores by sales lost.

**VP actions:** nudge a CM (low Partnr share, low pitch rate), and create a Partnr campaign (linking to Campaigns).

---

## 4. What the CM dashboard has that the VP should also see

| CM dashboard (where) | Relevant to VP? | Where in the VP dashboard |
|---|---|---|
| My Team → KPIs (Total, Checked in, Behind pace, Needs attention) | Yes, nationally | SEs module KPIs |
| My Team → Team composition (cohort mix) | Yes | SEs → All SEs filter; cohort split inside Health |
| My Team → Needs your attention (SE-level, Call / Nudge) | Yes, read-only, acting via the CM | SEs → Needs attention (VP-41) |
| My Team → Territory summary | Yes | SEs → Overview → "Where SEs need attention" |
| My Team → Performance insights (team trend, leaderboard) | Partly | SEs → Overview → Top and bottom SEs |
| My Team → Attendance & availability | Yes | SEs → Overview (not working, by duration) |
| SE profile → Overview, Today, Visits / calls / orders, Customer book | Yes, read-only (VP-06) | SE detail page, 5 tabs |
| SE beat plan page (#/beat/SE) | Yes, read-only | SE detail → Beat plan tab |
| Customers & Opportunities → recovery, first-order, Partnr opportunity | Yes, roll-up | Customers → Overview → Opportunities |
| Customers → Open pool | Yes, as status only | Customers → Book banner |
| Products → All SEs (Partnr share per SE) | Yes | Products → SEs selling the least Partnr |
| Products → Sales by location | Yes | Products → Category mix by cluster |

---

## 5. Decisions I need from you

1. **D1 · Contacting an SE directly.** You asked for it. The feature list says the opposite: *"VP does not nudge SEs directly (3-role rule; VP uses broadcast)"* (VP-41, VP-42, VP-43).
   - **Options:**
     - (a) No direct contact; every action goes to the CM (follows the FL).
     - (b) Call and message the SE directly, logged and the CM told automatically.
     - (c) Show the phone number only.
   - **My recommendation:** (b), as an exception, with the CM copied, and flagged to the client as a change to the 3-role rule.
2. **D2 · Remove CM & Team → All SEs?** One SE directory, in the SEs module, with CM & Team linking to it. **Recommended.**
3. **D3 · Customers without an SE: who assigns them?** The client says mapping organic customers isn't the CM's job. I propose the VP sends them to sales ops, not assigns them.
4. **D4 · Tabs:** SEs 3 (Overview · Needs attention · All SEs), Customers 2 (Overview · Customer book), Products 3 (Overview · Products · Pitch & availability). OK?
5. **D5 · Missing health parameters:** the prototype has data for 7 of the 13 locked parameters. Should the other 6 show as "missing" (greyed, an FL state), or be generated as sample data?
