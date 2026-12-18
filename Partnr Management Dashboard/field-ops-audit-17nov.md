# Field Operations audit — 17 Nov 2026

Scope: My Team + SE profile, Beat Plans & Field, Visits & Calls, Customers & Opportunities, Communications + Nudges.
Sources: design-system.md, PM sheet (16 Nov), client facts (12 Nov), prototype recordings (10 Nov) and the Salestrack NCR reference.
Mostly a code audit; findings that are marked "verify" have not been checked in the browser.
Severity: H = must fix · M = should fix · L = polish.

---

## 1. Client-fact contradictions (fix first)

| # | Page | Issue | Where |
|---|---|---|---|
| 1 | Beat | Manual beat edits are still defined: Add visit, Edit visit + note to SE, Change time, Reassign visit, Reassign wizard, absence-cover "Move N priority visits", "Accept all suggestions". | mod-beat.js 870–1030, 1473–1496, 273 |
| 2 | Beat | "Plans waiting for your approval", "every change here waits for your approval", "Manager-approved changes" card. Plans are AI-owned and need no approval. | mod-beat.js 1183, 904–906 |
| 3 | Beat | "SEs unavailable tomorrow, all covered" and leave-with-plan conflicts. Leave is approved in Darwinbox and there is no cover reassignment. | mod-beat.js 1184 |
| 4 | Beat | Cross-store visit moves are pushed into the approvals queue. | mod-beat.js 923, 995, 1495 |
| 5 | SE profile | "Editing today's plan" bar: Add visit, reorder, "Nearby add-ons … added when you approve", "Manager instructions" note. | mod-team.js 5085–5091 |
| 6 | Customers | 5-step Assign/Reassign/Transfer wizard, SE transfer requests the CM approves, "Reassign SE" on every row and in the header. The CM may reassign only a deactivated SE's customers. | mod-mechanics.js (live) 56–63, 1160–1310, 1364–1409, 1698–1705 |
| 7 | Customers | Data-stewardship tasks: Edit details, Flag duplicate, Confirm closed / Reject report, KYC approve / request correction, "missing from dark-store mapping". | mod-mechanics.js 248, 264–270, 1416–1488, 1697, 2062 |
| 8 | Customers, Comms | Manual beat inserts: "Add to beat plan", "Ask SE to visit", bulk "Add to Beat Plans", the task modal's "Also add to beat plan" option, and a "visits added to beat plans" toast. | mod-mechanics.js 855, 891, 1705; core.js P.modals.task; mod-actions.js 1091 |
| 9 | All | Actions beyond Call / Send nudge: Message (My Team per-SE action), Assign follow-up (Customers), free-text chat (Comms). | mod-team.js 156; mod-mechanics.js 856, 891, 1462 |
| 10 | All | **Area level still present**: "Area coverage" tab, "Dark store / Area" column, the "store · area" line on cards, rows, chat list and call detail, the area-campaign modal, CSV export, beat generator logic. | mod-beat.js 119, 229–243, 434, 1147, 1188, 1374, 1421, 1716; mod-comms.js 208, 291, 316, 368; mod-mechanics.js 67, 96, 1189; mod-team.js 47 |
| 11 | My Team | Reactivation-drive approver is the National Head, but local incentives are approved by SEP/VP. A "Simulate approve/reject" demo button sits in the real flow. | mod-team.js 1214, 1239, 1260 |
| 12 | Visits | "Not an issue" and the leftover vcDone "Marked reviewed" are review actions; reviewing isn't the CM's job. | mod-visits.js 5, 332, 392 |
| 13 | Beat | Focus-day cut-off is 10:00, which falls inside the 9:30–10:30 check-in window. "Plans generated at 06:30 on the day" contradicts the rolling 7/14-day plan. | mod-beat.js 1583, 1602, 1669, 1714 |

> Note: mod-beat.js has a legacy implementation (lines 108–1030) behind the current `bx*` one. Many items in rows 1–4 sit there. Delete it rather than hide it, because old deep links still reach it.

---

## 2. Numbers & logic

