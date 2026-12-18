# VP dashboard: UX + UI review of every module (7 Dec 2026)

**What this is.** I reviewed every VP page and tab with the two new skills:
- `partnr-ux-review`: who looks at the page, which question it answers, what they decide, and whether the numbers, words, form and flow are right.
- `partnr-ui-review`: the design system, spacing, hierarchy, consistency, and responsiveness. Each page was measured by `tools/ui-audit.js` at 1440, 1024, 768 and 390 px, with and without the AI blocks, and then checked by eye.

Part A covers the modules already worked on (Sales & Business Analytics, CM & Team Performance, Customers, Products & Brands). Part B is the foundation for tomorrow: the modules not yet reworked. **Nothing in this document has been built.** The only changes made today are the four listed under "Already fixed today".

Severity: **Blocker** = wrong or contradictory number, missing core need, broken page. **Major** = confusing, wrong form, misplaced, breaks on tablet or phone. **Minor** = wording or polish.

---

## 0. The VP in one paragraph (the lens for everything below)

The VP owns the national month across 7 CMs, ~339 SEs and 127 dark stores. They are judged on **Retail GMV, Partnr GMV, new customers and unique ordering customers**. Every morning they ask five questions, in this order:
1. Will we hit the month?
2. Which CM or cluster is breaking it, and why?
3. Is what I set up working: targets, beat plans, campaigns, incentives, nudges?
4. Are my CMs doing their job?
5. What needs my decision today?

Today they get these answers from 90-column Excel sheets and meetings. The dashboard wins only if it answers the five questions faster and with numbers that **never disagree**. The VP acts through CMs: nudge, ask, approve.

---

## 1. Blockers across modules: the numbers disagree

This is the biggest problem the review found. A VP who sees two different values for the same thing stops trusting every number on the dashboard. All of these are on screen today.

| # | Metric | Where it disagrees | Fix (one rule, one source) |
|---|---|---|---|
| N1 | **Short at month end** | Analytics Overview and Command Centre: "₹79.7 L short of target at month end". Territories and Targets: "₹39.8 L short" (₹13.2 Cr − ₹12.8 Cr = ₹40 L). | ₹79.7 L adds up only the clusters that are behind and ignores those ahead. Use the net gap everywhere. Show "behind-cluster gap ₹X" separately, only if it is needed. |
| N2 | **Retail GMV KPI** | Analytics: "₹4.45 Cr / ₹13.2 Cr · Slightly behind −3.0%". Products: "₹4.45 Cr / ₹4.58 Cr · Behind pace +2.7%". Command Centre: "Revenue earned · MTD ₹4.45 Cr / ₹13.2 Cr · Behind pace +2.7%". | One KPI component: value / month target, pace word from `P.vpOnPace`, and one delta with a stated base (vs expected by today). The same label everywhere: "Retail GMV", not "Revenue earned". |
| N3 | **Partnr GMV KPI** | Analytics: "₹75.6 L / ₹2.38 Cr · −8.4%" (−8.5% at 390 px). Products: "₹75.7 L / ₹82.5 L · Behind pace **+0.9%**", where a positive delta sits under "Behind". | Same as N2. A delta must never point the other way from its pace word. |
| N4 | **New customers** | Analytics: 1,287 / 3,748 (month). Customers: 1,300 / 1,497 "87% of target by today". Command Centre: "Won 1,287 new". Beat plans: 815 from beats. | One count, one definition (first order this month, credited to an SE). The KPI shows month target and pace, like the others. |
| N5 | **Ordering / unique customers** | Command Centre: "Ordering customers 10,938". Customers: "12,401 ordering" (Total customers footer and the base-change card). Customers: "Unique ordering customers 13,076 / 13,119". | Pick the client's KPI, "unique customers ordering in the month", and use it everywhere. "Ordering (last 30 days)" is a different lifecycle measure. Rename it or drop it from the KPIs. |
| N6 | **At-risk customers** | Customers: "6,840 at risk or lapsed · ₹87.1 L a month". Analytics and Command Centre: "Win back 3,278 slipping customers · ~₹90.8 L a month". | Half the customers cannot be worth more money. Define "slipping" as one lifecycle slice and take its value from the same model. |
| N7 | **SE denominators** | 339 SEs (header), 310 (SEs on pace), 323 (working now / on field), 43 vs 47 SEs for Ravi (pace table vs All CMs). | One roster number. When a KPI excludes some SEs (new joiners with no target, people on leave), say so in its tooltip and use the same base in every module. |
| N8 | **SEs on track** | Team: 51 / 310 on pace. Targets: "SEs on track 55 / 339 · 205 behind by more than 10%". Reports: "SEs met · on pace · at risk 53 · 81 · 205". | One pace rule (`P.vpOnPace`) on one base. |
| N9 | **Not checked in today** | Team · Absence list: 17. Field activity KPI and Daily briefing: 24. Team KPI: "53 not working". | One live presence model shared by Team, Field and Briefing. |
| N10 | **Idle** | Team · Absence: 9 + 20 = 29 idle. Team · Needs your attention: "Idle now 28". Team KPI footer: "4 out 3+ days", while the list says "Out 4 days or more 4". | Same model; fix "3+" vs "4+". |
| N11 | **Pace by cohort** | Every cohort shows **85%** average pace (Blue, Yellow, Orange, Green). | Bug in the cohort average. Compute it per cohort. |
| N12 | **Approvals / escalations count** | Command Centre: "8 · Escalations 3 · Approvals 2 · Campaigns 3". Action Centre: "Approvals 5 · Escalations 4". | One queue, counted once. Campaign requests are approvals. |
| N13 | **Campaign return** | Campaigns KPI: "₹5.1 for every ₹1". Verdict on the same page: "₹2.8 extra sales per ₹1". | Both can be true (gross vs extra), but the labels must say so: "₹5.1 sales per ₹1" vs "₹2.8 *extra* per ₹1". Lead with the extra figure. |
| N14 | **Payouts** | Targets · Programs: "Payout MTD ₹6.98 L". Payouts: "Projected ₹2.48 L" for the week. Reports: "Projected payout ₹1.49 L" for the week. | Same week, two projections. One payout model. |
| N15 | **Clusters behind** | Team: "4 / 7 CMs on pace · 3 behind". Daily briefing: "Clusters behind target 2 / 7". | The briefing counts clusters behind for a second month. Label it that way, or count the same thing. |

