# Campaigns: how every number is worked out today, and what it should be (18 Nov 2026)

This is about the **current Campaigns module** (`#/campaigns`, `js/mod-campaigns.js`). It follows the user's definition of 18 Nov: **global campaigns** are set by the VP or National Distribution Head and the CM can only follow them; **local campaigns** are drafted by the CM and sent upward as a request.

## 1. What each number means today (read from the code)

| Number on screen | How it's calculated today | Problem |
|---|---|---|
| **Campaign GMV ₹30.3 L** | The **full value** of every order that "counts" for any campaign, inside the period picked at the top (MTD by default). An order counts when: the customer is in the campaign's audience (meets the objective's rule, e.g. "inactive", and belongs to one of its SEs); the order is dated inside the campaign; it meets the objective's rule (contains a focus product, or is a first / ₹1,200+ order); and it isn't cancelled or returned. Each order is counted once even if two campaigns claim it. | Nothing links the order to the campaign except "this customer was in the list and ordered". A ₹6,000 order with one ₹210 brake shoe counts as ₹6,000. It mixes Partnr, cross-sell and win-back GMV, includes October campaigns, and isn't one of the CM's numbers. **Not defensible.** |
| **Customers converted 600** | Audience customers who placed at least one qualifying order inside the campaign's dates, counted once across campaigns. | The same weak link: "was in the list and ordered". It adds first orders, reactivations and product buyers into one number. |
| **Contacted** (inside "1,339 contacted of 2,512") | A customer is "contacted" if they had a logged visit or call in the last 3 days on a matching beat-plan visit. **For earlier days the prototype simulates contacts with a random draw.** | Partly invented sample data. In the real product it needs the SE app to record "campaign pitched" on the visit (the client's SE prototype already has a "Mark pitched" action). |
| **Vs expected 73%** | Expected by today = target × working days used ÷ working days in the campaign: a straight line from 0 on the start date to the target on the end date. | The arithmetic is fine. But the **target** it rests on was made up by the prototype: audience size × an average rate from "comparable campaigns" or a default. A CM couldn't explain where 105 came from. |
| **Health / Status** | Achieved ÷ expected: on pace at 100%+, slightly behind at 85–99%, behind under 85%; "too early" in the first 1.5 working days. | Fine once the target is real. Rename it "Status". |
| **Execution 41%** | Audience customers contacted ÷ audience size, shown next to the share of campaign time used. | It depends on the simulated "contacted". |
| **Effectiveness 21% · "vs 33% usual"** | Contacted customers who ordered **after** an SE contact ÷ customers contacted, compared with completed campaigns of the same objective ("no history" when there are none). | The "after an SE contact" link uses the attribution rule the client hasn't agreed. "No history" shows on 3 of 5 rows. |
| **Customers in live campaigns** | Unique audience customers across live campaigns, split into not contacted / contacted, not converted / converted. | It rests on the same two weak links (contacted, converted). |
| **Remaining opportunity 1,173** | Audience customers not contacted yet, plus the "to go" amount per campaign. | No CM lever, and its rows don't add up to its headline (1,788 vs 1,173). **Cut.** |
| **Needed per day 14** | Remaining target ÷ working days left. | It's the pace needed to still hit the target. That's a footnote to progress, not a KPI. |
| **Contact → order 45%** | The same as Effectiveness. | Same issue. |

**Bottom line:** the only campaign numbers that are solid today are the **audience** (who is in it) and the **dates**. Anything that says "caused by the campaign" depends on an attribution rule the client hasn't agreed, or on simulated contacts.

## 2. How to measure a campaign without unsettled attribution

A campaign has three solid facts: **scope** (which SEs and stores), **dates**, and **what it promotes** (products, or a goal metric). So measure what happened **in scope, inside the dates, on the thing promoted**, and compare it with the same scope's normal level. That is how campaign dashboards usually report: result vs target, and lift vs baseline.

| Measure | Definition (one line, shown in a tooltip) |
|---|---|
| **Result** | Product campaign: **sales of the promoted products only** (line value, not whole orders) by in-scope customers inside the dates. Goal campaign: the goal metric for in-scope SEs inside the dates (e.g. new customers, Partnr GMV, unique ordering customers). |
| **Target** | Global campaign: set by management and shown as given. Local campaign: proposed in the request. **Recommended = the same scope's baseline × (1 + uplift)**, with the default uplift at 10–15%. That matches how the client already sets dark-store targets (last month + 10–15%). |
| **Baseline** | The same scope's result over the same number of working days just before the campaign. |
| **Lift** | Result ÷ baseline − 1. This answers "did the campaign move anything?" without attribution. |
| **Should be at by today** | Target × working days used ÷ working days. Replaces the word "expected". |
| **Status** | On pace (result ≥ should be at) · Behind · Too early (first 2 working days) · Ended: hit / missed. Red only for Behind and Missed. |
| **Forecast** | Result so far + current daily rate × working days left. It goes in the progress card's footer, not a KPI. |
| **Customers who did it** | In-scope customers who did the promoted action inside the dates (bought a promoted product, placed a first order, ordered again after 60+ days). Labelled "in campaign scope", never "converted by the campaign". |
| **Execution** (SE side) | Visits where the campaign was pitched ÷ visits made by in-scope SEs, from "Mark pitched" in the SE app. Until that exists: target customers visited ÷ target customers. |
| **Conversion** (SE side) | Pitched customers who then bought ÷ pitched customers. It needs the attribution rule, so it's labelled **Provisional** until the client agrees one. |

## 3. The module, rebuilt on the user's definition

**Overview (`#/campaigns`)**
1. **Title row:** "Campaigns", with "Request a campaign" on the right. A meta line: "As of 10 Nov 15:50 · campaign to date".
2. **KPIs (3):**
   - Live campaigns on pace (n of N, with a "Behind" chip).
   - SEs behind on a live campaign (n of N).
   - Your requests waiting for a decision (n, with whom).

   Campaign GMV and Customers converted are cut.
3. **All campaigns** (one table), with status tabs **Live · Scheduled · Requested · Completed**. Drafts go; a draft is just an unsent request.

   | Column | What it shows |
   |---|---|
   | Campaign | Name and what it promotes: products (e.g. "Partnr 20W40 + 1 more") or a goal ("New customers") |
   | Type | **Global · set by Rakesh (NDH)**, or **Local · requested by you** |
   | Scope | e.g. 22 SEs · 8 dark stores |
   | Dates | Start–end, with days left |
   | Result vs target | Bar with a "should be at" tick, and "49 of 105" |
   | Lift vs before | e.g. +18% |
   | Status | |

   A row opens the campaign. Execution and Effectiveness move to the campaign page as the reason why it's behind.
4. **SEs on live campaigns** (one list, no switcher): **Behind** first (gap labelled **Execution** or **Conversion**, with Call / Nudge on the row), then a short **Top performers** section of 3 rows. No "Review SEs" button.
5. **Dark stores on live campaigns:** every store with **Status** (On pace / Behind), result vs target and lift, sorted behind first. "Focus day" appears only on behind rows.
6. **AI insights for you (max 3):** only things the CM can do. For example:
   - "Ballabgarh's 3 SEs pitched on 21% of visits; nudge them or set a focus day."
   - "7 SEs are under 50% on reactivation; request a local campaign for them" (opens the request, pre-filled).
7. **Past campaigns:** each with its result vs target, lift, and the SEs and stores that over- and under-delivered.

**Campaign page (`#/campaign/<id>`)**
- **Header:** name · Global or Local (who set it) · what it promotes · who it's on (SEs, stores) · dates and days left · Status.
- **KPIs (4):**
  - Result vs target, with "should be at" and the forecast in the footer.
  - Lift vs before.
  - Execution: share of visits where it was pitched.
  - SEs behind (n of N).
- Below the KPIs:
  - **Progress chart:** result, should-be-at line, target.
  - **SE table:** target, result, status, gap; Call / Nudge.
  - **Dark-store table:** on pace and behind.
  - **One AI line.**
- **Removed:** "4 notes about this data", "What can change while it's live", "Needed per day" as a KPI, the customer list, Business outcomes with three GMVs, and the "SE earns ₹5 per unit" column.
- For a local campaign the CM requested: the request's status and the approver's comments.

**Request a campaign (the form)**
1. **What it promotes:** specific products (and optionally a live offer, view only), or a goal (Partnr GMV, new customers, unique ordering, reactivation).
2. **Who:** cohort, city, dark store, or specific SEs (with exclude). The summary shows who is in and how many target customers they have.
3. **Primary goal and target:** the target is pre-filled as the baseline × (1 + uplift), with the working shown. Any specific target it promotes, if relevant.
4. **Dates.**
5. **Incentive (optional):** the CM designs it; SEP/VP approve it.
6. **Review and send:** the approval route (NDH, and the VP where needed), with issues sorted Blocking / Conflicts / Information.

Statuses: **Requested → Approved / Changes requested / Rejected → Scheduled → Live → Completed.**

## 4. Data the real product will need (to raise with the client)
1. A **"Mark pitched / campaign" tag on SE visits** in the SE app. Without it, execution can only be "target customers visited".
2. The **attribution rule** (24 h after a visit / 2–3 h after a call was discussed), only for the Conversion gap. Everything else works without it.
3. **Where global campaigns come from**: which system, and whether it has products, scope, dates and target.
4. **Approval for local campaign requests**: who approves, and how fast.
