# Field Operations audit, pass 2 (17 Nov 2026, after V491)

**What was checked:** each page in the browser (real numbers cross-checked) plus a code review. Customers was checked in a test copy running the live `mod-mechanics.js`.
**What stayed fixed:** the KPI rows are kept as approved. Below, only their numbers, definitions and styling are flagged.
**Severity:** H = must fix · M = should fix · L = polish.

---

## Fixed since pass 1 (confirmed)

- **No manual beat editing or approvals.**
  - Beat page: no Add visit, Edit, Reassign, approvals queue, "all covered" or leave-cover.
  - SE profile: no edit bar.
  - Focus-day cut-off is now 09:30.
- **Customers:** the reassign/transfer wizard, transfer approvals, Edit details, Flag duplicate, KYC actions and beat inserts are all stubbed out.
- **Extra actions removed:** "Message" is gone from My Team and the SE profile. Visits & Calls no longer has "Not an issue" or "Mark reviewed".
- **No area labels:** removed from My Team, Communications and Customers.
- **Left strokes removed** on SE cards and the selected chat.
- **Visits & Calls:**
  - The ₹ value of missed orders no longer changes on refresh, and it is based on the customer's usual order.
  - The period filter works.
  - Overdue promises from earlier days show up.
  - The badge, tiles and AI counts agree: 240 / 285 / 499.
- **Communications and Nudges:** one commitment list; deduplication and a cap of 3 per SE per day; the Nudges period filter works; exceptions sort first in Communications.
- **AI lines with a reason and an action:**
  - Beat execution: "late starts → Nudge 16".
  - Coverage: "→ Set focus day".
  - Plans: "AI changed 15 plans because…".
  - Territory: "Okhla 32% fewer visits → Nudge 3".
- **SE profile:** gained the D/W/M pace chart and the brand/category mix.

---

## 1. Numbers & logic — the biggest problem area

### My Team & SE profile
| Sev | Issue | Observed |
|---|---|---|
| H | **"No activity for 4–5 days"** shown for SEs who checked in today and have visits and orders (Sunil, Prateek, Neha, Ritu) | Profile: "No activity for 5 days · Checked in all 5 days" + 6 orders today |
| H | **The period switcher doesn't drive the tables.** On "Today", Team composition, All SEs GMV, Territory and Performance insights still show MTD. | ₹76.8 L, "of ₹4.20 L" month targets on Today |
| H | **Dates are stale.** | Charts end 10 Nov; "Week 46 · 9–15 Nov"; the Attendance calendar marks 10 Nov as Today; an order is stamped "Today 19:38" at 15:50 |
| H | **SE profile GMV ₹0 while orders exist** (still open from pass 1) | "GMV ₹0 · Buying 7 · 7 orders"; the Orders tab shows 6 orders today, ₹16.9k |
| H | **The same SE has different targets on different pages** | Partnr month target ₹26,390 (My Team) vs ₹76,000 (profile); new customers 22 vs 25 |
| H | **KPI denominators differ** | 45 scheduled vs 48 in Territory "42 of 48" |
| M | **Partnr share on one profile reads 20% / 30% / 27% / 30%**; the brand mix sums to about ₹3.7 L vs ₹59.8k MTD | — |
| M | **Behind pace counts disagree.** The KPI and Performance insights give different numbers, while team sales are "103% of expected". | 12 behind vs 72% on pace (13–14 behind) |
| M | **Attendance tab** | "Late 7 of 22 days" with 10 days elapsed and 1 late day shown; check-ins at 07:50 outside the 9:30–10:30 window; 9:28 marked Late, 9:52 On time |
| M | **Orders and Visits & Calls tabs on the profile disagree with the rest** | 22 vs 23 vs 101 orders; Visits & Calls says "0 visits" while My Team shows 39 |
| M | **Filters only scope part of the page** (Cohort = Yellow still lists all cohorts; recommended-action values shift) | — |

### Beat Plans
| Sev | Issue | Observed |
|---|---|---|
| H | **Coverage numbers contradict each other** | AI says "Okhla 29" while the card says "Rohini 25"; high priority 195 vs 184; the Okhla row has 7 "not visited" but only 6 "in plans" |
| H | **Priority numbers disagree** | KPI 43/130 vs Needs intervention "30 open · 22 overdue" |
| H | **KPI labels and rules differ between Today and MTD.** Today shows "SEs behind schedule" / "Priority visits remaining"; MTD shows the approved "SEs below plan" / "Priority visits not completed". The behind rule and denominator also differ (45 vs 48). | — |
| M | **Behind SE counts disagree** | Needs intervention "Review 17" vs KPI/AI 16 |
| M | **MTD days are out of 8**, but MTD to 17 Nov is about 14 working days | — |
| M | **MTD planned ≠ completed + not completed** | Karan 71 vs 70; Himanshu 86 vs 85 |
| M | **"Time for 4" is a constant for every SE.** Idle SEs with 0 visits at 15:50 (Prateek, Neha, Sunil, Arif, all of Okhla) aren't flagged. | — |
| M | **Plans header uses the old date** | "Today · Tue 10 Nov" |
| M | **"Uncovered" means not in today's or tomorrow's plan**, but plans run 14 days, so the gaps are overstated (312 of 586) | — |
| L | **Pending and overdue are merged** | "258 pending" includes overdue |

