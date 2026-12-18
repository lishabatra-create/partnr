# Dashboard review · 4 Dec 2026 · open problems

How this was checked: 43 CM pages and tabs, 5 detail pages, the pop-ups opened from them, 60 VP pages and tabs, and the 41 VP feature-list screens marked Partial or Planned. Each page was read at 1440 px. A script measured fonts, buttons, cards, pills, tables and overflow on every CM page.

Not covered: screens narrower than 1440 px, every step of every pop-up and drawer, and the design checker on VP pages (its rules skip the VP pages).

## A. Broken, cut off or overlapping

1. **"SEs" breaks labels.** The plural helper keeps "SEs" out of uppercase and drops the space before it:
   - KPI labels: "TOTALSEs" (My Team, Attendance), "SEsON SCHEDULE" (Beat Plans), "SEsBEHIND SCHEDULE" (Live Tracking), "SEsBEHIND ON CAMPAIGNS" (Campaigns), "SEsEARNING" (Incentives).
   - Overview › Team health legend: "6 new SE s not scored yet".
   - Uppercase table headers show "SEs" in mixed case (Overview, My Team composition, Targets, Sales by territory, Settings).
   - "SEs" is set in a different font size and colour in three titles: "SEs with a fair day, by day" (Targets), "SEs with no ordering customer" (Orders › Analysis), "Reactivation catch-up · 6 SEs" (Campaigns).
2. **Breadcrumbs and sidebar.** Breadcrumbs record the click path instead of where the page sits, for example "Settings / Prateek Jain / beat plan / Royal Two Wheeler Works / Partnr 20W40 Switch Drive". On SE, beat, customer and campaign pages the sidebar highlights Settings. VP detail pages do the same.
3. **Tables wider than their card at 1440 px:**
   - Nudges › Rules & parameters: 184 px too wide on all five tables. The header reads "STATU" and the On pill sits under the edit icon.
   - My Team › Territory summary: 97 px. The Status column is cut and the "…" menu covers the status pills.
   - Visits & Calls › Needs your attention: 153 px. The last header reads "AT" and an amount sits under the call and nudge icons.
   - Products › All products: 179 px.
   - Targets › Progress by city: 50 px. The Status pills are cut.
   - Orders › Order log: 402 px. "Placed by" is cut.
   - VP CM & Team › CM comparison: header labels overlap ("FLAGS ACTED OOPEN ISSUES").
   - VP Orders: "Pickups pending" is cut.
   - VP Command Centre › Needs your attention: the Review buttons run past the table edge.
4. **Clipped text:**
   - The Orders KPI changes (−23.6%, −53.7%, +250.0%) are cut at the card edge.
   - The Nudges KPI line "112 asked for an action · 11 info only" is cut.
   - Customer detail › Purchase frequency: the line under the number is cut.
   - The Products KPI label "Customers buying Partnr" wraps onto two lines.
   - Campaign detail: "Promotes" is cut.
5. **Sales Analytics › Sales drivers › Beat plan effectiveness.** The "Planned visits done" bar shows as an empty bordered box, and each row is 75 px tall.
6. **Live Tracking.** Map pins spill below the map, and the short map leaves half the page empty.
7. **Lists cut mid-row.** Nudges › Follow-ups due and Visits › Promises & follow-ups cut their last row in half.
8. **Products pitched.** The bar reads 66% and 36%, which adds up to 102%.
9. **Sales Analytics tabs.** Business overview and Sales drivers are not in the address. The Back button and links such as `?tab=drivers` do not open the tab.
10. **Numbers that disagree for the same period ("Today"):**
    - Sales by territory shows Okhla at ₹0 and 0 orders. "Compare two dark stores" on the same page shows Okhla at ₹2.97 L and 118 orders.
    - Overview shows Retail GMV ₹5.00 L, behind pace. Targets shows ₹12.3 L, on pace.
    - Month outlook says the month ends at 103% of target, while the KPI says behind pace.
11. **Incentives › SE earnings.** "At risk" equals "Earned" for every SE.

## B. Design-system breaks

12. **Bars not in the capsule style:**
    - Targets › Sales target by week: square green, orange and red bars.
    - Orders › Analysis › SE-assisted and self-placed orders: square navy bars.
    - Customer detail › Purchase trend: square bars.
    - Products › Daily sales: category colours, with Lubricants and Clutch in two near-identical blues.