**Already fixed today** (answers to your questions):
- **Lost demand by product.** It was cancellations × the average basket (₹2,350), so every product looked worth a whole order and several showed identical values. It is now *units on order lines cut because the item was out of stock × that product's selling price*. The KPI equals the product list plus the SE part requests for items the dark store does not carry (× the average item price). It is ₹3.46 L, not ₹17.2 L.
- **Value lost (Cancellations).** It was 933 × ₹2,350. It is now the **sum of the cancelled orders' own values**. The "At ₹2.35 K an order" and "Under 5%" footers are gone, so none of the three tiles has a footer.
- **Divider after the last row.** Removed from every bar list on Products.
- **Avatars on the Team attention cards.** All share one ring colour.

---

## Part A · Modules already worked on

### A1. Sales & Business Analytics (`#/vpanalytics`: Overview · Territories · Sales drivers)

**5-second takeaway at 1440:** "We're slightly behind; Hyderabad and Bangalore are the problem." That's correct but shallow: the page never says *why* or *what to do*, beyond naming the clusters.

**Overview**

| Section | Question it answers | Verdict | Issues |
|---|---|---|---|
| KPIs: Retail GMV · November projection · Partnr GMV · New customers | Q1 | **Fix** | **Unique ordering customers, the fourth accountable KPI, is missing**. "November projection" repeats Progress to target. Swap projection for Unique customers (N2–N5). |
| AI strip "heads for ₹12.8 Cr, mostly because Hyderabad and Bangalore are furthest behind" | Q2 | **Fix** | The reason is circular ("behind because they are behind"); the proposal flagged this exact line. Name the driver: SEs working, visits done, orders per visit, order size. |
| Progress to target (gauge + sold / expected / projection) | Q1 | **Merge** | Repeats the KPI row. Keep only one: the KPI row, with an expected-by-today marker. |
| Sales by day | Q1 trend | Keep | It needs the plan line labelled, and the x-axis cuts to "2 …" at 390 px. |
| Top clusters by pace / Needs your attention (clusters behind) / Target progress by cluster | Q2 | **Merge** | Three views of cluster pace on one page, and Territories repeats them again. Keep one ranked cluster list with the attention rows first. "Create campaign" is the attention card's header button but it acts on no specific row: give each row its action (Nudge CM, Ask CM). |
| Top SKUs by sales | (Products question) | **Move** | Products & Brands owns this ("Best and worst sellers"). Duplicate. |
| Campaign sales | Q3 | Keep, small | Duplicates Campaigns › Sales impact. Keep only as a summary with View All. |
| Risks and opportunities | Q5 | **Fix** | The "Assign" button doesn't say to whom or what happens. The risk number is wrong (N1). The opportunity value contradicts Customers (N6). |