**High**
- **Visits & Calls › Orders likely missed.** The ₹ value uses a random 0.8–1.4 multiplier. Flags are sampled (22% / 30%), so the same interaction may or may not count. The rule also requires a recording, although every visit is recorded. The sub-line "visits and calls with no order" is wrong.
- **Visits & Calls › period filter.** It only knows Today and Yesterday; Week and Month silently show 3 days.
- **Visits & Calls › promises.** The list is limited to promises made in the selected period, so an overdue promise from 2 days ago vanishes under Today and "Overdue" is almost always 0.
- **SE profile.** "GMV this week ₹0" shows while the same SE has orders today.
- **My Team.** Total SEs, Behind pace and the attendance counts use different denominators. Off-duty is excluded only for Today in one place and always in another.
- **Nudges.** The period switcher filters nothing.
- **Nudges › Acknowledged %.** It divides by every nudge, including broadcasts and nudges that never asked for acknowledgement, and "Awaiting response" counts those forever.
- **Comms vs Nudges.** Call next-steps live in `D.cmTasks` and follow-ups in `D.tasks`, so "Overdue follow-ups" can show 0 while call actions are overdue.
- **Customers.** One status gets two colours on the same page: Transacting `#4fae84` vs `#5cb88e`, and At risk amber vs pale blue. Reassignment is also described as "automatic" while a manual queue exists.

**Medium**
- **Beat › execution history (MTD).** Days worked + unavailable always sums to 10, but MTD is about 14 days. The header says "Today's field execution" under MTD. "SEs below plan 11/48 · 23% of SEs with a plan" uses two different denominators.
- **Visits & Calls › counts.** The Needs review badge, the All-tab "AI flags" column and the AI strip's "N things to review" count three different things.
- **Visits & Calls › Visit-to-order.** The tooltip says "ordered within 24 h", but the code counts outcome = Order placed.
- **Visits & Calls › colour thresholds.** Four different sets: 90/80, 90/60, 80/60, 90/70.
- **Visits & Calls › "SEs who get orders from them".** This is relative to the team rate, so about half are always "below".
- **Visits & Calls › promise seed.** The "12 due today" seed mutates shared data the first time the page renders.
- **My Team.** "The AI beat plan has already moved their customers to other days" is a hard-coded claim. The SE profile's "Change history" depends on Manager-sourced visits, which shouldn't exist.
- **My Team › incentives.** The monthly (₹3,500 at 49) and weekly (× ₹150) incentive maths coexist, so the same SE can show two different offers.
- **Comms.** The sidebar badge mixes overdue tasks and overdue nudges. The Messages tab count, the Calls tab (missed only) and the header unread count are three different totals. Thread history caps nudges at 4 days / 4 items, so it disagrees with Nudge history.
- **Customers.** "Mechanics" vs "customers" naming is mixed. The 7-day SLA is unconfirmed but not flagged. Pool AOV compares different populations.

---

## 3. Design-system violations

| Sev | Issue | Where |
|---|---|---|
| H | **Left strokes**: `.tm-card{border-left:4px}` on SE cards, `.cm-li.on` inset 3px on the selected chat. Separators in beat.css 221, 268, 385. | mod-team.js 164; mod-comms.js 527 |
| H | **Yellow/amber and purple in bars/graphs**: Behind `#e2a400`, gold bars, solid status bars instead of the mid-blue gradient, purple headings `#7c4ddb` in the reactivation drawer, map legends red→yellow→green. | mod-team.js 251, 481, 1277–1388; mod-mechanics.js 577, 589 |
| H | **Manrope** font on customer map labels (should be Inter / Geist). | mod-mechanics.js 617 |
| M | **Two or more KPI styles**: tm5 gauge cards (My Team), Pool `kcard`, Beat KPIs with 2–3 sub lines, Nudges KPIs with `sub:`. Only the Customers KPI style should exist. | mod-team.js 496–509; mod-mechanics.js 999; mod-beat KPI row; mod-nudges.js 41–44 |
| M | **Sub-text under labels and titles** on almost every card header: My Team sec5/secH and drawers, Nudges cards and rows, Customers reassign/picker lists, Visits Type/Promise cells, Comms chat rows. | many |
| M | **Tables not using `P.table`**: Customers wizard table, Comms call log with sticky date headers, the Visits photo column (one-off). | mod-mechanics.js 1291; mod-comms.js 309–321 |
| M | **Shadows** on the Comms call window and AI element; off-palette yellow ring `#f5c75b`. | mod-comms.js 549, 566, 575, 607 |
| M | **Switchers/filters on the left**: Nudges follow-up pills, Comms list filter, Customers pool selects, Visits "Show all", My Team sort link. | various |
| L | Hard-coded hex everywhere instead of tokens; inline font sizes; orange "Late" clashes with the Orange cohort colour. | — |