### Visits & Calls
| Sev | Issue | Observed |
|---|---|---|
| H | **Overdue promises never reach Needs action.** Flags only come from interactions in the selected period. | KPI 22 overdue, no promise tile on Today |
| H | **Visit-to-order mismatches.** The KPI covers visits only, while its drill-down, insight and the Quality card use visits + calls. The tooltip says "ordered within 24 h", but the code counts outcome = Order placed. | — |
| H | **Orders likely missed** checks only that interaction's order, so a later app order still counts as missed | — |
| M | **Colour thresholds differ** between the KPI and the pop-ups | 40/32 vs 40/30 |
| M | **The checklist % is averaged three different ways** (KPI, pop-ups, old qAvg) | — |
| M | **Customer promises doesn't follow the period.** Under Yesterday it still reads "12 due today". The kept % definition inflates it and isn't explained. | 260 · 22 · 12 on every period |
| M | **Complaints not logged is still random** (rnd < 0.88) | — |
| M | **"347 visits and calls" is really a de-duplicated item count** | 364 actual |
| M | **Last month shows "nothing went wrong"** instead of "no data" | — |

### Communications & Nudges
| Sev | Issue | Observed |
|---|---|---|
| H | **Awaiting response "overdue" disagrees with the overdue card.** The KPI counts High priority over 60 min; the card uses windows per priority. | 13 vs 18 (7 days); 5 vs 6 |
| H | **Acknowledged % divides by all nudges again**, including broadcasts and ones that never asked for acknowledgement. The bug came back with the restored KPI. | 24/64 = 38%; only 37 asked |
| H | **Awaiting response counts broadcasts and no-ack nudges forever** | 40 |
| H | **Open follow-ups KPI ignores call commitments** | KPI 20 open vs tab 23 |
| M | **Open follow-ups and the sidebar badge (21) ignore the period**; the other KPIs follow it | — |
| M | **The unread count ignores the cluster/city/store filters** | — |
| M | **Only 2.9 days of nudge data** | 7 days = MTD = all (64) |

### Customers (most fixes need `mod-mechanics.js`)
| Sev | Issue | Observed |
|---|---|---|
| H | **Comparison chips break** when the previous window falls outside the 45 days of data | New "▲580%", Reactivated "up from 0" |
| H | **The detail coverage card contradicts itself** | "Well covered 90/100" next to "Not planned · no contact in 3 days" |
| M | **"New" means two different things** | 137 added vs New 102 |
| M | **Coverage panel denominators differ** | "45% of customers" vs "15% of buyers" |
| M | **Status naming is mixed** | Active vs Transacting |
| M | **Detail AI and Purchase trend use different windows** | ₹2,570 vs ₹4,860/week |
| M | **"30 days to 10 Nov"** ignores the selected period and uses a stale date | — |
| M | **"Last visit 25 Oct" but no visit in History** | — |
| L | **Pool high-value count differs by place** | 42 vs 43 |

---

## 2. Design-system violations

| Sev | Issue | Where |
|---|---|---|
| H | **Left strokes still in CSS:** selected My Team table row (inset 3px navy), `.bx-i` 2px red, `.bx-li.urg` inset 3px | team.css:206; mod-beat.js:1968; beat.css:36 |
| H | **Yellow in a graph:** Plans "Not started" status bar `#e8bd52` | Beat › Plans |
| H | **Open Pool KPI row wraps 3 + 1**, because the CSS forces 3 columns but there are 4 cards | customers.css ~42 |
| M | **Drop shadows:** Beat KPI cards, Customers `.cx-pst` / `.cx-kstatic`, map panels | beat.css:7; customers.css:23; mod-mechanics.js 2298 |
| M | **Purple outside AI elements:** Beat coverage "why" text `#4b2aa8` and icons; Communications summary headings `#3f2fa8` and `.cm-vs.on` ring | mod-beat.js 2055–2089; mod-comms.js 286, 755 |
| M | **Cards use an 8px radius** instead of 20px on Visits & Calls cards and tiles | refresh.css 2947, 2953 |
| M | **Sub-text under labels is still everywhere:** KPI feet (Nudges, SE profile, Beat units), table cells, leaderboard, Visits tile `small`, pop-up rows, Communications rows, Customers rows and detail | all pages |
| M | **SE profile has three period switchers** (page, KPI row, Orders/V&C tabs) | SE profile |
| M | **Filters / switchers on the left:** All visits & calls filters, Communications "Show" filter | mod-visits 289; mod-comms 299 |
| L | Two pill systems in the Visits pop-up; quality bars coloured by status instead of the gradient; dangling "Noida Sector 18 · " separator; a "SAMPLE" badge and the "sample history" banner in the product UI; Indian state labels on the Customers map; hard-coded hex values | — |

