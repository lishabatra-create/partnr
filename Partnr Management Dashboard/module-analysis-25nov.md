# Module analysis for 25 Nov review

Checked on the local prototype (localhost:5178) at 1440 px, on 24 Nov evening. Sources:
- The feature list (v1.0, 16 Nov) and the client facts of 12 Nov: a CM does not map organic customers, transfer SEs or create accounts, and may only reassign a deactivated SE's customers.
- The 4 target KPIs: GMV, Partnr GMV, new customers and unique ordering customers. Reactivated customers is a target too (user, 24 Nov).
- design-system.md §6.69 and the rules set on Overview, Visits and My Team:
  - AI: why → what → action, short, no repeated numbers, no "Why" labels.
  - KPI cards: one short subtext line, the same pattern everywhere.
  - Page headers: geography filters only.
  - Text: no "pts", no dashes, sentence case.
  - Visual: black bold numbers, no clipping.

Priority: **P0** is broken or wrong numbers, **P1** is a CM decision missing or a rule broken, **P2** is polish.

---

## 1. Customers & Opportunities

Pages:
- **All Customers tab:** KPIs, AI "Customer opportunities", coverage map / table, and the customer list.
- **Open Pool tab.**
- **Customer detail:** Overview and History & Activity tabs.
- **Nudge SEs drawer** and **opportunity drawer**.

### 1.1 Broken or wrong (P0)

1. **The AI card is empty.** "Customer opportunities" shows only the titles and buttons. The numbers ("154 customers overdue for reorder, ₹17.1 L…", "86 verified customers…", "490 customers…") are hidden by my global rule that hides long subtitles (`ds-hsub`). That is my regression. The same rule is probably hiding real content on other pages too, so it needs a sweep that excludes AI cards and content cells.
2. **Customer status changes with the period selector.** In the map panel:
   - Today: Transacting 5%, At risk **66%**, Inactive 60+ d 480, Never ordered 423.
   - MTD: Transacting 51%, At risk **24%**, Inactive 60+ d 438, Never ordered 382.
   
   A customer's status (active, at risk, inactive, never ordered) is a fact about the customer, not about the period. "At risk 66%" on Today is wrong and alarming.
3. **Numbers disagree with My Team.** At MTD, Customers shows **119 reactivated** and 9 new. My Team's Team composition sums to **14 reactivated** and 10 new for the same team and period. The two modules must read one source.
4. **SE filters on customer tables.** The global filter move put **Performance band, Cohort and Attendance** into the customer list toolbar and, worse, into the **Top SKUs** and **History & Activity** tables on a single customer's page. Attendance means nothing for a customer, and a single customer has one SE.
5. **Visit history is missing.** The Customer detail says "Last completed visit 16 days ago (25 Oct)". The History & Activity tab lists 6 orders and 1 call, and no visit.
6. **Breadcrumbs pile up.** From a customer → SE → beat plan → call, the breadcrumb grows to "Customers & Opportunities / Jalaram Auto Service / Varun Arora / Varun Arora · beat plan / Call · Jalaram…". The page title area turns into a trail.
7. **The breadcrumb goes to the wrong place.** On Customer detail, "Customers & Opportunities" links to the Open Pool tab instead of All Customers.

### 1.2 Feature-list gaps (P1)

| Feature | Status | Gap |
|---|---|---|
| CM-68 Team customer lifecycle book | Partial | The status cards (Active, Lapsing, Lost, Never ordered with count and % of mapped, tap to filter the book) exist only as small figures in the map panel, not as the KPI row. Table columns asked for: shop, exec, store, lifecycle, L90D GMV, **MTD GMV, orders, visits in 30 days**. The last three are missing. The **key mechanic** tag (10+ orders/month) and the **slipping** flag (no order for 15 days) are missing. |
| CM-38 SE customer book | Partial | Unmapped / organic customers should be **view-only with a masked call**. The Customer detail shows the full phone number "96790 44271". |
| CM-39 Reassign a deactivated SE's customers | Duplicated | It exists in My Team (attendance view) and is referred to in Open Pool ("…under Reassign"). There should be one place. The >48 h escalation to VP and the override reason need a check. |
| 12 Nov client facts | Conflict | **Open Pool** is a whole tab about unassigned customers, with an AI strip about "auto-assignment rejected". Mapping organic customers is not the CM's job. This should shrink to a view-only count, or go. **KYC queue** on Customer detail links to the old Action Centre (not in the sidebar), and KYC / account creation is not a CM task. |
| Reactivated customers target | Missing | Reactivated is a target, but its KPI card shows a count with "2 more reactivated", not count / target. |