---

## 4. AI insights that restate numbers (no reason, no action, or misplaced)

| Page | Insight | Problem | Better |
|---|---|---|---|
| Beat | Execution summary "X of Y visits done, N behind" | No reason, no action. | Name the cause (late starts / long visits / customers closed) and offer "Nudge N SEs". |
| Beat | Coverage "biggest gap in <area>" | Uses the area level and has no lever. | Name the dark store, why it is uncovered, and offer "Set focus day". |
| Beat | Plans summary | Built around approvals that don't exist. | "AI changed N plans overnight — mainly X because Y". |
| My Team | Total SEs AI text | Restatement plus an unverified claim. | Drop it, or say who is off and what it costs. |
| My Team | "Slowest store" when all are on pace | Noise. | Suppress when nothing is behind. |
| My Team | Insight CTA opens a list to "call or nudge each" | Scales with headcount. | Make one bulk nudge the default. |
| Visits | AI strip (₹ missed, count, names) | No reason (price / stock / competitor); shown on every tab, including Quality. | Lead with the top reason plus one action; make it tab-specific. |
| Visits | vcGroup / vcSes pop-up lines | "N of M SEs do this" is pure restatement. | Add the cause and "Nudge the N in the red band". |
| Customers | Geo panel "X% never ordered, N KYC-verified" | Restatement; its placement duplicates the main strip. | Merge into the main strip with a reason. |
| Customers | Pool "all auto-assigning — no action needed" | Takes space for nothing. | Hide it when there is nothing to do. |
| Comms | AI Summary / genSum | Built from the open task list, not the call; no risk or "why". | Summarise the call: commitments, risks, what changed. |
| Nudges | — | No AI layer at all; Suggested nudges (CM-14) isn't linked here. | Show suggested nudges here. |

Good examples to copy: the Customers reorder insight (it gives a reason and a link) and the My Team summary "X is behind because its SEs {driver}".

---

## 5. KPIs

The CM is accountable for **new customers, Partnr GMV, unique ordering customers and retail GMV**. None of the Field Ops pages leads with them.

| Page | Today | Problem | Proposed |
|---|---|---|---|
| My Team | Total SEs · Checked in · Behind pace · Needs attention | All hygiene; "Checked in" means nothing after 10:30. | Retail GMV vs pace · Partnr GMV · New customers · Unique ordering customers. Each line underneath names the number of SEs behind. |
| SE profile | 6 cards, now with a period switcher | Fine. | Add the pace chart (D/W/M) and brand/category mix (see §7). |
| Beat | Visits done · below plan · visits generating orders | Two to three sub-lines per card; only one outcome. | Visits done · SEs behind plan · Visits→orders · AI plan changes today. Late or not-checked-in only as an exception. |
| Visits & Calls | Visit-to-order · Orders likely missed · Customer promises · Visit checklist | Random ₹ value; visits only (calls ignored); no complaints KPI. | Conversion across visits and calls · Orders likely missed using the customer's usual order · Promises kept % (N overdue) · Visit & call quality · Complaints not logged. |
| Customers | Total · First order · Reactivated · Avg orders/customer | Total and avg orders are vanity/hygiene; no GMV. | New customers · Unique ordering customers · Partnr share of spend · GMV at risk (lapsing). |
| Nudges | Sent · Acknowledged % · Awaiting · Follow-ups | Activity only; wrong denominators. | Nudges acted on within 24 h · Acknowledged % (ack-requested only) · Overdue follow-ups · SEs reached. |
| Comms | none | — | SEs not contacted in 7 days · Missed calls not returned · Overdue commitments. |