13. **Data colours that are not blue.** Decide which are status colours, which are allowed, and which must turn blue:
    - Overview: Team health (green, yellow and red) and Customer base (orange).
    - Action Centre: open-items bar (red and yellow, with no key).
    - My Team: Live team availability, and Team health by parameter (orange bars).
    - Customers: coverage summary bar.
    - Sales drivers: Customer movement (red and green).
    - Campaigns: Campaigns by status.
    - Products: Category mix and Brand mix.
    - Customer detail: Partnr bar in gold.
    - Overview: Top earners podium in gold and peach.
    - Campaign detail: yellow offer box.
14. **Numbers inside bars or keys:**
    - Bars: Action Centre (34% 40% 24%), Team composition (37% 23% 25% 15%), Purchase frequency (67% 26%), Products pitched.
    - Keys: Nudge outcomes ("11 info only"), Campaigns by status ("Active 5", "Pending approval 3").
15. **Fair workdays chart:**
    - The x-axis reads 1 to 8 and doesn't say these are November dates.
    - The title is 14 px with "SEs" smaller and grey.
    - "Did not" shows in two different blues.
    - The tile numbers are green, amber and red.
16. **Too many font sizes.** There are 30 sizes in use:
    - Headline numbers: 16 (Live Tracking), 20, 21, 24 (Visits tiles), 26 (KPIs), 28, 30, 34 (Team GMV), 40 (Partnr share).
    - The "/ 12" denominators appear in seven sizes: 10.66, 10.83, 11.05, 11.07, 14.3, 15, 18.6.
    - In-card sub-headings come in four styles: 15/600, 16/500, 16/600 and 14/500.
17. **Stat tiles come in more than five styles:**
    - KPI card with an icon chip.
    - Visits "Goals not met" tiles (24 px numbers, no uppercase label).
    - Month outlook tiles.
    - Settings profile fields (centred).
    - SE attendance tiles (sentence-case labels).
    - Sales drivers › Products & brands tiles.
    - Fair workdays tiles (coloured numbers).
18. **Pills and tags:**
    - Two anatomies: priority tags without a dot (Nudges: High, Normal, Critical) and status pills with a dot.
    - Visits outcomes are coloured text, not pills.
    - Settings › Activity log uses fully round tags at 12/600.
    - Cohort is shown four ways: a cohort tag, a dot and name, "Yellow cohort" as plain text, and "Green Cohort" with a capital C.
19. **Switches:**
    - The selected state is light blue on most pages and grey on Team GMV (Total / Partnr) and Comms.
    - Heights are 26 px and 28 px.
    - The Map / Table switch has text and icons on Customers but icons only on Beat Plans and My Team.
20. **Filters and search:**
    - Filter buttons have 10 px corners and search boxes 8 px.
    - Heights: 34 px (Team summary, Attendance), 32 px (Reports), 36 px elsewhere.
    - "Show | Show promises All" repeats "Show" (Visits).
    - "All drives · 7" puts a count in the filter label.
21. **Table headers:**
    - Targets uses 12 px #6b7385, while other pages use 11.5 px #6d7794.
    - Settings › Rules & alerts headers are not uppercase.
    - Allocated targets puts every cell in bold.
22. **Title and table in one white container (D11).** Nudge log, Today's beat execution, SE earnings (which has no title), VP Plan vs actual, CM comparison and Customers have the title on the grey page and the table framed on its own.
23. **AI styles:**
    - A red AI strip (SE attendance, Campaign "Partly working") instead of purple to yellow.
    - AI card titles differ in wording and size.
    - "What the numbers say" (Team) and "What changed vs last month" (VP Analytics) leave large empty areas.
24. **Needs your attention has five designs:**
    - Overview: a table card.
    - My Team: a side card.
    - Comms: avatar cards.
    - Orders: chevron cards.
    - Nudges: group cards.
25. **Links and buttons:**
    - "View All", "View All ›" (Incentives), "Open ›" (Orders) and text links (Order drivers) are used for the same job.
    - "Call" and "Call SE" appear side by side.
    - "View territory report" sits beside "View SE Report".
    - Reports › "Download all" has text, against the icon-only export rule.
26. **Detail page headers come in three designs:**
    - SE and beat pages use a banner card.
    - Customer detail uses a plain card.
    - Campaign detail uses a page title with a back arrow.
    - Header actions differ too: SE profile has icon-only call and chat; Beat detail has "Call Prateek" with an icon-only nudge.