### 1.3 Numbers and logic

- **KPI row vs the 4 target KPIs.** The row is Total customers, New customers, Reactivated customers and Avg. orders per customer.
  - Total customers is a book size, not a decision.
  - Avg. orders per customer ignores the period ("30 days to 10 Nov" on every period).
  - Suggested row: **Unique ordering customers**, **New customers**, **Reactivated customers** (all against target), and **At risk** (lapsing, tap to filter).
- **KPI subtexts are four different patterns:**
  - "11 customers added"
  - "No change"
  - "2 more reactivated"
  - "30 days to 10 Nov"
  
  At MTD, "9 new" with "42 fewer first-time buyers" and "119 reactivated" with "119 more reactivated" read as nonsense. Use one pattern, for example "of 12 due by today".
- **Open Pool KPIs:**
  - "High-value customers 43" while the AI line says "42 high-priority customers": two numbers, two labels.
  - "0 joined the pool" on Today is a dead line.
  - "Days unassigned 38 d" next to "Active, ordered 3 d ago": this needs a word on why that is fine (organic customers), or it reads as a failure.
- **Next action contradicts status.** An Active customer who ordered 7 days ago is tagged "Reactivation follow-up".
- **"Coverage score 100/100 · Well covered"** with "Next scheduled: None, no visit or follow-up planned". The score and the plan disagree, and the line ends with a stray "·".
- **Customer detail KPIs follow the page period (Today):**
  - "GMV · Today ₹0"
  - "AOV: no qualifying orders in this period"
  - "Partnr share: no purchases in this period"
  
  Meanwhile the AI block below says "Partnr is 20% of this customer's spend (45 days)". A single customer needs a fixed window (45 days or L90D), not Today.
- **Category & brand contribution** lists "Other 19%" and "Others 23%" as two separate categories.

### 1.4 Repeated or hard-to-read information

- The **Partnr Chain Kit switch** appears three times on Customer detail: in AI customer intelligence (Recommended action), as the first AI sales opportunity, and in the evidence. Keep one.
- **Grammar:** "Partnr Chain Kit · Splendor is a fits Splendor match."
- "SE ownership: Since · Since mapping" and "With Varun Arora since mapping" say the same thing twice.
- "Audit history: transfers follow the approval workflow". The CM can't transfer, so this is noise.
- **Map naming and grammar:**
  - The map labels say Gurugram; the text says Gurgaon.
  - "YOUR COVERAGE 1 clusters" is a plural bug.
  - With one cluster, the cluster level is not needed. Start at city.
- The map legend has three explanatory lines ("Bubble size = customers", "Darker = higher transacting share", "Outlined areas · blue NC1, amber NC2…"). NC2 isn't the CM's cluster, so drop that line.

### 1.5 UI vs design system / rules from other modules

- **Header filters:**
  - The All Customers header carries Performance band, Cohort and Attendance. The rule is geography only.
  - Customer detail carries **Cluster**, City and Dark store, which are meaningless on one customer's page. Cluster was dropped everywhere else.
- **KPI subtext:**
  - Starts with a "·" ("· 11 customers added").
  - Other modules use plain text.
- **"Why" labels:**
  - The Nudge SEs drawer has "**Why these customers**" with a 3-line rule below it.
  - The opportunity drawer has "Why these customers". The rule says no "Why" labels and short text.
- **Dashes:** the drawer nudge texts use em dashes ("before your next visit — they have missed…", "Nothing open — customers here…").
- **Buttons:**
  - "Nudge SEs" wraps onto two lines inside the opportunity cards.
  - The cards also mix "Nudge SEs" and "Push product pitch" as button labels.
- **Customer detail headings:**
  - "AI customer intelligence" uses three uppercase labels (RECOMMENDED ACTION / WHY IT MATTERS / SUGGESTED SE ACTION). That's a "Why" label again, and heavier than the AI rule allows.
  - "History & Activity" is in title case.