**Territories**: the most useful tab. It needs these changes:
- **Gap to target by cluster** and **Weekly pace trend** both re-rank the same 7 clusters. Weekly pace trend truncates names ("Hydera…") at **every** width, including 1440, and its 200% axis wastes height. **Fix:** use short cluster codes on the axis, or a horizontal layout, and cap the axis at 120%.
- The **Holding it back** chip has a double space ("SEs  working today").
- In the map side panel, "Open details" overlaps the last city row at 1440.

**Sales drivers**: "Sales mix" (6 mini-bars) and "Sales concentration" answer "how sales are made". That is useful to the VP for Q3 only when it is compared with something.
- **Fix:** show each mix against last month or against the on-pace clusters, or the VP can't act on it.
- Sales per SE says "339 SEs selling" (N7).

**UI audit**
- **390 px:** the page scrolls sideways (main 843 px wide in 390). The AI strip squeezes to one word a line (16 lines). Target progress by cluster runs 161 px out of its card. Top clusters cut the CM name to "Het…". KPI cards are fine.
- **768 px:** sideways scroll (1168 px).
- **1440 px:** one card has padding 22/22/18/22 instead of 20. "View All" links are 19 px tall at tablet and phone.
- **Without AI:** clean.

**Missing for the VP:**
- National month-end projection **by KPI**, not only GMV (VP-28 covers GMV only).
- Pace by KPI by cluster in one grid.
- The "what the rest of the month needs" maths (it is only in the Drivers AI line).

### A2. CM & Team Performance (`#/vpteam`: Overview · All CMs · All SEs)

**5-second takeaway:** "4 of 7 CMs on pace, Ravi needs me." Good. This is the clearest page.

| Section | Verdict | Issues |
|---|---|---|
| KPIs (CMs on pace · SEs on pace · SEs working now · Flags followed up) | Fix | Three different denominators (N7). "4 out 3+ days" vs the list's "4+" (N10). |
| AI "Ravi needs you most…" | Keep | It gives a reason. At 390 px it squeezes to one word a line. |
| SEs on pace by target (CM × 4 KPIs "N of M") **and** SEs by pace status (4 segmented bars) | **Merge** | Both show the share of SEs on pace per KPI. Keep the CM grid; each column total becomes the bar. |
| Pace by cohort | **Fix** | All four cohorts show 85% (N11). |
| Team health score (donut + 4 band cards) | Keep | Totals check (98 + 172 + 40 + 29 = 339). |
| Absence and idle time | Fix | **Rows overlap at 390 px.** The count and "Most: Ravi's team" are drawn over the row label. Counts disagree with Field (N9, N10). |
| Needs your attention (cards, Nudge N CMs) | Keep | Done today. The scroll list holds 4 cards. "View All" is 16 px tall: pad it at tablet and phone. |
| All CMs tab | Keep | The scorecard with 4 KPIs, health, flags acted and off field is right. Add a total row (India). |
| All SEs tab | Keep | Missing the page subtitle that the Overview has (header inconsistency). |