---

## 3. Use cases not matching the user problems / out of scope

| Sev | Issue |
|---|---|
| H | **Beat itinerary still has a "Message" button** (mod-beat.js:1751). |
| H | **Customers:** the only allowed reassignment (customers of a deactivated SE) has **no entry point**, even though 28 "SE departure" customers sit in the pool and the footer says "under Reassign". |
| H | **Customers:** the Pool AI line pushes leave-driven reassignment ("stuck in reassignment … SE on long leave"); the detail page still has a "KYC queue" button and "transfers follow the approval workflow" copy. |
| M | **Customers:** a Pool "Reassignment" filter for Sales ops states; "Request follow-up" buttons and copy; "Share with SE"; the customer's phone number shown; SE-only filters (Performance band, Attendance) on customer pages. |
| M | **Beat:** "06:30 · AI / regenerated / plans again at 06:30" copy implies a same-day plan, when plans roll 14 days; "Ask <SE> to visit" on 312 rows scales with headcount. |
| M | **Communications:** free-text chat with no rule for chat vs nudge; no bulk send on the page; demo code (`cmDemoIn`, `cmDemoMsg`) still present. |
| M | **Nudges:** rows offer only Resend (no Call), and commitments offer only Nudge; no bulk "Resend to N not acknowledged"; no escalation path. |
| M | **Visits & Calls:** complaints have no owner and no age; suspicious visits end at a nudge with no escalation; Needs action has 240 items a day (167 "orders not placed"), which isn't exception-first. |
| M | **My Team:** the reactivation-drive wizard still lives in a My Team drawer (belongs in Incentives); Attendance leads with 48 per-SE cards. |
| L | Leftover `m.area` / `topArea` code in Beat (itinerary call card shows area at mod-beat.js:1744); dead edit-draft markup. |

---

## 4. AI insights — numbers only, no reason, or misplaced

| Page | Insight | Problem |
|---|---|---|
| SE profile | Performance Intelligence "No activity for 5 days · checked in all 5 days" | Contradicts itself and gives no reason. |
| My Team | Recommended actions "6 SEs not active > 3 days → Review" | Built on the wrong inactivity rule; "Review" just opens a list. |
| My Team | Team effectiveness "222 fewer buying customers across 12 SEs…" | Stacked numbers, no cause. |
| SE profile | Orders tab "22 vs 27, Partnr 27%" | Restates numbers. |
| SE profile | Attendance "3 yet to check in … 5 h 35 min after reporting" at 15:50 | Stale noise. |
| Beat | MTD summary | Restates all four KPIs, no cause or action. |
| Beat | Plans "45 of 48 have a plan · tomorrow 441" | Doesn't say why tomorrow drops from 526 to 441. |
| Beat | Coverage line | One lever for 18 stores; doesn't say why plans skip customers (capacity? follow-ups not fed in?). |
| Visits & Calls | Top reason "would order later" | This is the fallback value, not a real reason. |
| Visits & Calls | vcSes pop-up causes | Hard-coded claims, not computed. |
| Visits & Calls | AI strip | Sits above the KPIs and repeats KPI 2 word for word. |
| Nudges | — | Still no AI layer; Suggested nudges (CM-14) is missing. |
| Communications | AI summary | Without a call it falls back to "N follow-ups open"; there's no page-level summary now the strip is gone. |
| Customers | Opportunity cards | "Review…" plus free text, no Call / Send nudge; "Rohini, Sahibabad +16 more" isn't useful; the detail page repeats the reorder point three times. |

Good patterns to copy: **Customer Book Intelligence** and the **Territory** line (reason + one action).

---

## 5. UX & placement