- **Count captions:** "7 records" above the history table and "Top 3 of 5 · ranked by purchase history, reorder timing and live offers" under AI sales opportunities. Both are text-heavy subtext.
- **Mass nudge:** "Send to 44 SEs" nudges almost the whole team at once (44 of 48). The drawer pre-selects every SE, which goes against "surface exceptions" and the ≤10 rule. Default to the top SEs by value.

### 1.6 Pages not built or reached through old pages

- "KYC queue" → old **Action Centre** (`#/actions`), which is not in the sidebar. The bell "99+" also opens it.
- "View All" (AI sales opportunities), "Show evidence" and "Audit history" open drawers. They should be checked one by one tomorrow for content.
- The opportunity drawer's "Open all in the table" goes to `#/mechanics?tab=all&ox=…`. The filter chip it sets needs a check.

### 1.7 Suggested order of work

1. P0 1 (hidden AI text, global sweep), P0 4 (SE filters on customer tables), P0 2 (status must not follow the period).
2. P0 3 (one source for new / reactivated numbers across Customers, My Team and Overview).
3. KPI row → target KPIs with one subtext pattern; status cards as tap-to-filter.
4. Customer detail: a fixed window, one recommendation, a masked phone, visits in history, short AI.
5. Open Pool → a view-only count (pending your call); KYC link removed.

---

## 0. Cross-module issues (fix once, every page benefits)

These came up in several modules, so they belong before the module lists.

### 0.1 The same KPI shows different numbers (P0)

The same cluster, month to date:

| KPI (MTD) | Overview | Targets | Sales Analytics | Products & Brands | Customers | My Team |
|---|---|---|---|---|---|---|
| GMV target | ₹1.86 Cr | ₹1.86 Cr | **₹2.14 Cr** | **₹2.14 Cr** | – | – |
| Partnr GMV target | ₹33.6 L | ₹33.6 L | – | **₹38.6 L** | – | – |
| New customers | 188 / 529 | 188 / 529 | 188 | **332 / 1,147** (new + reactivated) | **9** | **10** |
| Reactivated | – | 144 / 469 | 144 | – | **119** | **14** |
| Unique customers | 1,598 / 5,112 | 1,598 / 5,112 ("Buying customers") | 1,598 | 1,598 / **5,208** ("Ordering customers") | – | – |

The month-end projection is ₹1.92 Cr on both Targets and Sales Analytics, but it reads **103% of target** on Targets and **90% of target** on Sales Analytics, because the target differs.

On Today the gap is bigger. New customers is **0** on Customers, **10** on Sales Analytics and **24 / 46** on Products.

**Fix:**
- One target per KPI, used everywhere.
- One definition of new and reactivated, and one counter behind it.
- One label per KPI: Unique customers, not "Buying" or "Ordering".

### 0.2 My global rules have side effects (P0, my regressions)