**UI audit**
- **390 px:** the page scrolls sideways (553 px; the filter row doesn't wrap). The AI strip squeezes. The Absence rows overlap (18 hits).
- **1440, 1024 and 768:** clean. Without AI: clean.

**Missing for the VP:**
- The **CM discipline** signals (stand-up done, flags actioned, beat coverage; VP-04). They live in Action Centre, so a link is enough.
- **Fair-workday risk** per cluster (VP-23).
- **Week close per CM** (VP-05).

### A3. Customers (`#/vpcustomers`: Overview · Customer book)

**Your question: "there were a lot of infographics about customers, are we not keeping those?"** On 7 Dec (v873) your review merged the Acquisition, Retention & risk, Concentration and Leakage views into **Customer base change** and **Customer base by territory**, and removed **Opportunities** and **Next-step follow-through**. Mapped against what the VP needs (Q1–Q5, VP-22, VP-25), that merge **lost four things the VP needs**:

| Missing | Why the VP needs it | Proposal |
|---|---|---|
| **New customer acquisition by CM against target** | New customers is an accountable KPI, but no section shows who is winning them and who is behind (only a "New" column in the territory table, with no target). | "New customers by CM": a bar list against pace, with first-order conversion. It replaces the generic Customer map at the top. |
| **Activation: signed up → first order** | 2,699 customers have "Not ordered yet". That is the cheapest growth and the clearest CM action. | A three-step funnel (onboarded → first order → second order) by cluster. |
| **Next-step follow-through (VP-25)** | Open and overdue SE–customer next steps per CM. This is the CM discipline signal for customers. | A small table per CM: open · overdue · done this week. |
| **Lifecycle GMV (VP-22)** | The lifecycle bar shows counts only on hover. The VP needs ₹ by stage per territory to see where the money is leaking. | Put numbers on the lifecycle bar and add "₹ a month" to the territory table. |

Also on the page:

| Section | Verdict | Issues |
|---|---|---|
| KPIs | Fix | N4, N5, N6. Footer lines overflow their card at 1024 px and below ("31% of the book · ₹87.1 L a month" runs 76 px out). |
| Customer lifecycle bar | Fix | No numbers without hover. |
| Customer base change | Keep | "+99 (12,302 → 12,401)" sits next to "Unique ordering 13,076", which looks like a contradiction (N5). The 3-line AI paragraph inside the card restates the numbers: shorten it to one reason. |
| Customer map | **Rethink** | 640 px of map for "where are customers": a low-decision question. Bubbles overlap (North Cluster 1/2). At 768 and 390 the map labels run 496 px outside the card. Keep it only on Territories, or make it half the height and put acquisition first. |
| Customer base by territory | Keep | Good. |
| Customer book · reassignment approvals + All customers | Keep | The customer cell carries three items ("Pillai Motors / Hyderabad Station Road · Key account"), against the table rule. "Key account" on a ₹61 K customer needs the ≤ ₹50 K-per-order rule stated. |

**UI audit**
- **1024 px and below:** KPI footers overflow; map labels run out of the card.
- **390 px:** 24 hits.
- **Without AI:** clean.

### A4. Products & Brands (`#/vpproducts`: Overview · All products · Pitch & availability)

**5-second takeaway:** "Chain kits moved most; Partnr share is below 18% in 3 clusters." Good.

| Section | Verdict | Issues |
|---|---|---|
| KPIs (Retail GMV · Partnr GMV · Lost demand · Suggestions ordered) | Fix | N2, N3. Retail GMV here is a copy of the Analytics KPI. Products should lead with **Partnr share** (its own job) and lost demand. |
| Biggest movers by sales change (AI) | Keep | Good: every row has a reason and an action. |
| Sales by category / Brand share by category | Keep | |
| Sales by territory "₹97.3 L / ₹91.8 L" | Fix | The second number has no label (expected by today?). Say "of ₹X expected". |
| Partnr share by territory + Partnr share trend | Keep | This is the module's core. |
| Best and worst sellers | Keep | Remove the copy on Analytics. |
| All products tab: Categories tree + table | Fix | The two cards in the row are 729 px and 1,042–1,172 px tall (rowgap). At 390 px the page scrolls sideways. |
| Pitch funnel / SKUs by pitch conversion / Pitching by CM team | Keep | |
| Lost demand by product | Fixed today | Definition and last divider. |
| Cancellations by reason | Fixed today | "Value lost" relabelled. Consider "Order value cancelled". |
| Returns and warranty claims | Keep | |

**UI audit**
- **1440, 1024 and 768:** clean on Overview and Pitch.
- **390 px:** sideways scroll on all three tabs (580–593 px).

---

## Part A · What breaks on tablet and phone (shared causes, fix once)

| Cause | Pages hit | Fix at the component |
|---|---|---|
| The header filter row (level switch + Today/Week/Month + Cluster/City/Dark store) does not wrap | Every page at 390 px (and Analytics at 768 px) | Wrap below the title at ≤ 900 px; scroll the filter row inside itself at ≤ 640 px |
| The AI strip keeps text and buttons on one line | Every AI strip at 390 px | At ≤ 640 px, text takes the full width and the buttons go underneath |
| List rows with "label · count · most" columns use absolute widths | Absence and idle, Top clusters, Needs your attention (Analytics) | `grid-template-columns: minmax(0,1fr) auto` and stack the "Most" line below at ≤ 640 px |
| Tables inside cards don't scroll inside their frame | Target progress by cluster | `overflow-x:auto` on the frame, first column sticky |
| KPI footers longer than the card | Customers KPIs | Footer = one short line in words (the rule). Ellipsis plus a tooltip as a fallback |
| Charts with category labels | Weekly pace trend, Sales by day at 390 px | Short labels or rotated ticks; horizontal bars on a phone |

---

## Part B · Modules not yet reworked: the foundation for tomorrow

(Filled in below from the structure dump and the UI audit of every tab.)

Each module has its purpose (the VP question it owns), what it shows today, what is wrong, what is missing against the feature list and the "VP ≥ CM" rule, and a recommended shape. The UI audit results per module are in §B13.

### B1. Command Centre (`#/vpcommand`): owns "everything in 30 seconds" (Q1–Q5 summary)
- **Today:**
  - 6 KPIs (Revenue earned, November projection, Target achieved, Partnr GMV, Ordering customers, Cluster CMs on pace).
  - Impact by lever.
  - Needs your attention (8).
  - India performance (map + cluster GMV list).
  - Performance by cluster (table).
  - Top opportunities, Key risks.
  - Floating Quick actions bar.
- **Wrong:**
  - The KPIs contradict the modules (N2, N5, N12). "Revenue earned" is not the client's term.
  - "Target achieved 34% / 35%" and "Revenue earned / ₹13.2 Cr" are the same fact twice.
  - **New customers and Unique customers, two of the four accountable KPIs, are not KPIs.**
  - India performance (map + list) and Performance by cluster show the same 7 clusters twice.
  - The "Performance by cluster" header carries instructions ("All 7 clusters · month to date · click a row"), against the header skill.
  - The **Quick actions bar floats over the table rows** at 1440 (it covers the Chennai row).
  - The risk value is wrong (N1).
- **Missing:**
  - The capacity, incentive and data-health tiles (VP-02); data health lives in the top bar only.
  - Month-end projection per KPI (VP-28).
- **Recommended shape:**
  1. 4 KPIs: the four accountable ones, each with pace and projection.
  2. Impact by lever.
  3. Needs your attention: one queue, the same count as Action Centre.
  4. One cluster table (pace by KPI, projection, health, flags), with the map as a toggle, not a second section.
  5. Risks and opportunities with correct values.
  Quick actions go in the page header (a "Create" menu), not floating.

### B2. Daily briefing (`#/nbrief`: Morning · Evening): owns "what happened yesterday / today"
- **Today:**
  - 4 KPIs.
  - 5 sections (Order problems, Order flow, Not working, Dark stores struggling, Clusters missing target), each a table with an AI line.
  - 6 AI strips.
- **Wrong:**
  - Six AI blocks on one page repeat each section's own text. The top AI strip's summary reads like a list: "order flow is low in 1 clusters" (grammar).
  - Every section is a table with "Ask CM" buttons and no priority between sections.
  - KPIs disagree with Team and Field (N9, N15).
- **Missing (from the 3 Dec ask):**
  - "Targets missed repeatedly" by SE (only clusters are covered).
  - Evening: what changed during the day and what's already handled.
- **Recommended shape:**
  1. One AI summary of 3 bullets (what broke yesterday, why, what's done).
  2. Five compact cards, worst first, each with the top 3 rows and View All.
  3. "Handled by CMs since" status on each.

### B3. Orders (`#/vporders`, no tabs): owns order health (VP-29)
- **Today:**
  - 6 KPIs.
  - Orders per SE (chart).
  - Order health by cluster (table).
  - Exceptions.
  - AI strip.
- **Wrong:**
  - Six KPIs, where the system allows 2 to 4 a row.
  - "Order health by cluster" and "Exceptions" (the problem-order list) sit in **one 1,587 px container** under one filter bar.
  - The Exceptions rows show codes, not names: "SE-0212", "GGN-UV", "DEL-ROH". That breaks the table rule (names only, no IDs).
  - "Cancelled, change in points" is an analyst column.
  - The period is 7 days while every other page defaults to Month.
  - The AI strip is about **order flow per SE**, which is Analytics' job, not order health.
- **Missing vs CM:**
  - The CM Orders module has the full order list with order detail and SLA. The VP has only the problem orders, with no order detail drill (VP ≥ CM).
  - Retail vs KAM split (≤ ₹50 K).
  - Order bursts drill (VP-29: 10–20 orders in 5 minutes).
- **Recommended shape:**
  - KPIs: Orders · Cancel rate · Return rate · Bursts.
  - Needs your attention: clusters or stores over threshold, bursts to review.
  - Order health by cluster as one table.
  - Tabs **All orders** (the CM list at national scope) and **Returns & warranty**.
  - Move "Orders per SE" to Analytics › Drivers.

### B4. Beat plans (`#/vpbeat`: Beat plans · Field activity): owns "are the AI beat plans working and being followed?"
- **Today:**
  - Beat plans: 4 KPIs; Needs your attention; Beat plans by cluster; Visits per SE a day; Avg sales by plan followed; Orders from beats by type; Weekly orders from beats; verdict strip.
  - Field activity: 5 KPIs; live map / table.
- **Wrong:**
  - Field activity's 5 KPIs break the 2-to-4 rule.
  - "Flagged SEs with no CM action: 172 SEs flagged" here vs 56 on Team.
  - Field activity "Not checked in 24" vs Team 17 (N9).
  - Four charts after the table is heavy. "Avg sales per SE by plan followed" is the verdict's evidence: keep it, drop "Weekly orders from beats" or merge it with "Orders from beats by type".
- **Missing:**
  - Plan changes the AI made today (the client wants the CM to see "what changed").
  - Focus days scheduled for tomorrow, by cluster.
- **Recommended shape:**
  - Verdict first.
  - KPIs: Plan adherence · Visits a day · Sales from beats · New customers from beats.
  - Needs your attention.
  - Cluster table.
  - Evidence chart.
  - Plan changes today.

### B5. Visits & calls (`#/vpvisits`: Needs your attention · By CM · Visits · Calls): owns visit and call quality (VP-07, VP-08)
- **Today:**
  - 4 KPIs, Needs your attention with "What the AI heard" quotes.
  - CM table; visit and call logs.
- **Wrong:**
  - The first tab is called "Needs your attention": a section name used as a tab.
  - The KPI "Beat adherence 27,663 / 33,401" belongs to Beat plans (duplicate).
  - "Orders likely missed 500 · ₹21.9 L" matches the Products "Value lost" figure from before today's fix (₹21.9 L). Coincidence or reuse? Check it.
  - "Mec​hanic" in the AI text contains a zero-width character.
  - The visits table's customer cell holds "Classic Bike Care Interested" (two things run together).
- **Missing:**
  - Call mix by outcome per CM (VP-07).
  - Consent-pending and audited states.
  - Coaching follow-through (did the CM act on suspicious visits?).
- **Recommended shape:**
  - Tabs: Overview (KPIs, Needs your attention, quality by CM) · Visits · Calls.
  - The CM table goes on Overview.
  - Adherence moves out.

### B6. Nudges (`#/vpnudges`: Nudges · Rules and parameters): owns "are nudges working and is the rulebook right?"
- **Today:**
  - 4 KPIs, Needs your attention, Suggested nudges (AI), Nudge log, verdict.
  - Rules tab: SE and CM rule tables.
- **Wrong:**
  - The KPI "Got a response 227 / 363" shows a delta of "0%" with the footer "Most get a response" (empty signal).
  - "No response 72" doesn't equal 363 − 227 (136).
  - "Fixed after a nudge 163 / 342" uses another base (342 vs 363).
  - Rules are read-only tables. The VP is meant to own the rulebook (Settings memory): no edit, version or approval flow.
- **Missing:**
  - Rule editing with an impact preview.
  - Per-cohort thresholds (client Q).
  - Nudge health per CM (VP-10).
- **Recommended shape:**
  - KPIs on one base (sent → seen → acted → fixed) as a funnel.
  - Nudge health by CM.
  - Suggested nudges.
  - Log.
  - Rules tab with edit → preview → publish.

### B7. Campaigns (`#/vpcampaigns`: Campaigns · Sales impact · CM requests): owns global campaigns and CM requests
- **Today:** budget KPIs, campaign table, two verdict strips, Sales impact charts, CM requests cards with an AI recommendation.
- **Wrong:**
  - Gross and extra return disagree (N13).
  - The Sales impact KPIs say "Below target" with deltas like −33.3% for "2 / 3 on pace": a fraction shown as a delta.
  - "Shops ordering 643 / 7,277" vs the table's "3,406 of 6,284 targeted": different bases.
  - The period control here is Today · Yesterday · Last 7 days · Week · MTD; on Analytics, Team and Customers it is Today · Week · Month. **Two period controls in one product.**
- **Missing (your 7 Dec reminder):**
  - The **full create-campaign flow**: audience by all SEs, city, cluster, store or cohort; budget; goal; schedule; preview; approval.
  - Campaign detail page (VP ≥ CM).
  - Incremental lift against a holdout per campaign.
- **Recommended shape:**
  - Overview: verdict, budget, live campaigns with lift.
  - Requests.
  - Create flow (wizard).
  - Detail page per campaign.

### B8. Targets & Incentives (`#/vptargets`, 10 tabs): owns the plan (targets, cohorts, schemes, payouts)
- **Today:** Achievement, Target setting, SE allocation, Change requests, Schemes & payouts, Cohorts & gates, Published & history (**placeholder**), Incentive programs, Incentive performance, Payouts.
- **Wrong:**
  - **10 tabs is too many**, and they mix two jobs: setting the plan vs watching it.
  - The KPIs disagree with Team and Reports (N8, N14).
  - "Schemes & payouts" and "Payouts" overlap.
  - Section headers carry rules and instructions ("Cluster targets roll down… edits more than ±20% are highlighted", "Placed at month start and locked…"), against the header skill.
  - "Published & history" is a placeholder route.
  - The verdict strip repeats on Target setting and SE allocation (it should show on Achievement only).
- **Missing:**
  - The month-cycle view: what's due when (set → allocate → CM review → publish → lock cohorts).
  - Approval trail for target edits.
  - A cohorts-and-targets placement decision (memory, 7 Dec): cohort assignment and monthly targets live here, cohort *rules* in Settings.
- **Recommended shape (two groups of tabs):**
  - **Plan:** Targets (setting + allocation + changes) · Cohorts & gates · Incentive programs.
  - **Results:** Achievement · Incentive performance · Payouts & disputes.
  - A month-cycle stepper on top.

### B9. Action Centre (`#/vpactions`, 7 tabs): owns Q5, "what needs my decision"
- **Today:**
  - 4 KPIs repeated on every tab.
  - Tabs: Approvals, Escalations, Requests to CMs, Interventions, CM discipline (with 4 more KPIs, so 8 KPIs on one tab), CM stand-in, History.
- **Wrong:**
  - Counts disagree with Command Centre (N12).
  - The KPI row repeats on every tab, and CM discipline adds a second row.
  - CM discipline is oversight (Q4), not a decision. It belongs with CM & Team.
  - The categorisation is shallow (your reminder: "Action Centre needs complex categorisation").
- **Missing:**
  - One inbox with **type** (approval, escalation, dispute, request, intervention follow-up), **priority**, **SLA / age**, **owner**, **source module**, bulk actions, snooze and delegate.
  - "Waiting on CMs" as a first-class list.
  - A record of decisions (History is thin).
- **Recommended shape:**
  - One inbox: filter chips by type, priority, cluster and age; a row opens a side drawer with context and the decision buttons.
  - Tabs: Inbox · Waiting on CMs · Interventions (with the verdict) · History.
  - Move CM discipline and stand-in to CM & Team.

### B10. Reports & MIS (`#/vpreports`, 6 tabs): owns exports and the weekly / monthly reviews
- **Today:** Report library (4 cards with Generate), Executive review (KPIs, before and after, weekly trend, summaries), Requests to CMs, Data health, Saved & scheduled (**placeholder**), Export history (**placeholder**).
- **Wrong:**
  - Executive review repeats numbers from other modules with different values (N8, N14).
  - Two of the six tabs are placeholders.
  - The library has 4 reports, while the client works from a ~90-column KPI sheet.
- **Missing:**
  - The **client's existing MIS** rebuilt as a report (KPI sheet with ~90 columns, 30-minute refresh).
  - Custom report builder (columns, level, period).
  - Scheduling.
- **Recommended shape:**
  - Library (the client's sheets first) with preview.
  - Executive review (weekly / monthly, generated).
  - Data health.
  - Saved & scheduled, built.

### B11. Communications (`#/vpcomms`: Messages · Calls)
- **Today:** Needs your attention (approvals asked, replies, unseen announcement), messages and call history with AI summaries.
- **Wrong:** "Needs your attention" is styled as an AI block (sparkle) but the rule says no AI sparkle on attention.
- **Missing:** announcement compose with audience (all CMs / SEs / cohort) and read receipts (VP-12, VP-13 broadcast log).
- **Recommended shape:** the CM Communications module at national scope, plus Broadcast with a log.

### B12. Settings (`#/admin`, 8 sections)
- **Today:** My account, Access rights (read-only table), Campaign permissions, Business rules (**placeholder**), Config approvals, Rule audit, CM health model (**placeholder**), SE health model.
- **Your 7 Dec reminder:** Settings must also **control the CM dashboard**: thresholds, attention rules, nudge rules, cohort rules, health weights, which modules CMs see.
- **Missing:** everything editable. Business rules (idle, late start, zero order, drive-by, pace, fair-day, lapse, ramp, returns) and the health models are placeholders.
- **Recommended shape:**
  - Sections: Business rules (per rule: threshold, per-cohort override, preview of SEs affected, approval) · Health models (weights with a live distribution preview) · Nudge rules (moved here from Nudges or linked) · Cohort rules · CM dashboard (modules, defaults, alert thresholds) · Access · Audit.

### B13. UI audit of the modules not yet reworked (1440 · 768 · 390, with and without AI)

| Module | 1440 | 768 | 390 | What breaks |
|---|---|---|---|---|
| Command Centre | clean* | 5 | 5 | *The audit can't see the floating Quick actions bar covering table rows; seen by eye. View All links are 19 px tall at tablet and phone. A divider shows under the last row once tables turn into cards (≤ 900 px). |
| Daily briefing | clean | clean | clean | Nothing measurable (the issues are UX, B2). |
| Orders | clean | 1 | 17 | At 390 px the AI strip squeezes to 23 lines and the "Orders per SE" axis labels collide; the page scrolls 4 px sideways. |
| Beat plans | 6 | 6 | 33 | Cluster labels collide on "Visits per SE a day" and "Orders from beats" **at 1440**. At 768 the page title overlaps "Beat plan calendar". At 390 the page scrolls sideways (728 px). |
| Field activity | 6 | 19 | 12 | Map tiles spill out of the card at every width. At 768 the KPI footers overflow their cards and the SE list overlaps the map. At 390 it scrolls sideways (541 px). |
| Visits & calls | 4 | 5 | 5 | Minor: card padding; last-row divider at 768. |
| Nudges | 4 | 6 | 2 | At 768 the page title overlaps the "Send nudge" button. At 390 it scrolls sideways (686 px). The Rules table headers overlap at 1440 ("How it's sent" over "Actions"). |
| Campaigns | clean | clean | clean | Campaigns and CM requests are clean. **Sales impact:** cluster labels collide at 1440, and the AI strip squeezes at 390. |
| Targets & Incentives | clean | 1–4 | 1–4 | Last-row dividers at ≤ 900 px. Target setting scrolls sideways at 390 (448 px). The other 7 tabs are clean. |
| Action Centre | clean | clean | clean | Nothing measurable (the issues are UX, B9). |
| Reports & MIS | clean | 1–3 | 1–3 | Last-row dividers at ≤ 900 px. |
| Communications | 4 | 13 | 14 | The message list and thread overlap at tablet and phone. |
| Settings (Access) | clean | 1 | 1 | Last-row divider. |

**Shared causes (fix once, every page benefits):**
1. **Category-axis bar charts** (Weekly pace trend, Visits per SE a day, Orders from beats, Campaign sales by cluster, Orders per SE). Every one collides or truncates cluster names, even at 1440. Fix it in the chart component: short cluster labels (the design system's short names, e.g. "Hyd", "B&K", "N1"), rotated ticks below 700 px, horizontal bars on a phone.
2. **The KPI card padding** is 20 / 22 / 18 / 22 on Analytics, Beat plans, Field, Visits, Nudges and Campaigns. The system says 20.
3. **Tables that turn into cards at ≤ 900 px** keep the divider under the last card.
4. **The page header** (title + buttons + filters) doesn't wrap at 768 (the title overlaps the button on Beat plans and Nudges).
5. **The AI strip** doesn't stack at ≤ 640 (Part A).

---

## C. What I recommend we do, in order

1. **One number, one rule (blockers N1 to N15).** Build a single metrics layer, `P.vpMetrics()`, that every VP module reads for the four accountable KPIs, pace, projection, the SE roster base, presence, at-risk customers, approvals, payouts and campaign return. Then make the KPI cards on Command Centre, Analytics, Products and Customers render from it. Without this, every redesign below keeps contradicting itself.
2. **The shared responsive fixes** (Part A table and B13 list): header wrap, AI strip stacking, chart labels, list rows, KPI card padding, last-row dividers at ≤ 900 px, the floating Quick actions bar.
3. **Command Centre (B1)** to the four accountable KPIs, with one cluster view and one attention queue (same count as Action Centre).
4. **Action Centre (B9)** as one categorised inbox (your reminder).
5. **Targets & Incentives (B8)** regrouped as Plan / Results with a month-cycle stepper. Cohorts and targets placement as agreed.
6. **Campaigns (B7)**: the full create-campaign flow (your reminder: all SEs, city, cluster, store, cohort) and a campaign detail page.
7. **Settings (B12)**: editable business rules, health models and the CM dashboard controls (your reminder).
8. **Customers (A3)**: put back acquisition by CM, activation and next-step follow-through; shrink the map.
9. **Orders, Beat plans, Visits, Nudges, Reports, Communications, Daily briefing (B2 to B6, B10, B11)**: the cleanups listed in each section.

Every one of these goes through `partnr-ux-review` before it's built and both skills before it comes to you.