- **My Team:** Team composition sits above Recommended actions, so the exceptions fall below the fold. The "Needs attention" column truncates with "+2 more". The same metric is named three ways: Transacting / Buying / Ordering customers. Internal "NC1 + NC2" codes show in the total row, and a fourth region level appears in the profile header.
- **Beat:** the same four KPIs repeat on every tab. Field Activity lists all 48 SEs without collapsing those on pace. Coverage CTAs are navigation, not levers. "Changed by the AI" shows 4 of 15 changes instead of grouping them by reason.
- **Visits & Calls:** the Promises "% kept" line sits between the header and the table; the "See N" link placement varies by tab.
- **Communications:** the right pane is empty until an SE is picked; exceptions are only reachable through the "Show" dropdown; SEs with no conversations make a long A–Z tail.
- **Nudges:** the overdue card's "View all" opens unfiltered history; the period switcher sits in the header but Follow-ups ignores it.
- **Customers:** the detail header has "Send nudge" but no "Call SE"; the big geo map is the second block (a cluster/city table would fit 2 clusters); 6 opportunity chips with no priority; an empty Actions column in the Pool.

---

## 6. KPIs (approved rows kept, so only definitions and missing items)

| Page | Fix the definition | Missing (show elsewhere on the page, not in the KPI row) |
|---|---|---|
| My Team | One denominator (scheduled = 45). "Checked in today" should switch to "not working" after 10:30. | The four accountable metrics (retail GMV, Partnr GMV, new and unique ordering customers) appear only as table columns. A compact "accountable vs pace" strip under Performance insights would help. |
| SE profile | Cards have sub-lines; "Assigned customers" and "Orders per customer" are vanity metrics. | — |
| Beat | Today should use the approved labels and the same "below plan" rule and denominator as MTD. Remove the dead `bar:` data. | No accountable outcome from visits on the page. |
| Visits & Calls | Tooltips need to match the code (24 h, visits vs visits + calls, kept %, checklist average). The promises card should follow the period or say "current, all dates". | Conversion across visits and calls; complaints not logged; call-assist usage. |
| Nudges | Acknowledged and Awaiting should count only nudges that asked for acknowledgement. The overdue delta should equal the overdue card. Open follow-ups should include call commitments. | "Acted on within 24 h" and "SEs reached" are computed but never shown. |
| Communications | — | No KPI row: SEs not contacted in 7 days, missed calls not returned, overdue commitments. |
| Customers | The rendered row (live `mod-mechanics.js`) is Total · New · Reactivated · Avg orders. Transacting, Inactive and Never ordered only show in the map panel. **Please confirm which row was approved.** | Partnr GMV, retail GMV, unique ordering customers, GMV at risk. |

---

## 7. Gaps vs PM sheet & prototypes (still open)

- **H:** Suggested nudges (CM-14) on Nudges.
- **H:** A reassign queue for a deactivated SE's customers (client-confirmed).
- **M:** Next-day "what changed tomorrow" summary (Beat).
- **M:** Route-efficiency / long-travel exceptions.
- **M:** A list of active focus days.
- **M:** A 10:30 not-checked-in summary.
- **M:** Drive-by warnings in Beat.
- **M:** Team customer lifecycle book.
- **M:** Column picker, export and bulk nudge on the All SEs table.
- **M:** SE persona.
- **M:** Customer book L90D and last-month columns, and the Lapsing chip.
- **M:** VP broadcasts in the CM inbox.
- **M:** CM↔SE call next steps (CM-43); the SE profile now has "Last call" but marked SAMPLE.
- **L:** Qualifying orders ≥ ₹1,500; category movers; "sell next" per customer; store-type filter.

---

## 8. Only fixable inside `mod-mechanics.js` (owned by the other environment)

- Pool 4th card and the wrapping row.
- Comparison chip logic.
- Coverage score.
- Denominators and the "new" definition.
- STATUS naming.
- The 30-day window and visit history source.
- The deactivated-SE reassign entry point.
- KYC queue and audit copy.
- Pool reassignment filter and follow-up buttons.
- KPI row composition.
- Map vs table default.
- Shadows on the map.

These need to be sent to that session, or the user needs to confirm that this session may edit that file.

---

## Suggested fix order

1. **Number consistency:**
   - My Team / SE profile: inactivity rule, period-driven tables, stale dates, GMV ₹0, targets.
   - Beat: coverage and priority counts, Today vs MTD KPI labels.
   - Nudges: KPI definitions.
   - Visits & Calls: promises in Needs action, tooltips.
2. **Remaining out-of-scope bits:** Beat "Message", Customers reassign entry point and KYC/leave copy, 06:30 copy.
3. **Design-system cleanup:** left strokes, yellow, shadows, purple, radius, sub-text, switchers, sample banners.
4. **AI lines:** real reasons in place of fallbacks, Suggested nudges, profile Performance Intelligence.
5. **Missing features** (§7) and the accountable-metric strips (§6), without touching the approved KPI rows.