- **Hidden subtitles hide real content.** The rule that hides long subtitles (`ds-hsub`) hid the numbers in Customers' "Customer opportunities" AI card. It needs to skip AI cards and content cells. Then every page must be re-checked for anything else it hid.
- **Filter move puts SE filters on non-SE tables.** Performance band / Cohort / Attendance now sit on:
  - customer tables (Customers list, a customer's Top SKUs and History)
  - city and cluster tables (Sales Analytics: Cluster, City, Dark store, Hourly, Comparisons)
  - city progress (Targets)
  
  They should only appear on tables whose rows are SEs.
- **"Pts" was not removed everywhere:**
  - Products & Brands, Partnr share: "1.6 pts", "2.3 pts short".
  - Sales Analytics → Comparisons: "89.7 pts", "17.1 pts".
- **The one-line KPI rule is not applied everywhere:**
  - Sales Analytics: "6.4%" plus "Target ₹5.82 L".
  - Targets: "36% achieved" plus "Expected finish 103%".
  - Incentives: "52.4% vs previous period".
  - Payouts: "158.3% vs previous period", "100.0% vs previous period".

### 0.3 Small rules broken in several places (P2)

- **Triangles instead of arrows:** ▲ / ▼ in Sales Analytics (Growth, Cluster table, Hourly "▲ 208.3%").
- **"≈" sign:** Incentives ("≈₹3.2 K", "≈₹39 K"). It was removed on Beat plans.
- **Gurgaon vs Gurugram:** the Customers map labels and Incentives payouts say "Gurugram"; everything else says "Gurgaon".
- **Plurals:** "1 clusters" (Customers map, Sales Analytics), "1 dark stores" (Targets → Allocation).
- **Repeated place names:** "Sonipat · Sonipat", "Faridabad NIT · Faridabad" when the store and city are the same (Communications, Incentives).
- **Currency format:** "₹53k" / "₹2.9k" (Incentives) vs "₹53 K" everywhere else.
- **Title case tabs:** "Incentive Schemes", "SE Earnings", "Payouts & Requests", "History & Activity", "Today's Beats", "Beat Plan Results", "Dark Store" (Sales Analytics tab).
- **Uppercase mini-labels inside cards:**
  - Incentives: WEEKLY GATE / MONTHLY GATE / NEXT MILESTONE.
  - Customer detail: RECOMMENDED ACTION / WHY IT MATTERS.
  - Products: RISING / FALLING.
- **Internal notes shown to the CM:** "OPD / qualifying-order definition awaiting client confirmation" (Sales Analytics footer).
- **Old pages still linked from new ones:**
  - Old Products page `#/products`, from Reports → Category & brand sales.
  - Old Action Centre `#/actions`, from the bell "99+" and the customer's KYC queue link.
- **Unlabelled second %:** Category mix, Brand mix and Sales by location show a second % with no label or direction, e.g. "Lubricants ₹2.08 L | 42% | 8%".

---

## 2. Communications (signed off by you; findings for the record)

The automated checks found no dashes, no "Why", no "pts" and no hidden text. The only header filters are City and Dark store.

1. **Three counts for the same thing (P1):**
   - Sidebar badge **9**.
   - Messages tab **8**.
   - Needs your attention adds up to **10** (3 asks + 3 SEs waiting + 1 missed call + 3 promises).
   
   Make them one number, or label what each counts.
2. **Duplicates (P1):**
   - Leadership messages appear here and in Nudges → "From leadership" (CM-17).
   - "1 missed call to return" shows on the Messages tab although there is a Calls tab.
3. **Empty right pane (P2):** with no conversation selected, it stays blank white. Open the first unread or show a short empty state.
4. **Repeated place names (P2):** "Sonipat · Sonipat", "Faridabad NIT · Faridabad".

---

## 3. Sales Analytics

### 3.1 Broken or wrong
1. **Comparisons is broken (P0).** Side B ("My territory") is ₹0 for every metric. The table says "NC1 · North vs NC2", and "A vs B" shows "89.7 pts".
2. **Different numbers from the rest of the dashboard (P0).** See 0.1: the GMV target is ₹2.14 Cr (Overview and Targets: ₹1.86 Cr), and New customers today is 10 (Customers: 0).
3. **The same figure means different things (P1).** "Orders per customer" is 1.11 here and 2.76 on Customers ("Avg. orders per customer").

### 3.2 Scope and structure
- **8 tabs:** National, Cluster, City, Dark Store, CM, SE, Hourly, Comparisons.
  - **National** and **CM** are VP views (CM-level comparison across CMs). A CM has one cluster, so **Cluster** is a one-row table.
  - Suggested: **City · Dark store · SE · Hourly**, with Comparisons as a mode inside them.
- **The same block repeats above every tab:** 4 KPIs, month-end projection, gross margin, a 5-figure strip and 12 "Extended KPIs" tiles. The tab content sits below about two screens of the same numbers.
- **Overlap with Overview:** the month-end projection and the GMV / Partnr KPIs repeat what Overview shows. Gross margin is "tracked only" (CM-81).

### 3.3 Hard to read
- **Extended KPIs:** 12 tiles with dense labels, e.g. "Churn · buyers who stopped 10.7%", "Unattributed orders · ₹2.88 K · DS but no POC" ("DS" and "POC" are internal terms).
- **Hourly table:**
  - Each cell shows an order count and an unlabelled % ("3 | 4%", "2 | 257%"). The % isn't explained.
  - Manesar shows 100–300% in every slot.
- **Tables scroll sideways at 1440 px:** Cluster table 1,636 px wide in a 1,138 px box (13 columns for 1 row); City, Dark store and SE tabs about 1,650 px.
- **No AI insight anywhere in the module.** On Orders (23 Nov) you said AI insights were missing in the entire module; the same applies here. "What drove the variance" is the natural place for one AI line (why → what → action).
- **KPI subtexts:**
  - Deltas without direction or reference ("6.4%", "15.0%", "1.8%").
  - "Target achievement 86% · −₹82.8 K vs target · Today".
- **Wrong table filters:** Performance band and Cohort on the Cluster and City tables (see 0.2).

---

## 4. Reports & MIS (feature X-28)

1. **The reports aren't built (P0 vs the feature list).** All 13 "Open" buttons go to another module's page:
   - Sales by territory → Sales Analytics.
   - Category & brand → the **old** `#/products` page.
   - SE performance → My Team.
   - Dark-store coverage → Beat Plan Results (no coverage view).
   - and so on.
   
   X-28 asks for, per report: **filters (period, territory, SE, cohort), a preview table, export, and saved configurations (save, rename, delete, reopen)**. None of that exists. "Saved configurations: No saved reports yet. Use 'Save this configuration' on any report…" points to a button that isn't there.
2. **Row counts ignore the period (P1).** The banner says "Reports use the period … selected above: Today". On Today, "Orders & returns" shows 12,871 rows, and "Hourly sales" shows 24 rows while the day runs 10:00–15:30.
3. **Reports the CM can't act on (P1).** "Open Pool" (unassigned customers, suggested SE) is not the CM's job (12 Nov).
4. **Layout (P2):**
   - Each report card has a one-line description (text-heavy subtext).
   - The row count reads as "7 / rows / Open" on three lines.
   - Category labels are uppercase (SALES, SE, CUSTOMER…).
   - The banner text above the list is long.

---

## 5. Products & Brands

1. **The KPI % doesn't match the numbers shown (P0):**
   - "Retail GMV ₹5.00 L / ₹8.57 L · **86% of pace**" (5.00 / 8.57 = 58%).
   - "Ordering customers 186 / 208 · **131%**" (= 89%).
   - "New customers 24 / 46 · **77%**" (= 52%).
   - "Partnr GMV ₹78.8 K / ₹1.54 L · **75%**" (= 51%).
   
   The figure after "/" and the "% of pace" use different bases.
2. **The KPI row repeats Overview and Analytics (P1).** All four are business KPIs (Retail GMV, Ordering customers, New customers, Partnr GMV), with different targets (see 0.1).
   - At MTD, "New customers 332 / 1,147" is really new + reactivated.
   - A product page should lead with product answers: Partnr share vs the 18% target, top movers and categories behind pace.
3. **Same items twice (P1).** Motul 3000 rising and ASK Disc Pads falling appear in "Product movements" and again in "Biggest movers".
4. **Hard to read (P1):**
   - Category mix and Brand mix: a second % with no label or arrow.
   - Sales by location: every cell is "₹ | %", and Manesar is 125–187% everywhere.
   - The Partnr share chart shows "Target 18% · 0% · 25% of retail GMV" axis text.
5. **Rules (P2):**
   - "pts" (two places).
   - "Nudge SEs" wraps onto two lines.
   - "Not Selling" is in title case.
   - "Highest Retail GMV / Lowest Retail GMV" look like tabs but act as a sort.
6. **Feature list:** CM-67 (brand and L3 category GMV) is covered by the Category / Sub-category / Brand views. The old `#/products` page should be retired; Reports and Overview still link to it.

---

## 6. Targets & Allocation

1. **Period control differs from every other page (P1).** Week / Month here vs Today … MTD elsewhere.
2. **The KPI row repeats itself (P1).**
   - The 6 KPIs (Total GMV, Partnr GMV, Orders, Buying customers, New, Reactivated) repeat almost word for word in "By target type" just below ("₹66.7 L / ₹1.86 Cr 36% · Projected 103% of target · ₹1.92 Cr").
   - **Orders** is not one of the target KPIs.
   - "Buying customers" should be "Unique customers".
3. **"Assign customers" is a CM action that shouldn't exist (P1).** Allocation gaps, "Customer book too small · Aakash Jain … **Assign customers**". Mapping customers isn't the CM's job (12 Nov).
4. **Text-heavy (P2):**
   - Allocation gaps opens with a 3-sentence rule paragraph ("Most SE targets are 110% of best recent month (28 SEs); 15 use floor…").
   - Each gap card repeats its % in a sentence.
5. **"Ways to close the gap" (P2):**
   - Four different button styles: "Review beat plans", "Nudge 4", "Open My Team", "Nudge 8".
   - An "estimate" tag on every row.
6. **Wrong table filters (P1).** Performance band / Cohort / Incentive gate on the **City** progress and allocation tables (see 0.2).
7. **Feature list:**
   - CM-44 (pacing): covered.
   - CM-45 (edit SE target with reason and audit): covered via change requests.
   - CM-75 (review SE share of dark-store target): partly covered by allocation gaps.
   - CM-83 (weekly target cut on leave): mentioned in text only, with no per-SE view.

---

## 7. Incentives & Payouts

1. **At-risk counts disagree (P0):**
   - Overview AI: "**24** SEs have earnings at risk".
   - The cards below it: "**17** may lose November eligibility" + "**12** one push from more earnings".
   - Gate status: **16** at risk.
   - SE Earnings: "**14** have **₹48.5 K** … exposed by the monthly gate".
   - Payouts: "**17** SEs … **₹53k** may be held".
2. **Scheme targets that can't be met (P0).** The "New customer bonus" pays ₹3,500 at **49 first-time customers per SE per month**. The whole team has 44 this month, so "0 of 48 SEs at 49".
3. **Wrong dates and labels (P1):**
   - Days left are off by 2. With today 10 Nov:
     - "Delhi Reactivation Sprint, 2 to 15 Nov · 7 days left" (5).
     - "Noida First-Order, to 23 Nov · 15 days left" (13).
     - "Faridabad, to 25 Nov · 17 days left" (15).
   - October drives show "**MTD payout**" (₹4.6 K, ₹2.9 K) on a November page.
   - "Noida First-Order Drive: 21 first orders, ₹0 MTD payout" at ₹150 per order.
4. **The AI blocks break the AI rule (P1):**
   - Three long, number-heavy blocks.
   - "Orange is the most exposed · 73% … then Yellow 39% and Green 14%. Blue is healthiest at 8%" repeats the chart beside it.
   - "Earnings at risk · 24 SEs… three moves…" carries three sub-cards with more numbers.
5. **KPI subtexts (P1):** every card is "X% vs previous period", and some are meaningless: "Active schemes 8 · 33.3%", "Qualifying SEs 158.3%", "Payout issues 100.0%". The period also mixes: the KPIs follow Today, the cards talk about the month.
6. **Header filters (P1).** Performance band, Cohort and Incentive gate are in the header (rule: geography only). The SE tables already have their own filters.
7. **UI (P2):**
   - Uppercase WEEKLY GATE / MONTHLY GATE / NEXT MILESTONE.
   - "18 cust. to go" (abbreviation), the "≈" sign, "₹53k".
   - "Gurugram"; "Sonipat · Sonipat".
   - Gate chart labels carry numbers ("Gate open 31 65%"), against the no-numbers-in-legends rule.
8. **Feature list:**
   - CM-46 (team incentive progress), CM-48 (local scheme builder: Propose performance drive), CM-49 (budget tracker: drive budget left) and CM-50 (weekly payout summary: Payouts tab): covered.
   - CM-80 (dispute queue): "8 discrepancies block confirmation · start with D-305" exists inside Payouts; check that it opens a queue.
   - CM-76 (fair-workday gate): not visible as its own item.

---

## 8. Suggested order for tomorrow

1. **Publish** the local work (merge only my changes onto the live version).
2. **Cross-module P0s:**
   - One source and one target per KPI (0.1).
   - Fix my rule side effects: hidden text, SE filters on non-SE tables, leftover "pts" (0.2).
3. **Customers:** status not following the period; customer detail window; AI card.
4. **Reports & MIS:** decide build vs link (X-28 asks for a real report viewer with export and saved configurations).
5. **Products:** the KPI maths; **Incentives:** the at-risk counts and scheme numbers.
6. Then the P1 / P2 lists module by module.