27. **Toolbar order:**
    - Search sits mid-row on Open pool and after the filters on Territory summary.
    - My Team puts the switch before Export, while Beat Plans puts the switch last.
    - Order log puts Export on a row of its own.
28. **Period control:**
    - Incentives uses Week / Month and hides it on Schemes.
    - Gross margin has its own Today / Week / MTD.
    - Sales drivers cards fix their own periods ("Last 3 days", "Today", "Last 7 days").
    - Nudges › Rules drops the header filters.
29. **Page order.** Incentives puts the tabs above the KPIs; every other page puts KPIs first.
30. **Repeated filters.** Team › Leaderboard repeats City and Dark store, which are already in the page header.
31. **Mixed precision.** Changes mix decimals and whole numbers (−34.9% vs −27%; 4.5% vs 0.0%).
32. **Uneven axis ticks.** Orders › Analysis charts use 13, 25 and 38.
33. **Absolute dates.** Order log shows "10 Nov, 15:50"; the rule is "N days ago".
34. **IDs next to names:**
    - Open pool shows "M-21517 · Vivek Arora".
    - Incentives issues start with the ID ("D-305 ·").
35. **The "Partnr" tag still shows:**
    - Products › Product insights uses a "Partnr" tag.
    - Customer detail uses a "Partnr alternative" tag.
36. **"Mechanic" in the CM view:**
    - Visits & Calls has a Mechanic column and a search placeholder that says mechanic.
    - The AI line says "the mechanic said…".
37. **Lists that are not tables.** This needs a decision, since everything should be a table:
    - Live Tracking SE cards.
    - Attendance map list.
    - Comms call history.
    - Reports lists.
    - Campaigns card grid.
    - Drives grid.
    - Visit to order conversion.
    - Customer coverage opens on the map.

## C. Flows

38. **Forms that open pre-filled:**
    - Send a nudge: the whole team is ticked, with High and "In 4 hours" set.
    - Set a focus day: Tomorrow, Partnr brand, 70 and All my SEs are set.
    - Request a budget change: Gate threshold and Orange are set.
39. **Three different "Set focus day" pop-ups** (Products, Campaign detail, Beat Plans), each with different fields.
40. **Rules are edited in two places:** Nudges › Rules & parameters and Settings › Rules & alerts.
41. **Live Tracking repeats Beat Plans & Field** (map, SE cards, filters).

## D. VP dashboard

42. **VP pages do not follow the CM design system.** The design-system CSS and the checker skip them, so they differ in:
    - KPI anatomy: pills beside the number, and no icon chips on CM & Team.
    - Header: filters on a second row.
    - Filters: rows of chips instead of dropdowns.
    - Mixed-case labels such as "SEs ON PACE".
43. **Internal notes visible to users:**
    - The "Preview state" switch (Customers, Orders).
    - "Prototype sample data" (CM & Team).
    - "Budget and spend are prototype figures" (Campaigns).
    - "Targets outside North Cluster 1 are scaled from its plan" (Analytics).
    - "…sample data" (Targets › Payouts, Actions › Interventions, Reports › Summaries, Reports › Health).
    - "Seeded programs…" (Targets › Programs).
    - "Counts for North Cluster 1 are live…" (Customers).
44. **Placeholder screens still reachable (15):**
    - Campaign request detail, Program detail.
    - Published targets & history (a Targets tab).
    - Escalation detail, Action detail.
    - Report viewer, Saved & scheduled (a Reports tab), CM request detail, Export history (a Reports tab).
    - Six Settings tabs: Business rules, Edit rule, Approval queue, Rule audit, CM health model, SE health model.
45. **Partly built (5):** Risk / opportunity detail, SE detail, Campaign detail, Payout dispute, CM stand-in.
    - Not built: the AI evidence drawer.
    - Field execution and Field activities say parts are planned.
46. **Codes instead of names.** VP Orders › Exceptions shows dark-store codes (GGN-UV, DEL-ROH) and SE IDs.
47. **Wrong cohort names.** The VP SE cohort filter lists Red and New; the cohorts are Yellow, Orange, Blue and Green.
48. **Duplicate controls.** VP Orders has its own period chips and a Cluster chip row that repeats the Cluster dropdown.
49. **Different layouts.** VP Campaigns is a table, while CM Campaigns is a grid of cards.
50. **Only North Cluster 1 has detailed SE, customer and beat records.**