---

## 6. Use cases that don't match user problems

- **Communications is one-to-one chat with up to 50 SEs**, sorted by most recent. Nothing puts exceptions first and there is no bulk send with deduplication, so it breaks the "more SEs ≠ more manual review" principle. Chat also overlaps nudges, and nothing says which one to use.
- **"Calls & messages" appears three times**: Nudges tab, Communications and Admin.
- **The reactivation-drive wizard sits in a My Team drawer.** It belongs in Incentives.
- **"Nearby add-ons" on the SE profile** is SE-level routing detail, not CM work.
- **"Products to pitch" sits on the Nudges header.** It is a focus-day / campaign lever.
- **Suspicious visits stop at a nudge**, with no escalation path to the National Distribution Head.
- **Complaints get "log it" nudges** but no owner and no age.
- **The geo map leads the Customers overview.** At 50 SEs it is heavy; the exception strip should come first.
- **Demo artefacts are still in the real flow**: a simulated incoming call after 25 s, `cmDemoMsg`, and "Simulate approve/reject".

---

## 7. Missing (PM sheet + prototypes + Salestrack reference)

| Sev | Missing | Source |
|---|---|---|
| H | **CM ↔ SE last call + AI summary + dated next-step checklist** on the SE profile | PM CM-43 (confirmed), Salestrack |
| H | **WhatsApp template library** (17 codes); only 4 hard-coded templates today | PM CM-62 |
| H | **Leading accountable KPIs** on the team and customer pages (see §5) | Client 12 Nov |
| M | GMV vs target **pace chart** (Daily / Weekly / Monthly) on the SE profile | Salestrack |
| M | **Brand mix + category mix MTD** with a team tick, per SE | Salestrack, Category Brand Pulse |
| M | **Field discipline**: first-visit time for 30 days, coloured by orders | Salestrack |
| M | **Category movers**: biggest ₹ drops and gains, MTD vs LMTD | Category Brand Pulse |
| M | **Qualifying orders ≥ ₹1,500** (qualifying OPD) as a KPI | PULSE |
| M | Customer book columns: **L90D, last month**, Lapsing chip on the Customers page | Salestrack |
| M | **Stand-up prep view** (yesterday's exceptions + today's focus) | PM Stand-up |
| M | **Focus day reachable from My Team and the SE profile** | Client 12 Nov |
| M | **Deactivated SE → reassign customers** flow (the only allowed reassignment) | Client 12 Nov |
| M | Call SOP review, call-assist usage, **rule-based fallback** when a summary is unavailable | PM CM-84, 86, 73 |
| M | VP / National Head broadcasts in the CM inbox; alerts inbox linked | PM CM-17, 11, 12 |
| L | "Sell next" SKU per customer; Repeat-purchase task type; store-type filter (Franchisee / plan DS) | Prototypes |
| L | Leave shown with dates and a "Darwinbox" source label | Client 12 Nov |

**Don't copy from the prototypes:** the ASM layer and cross-ASM tables (VP view only), SE-side task assignment, and manual beat edits.

**PM sheet items to update:** CM-25 "Leave impact & selective reassignment" and CM-22 "Manager overlay" both conflict with the 12 Nov facts; CM-20 should be renamed "Dark store coverage".

---

## 8. Suggested fix order

1. Remove the client-fact contradictions (§1): legacy beat code, approvals, reassign and transfer, edit and KYC, manual inserts, area labels, extra actions.
2. Fix the number logic (§2): random ₹ value, period filters, promise window, denominators, one task store.
3. Lead every page with the accountable KPIs and rewrite the AI lines to give a reason and an action (§4, §5).
4. Clean up the design system: left strokes, yellow and purple, one KPI style, sub-text, `P.table`, switchers (§3).
5. Build the missing features in the order shown in §7.
