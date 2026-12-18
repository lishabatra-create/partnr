# Field module (VP): UX and UI review, 8 Dec 2026

**Scope** (VP role, live code as of v897):
- Beat plans `#/vpbeat`
- Field activity `#/vpbeat?tab=field` (Live and Table)
- Cluster drill `#/vpfield/EST`
- Visits & calls `#/vpvisits` (all 4 tabs)
- Nudges `#/vpnudges` and Rules and parameters `?tab=rules`

**How it was checked:**
- UX: the six passes from `partnr-ux-review` on every section.
- Clicks: rows, Review, tabs, switches, KPI links and pop-ups, each clicked once.
- UI: `tools/ui-audit.js` at 1440, 1024, 768 and 390, with and without AI (report in `tools/ui-audit-report.md`, shots in `tools/ui-shots/`), plus a visual pass.

**Verdict:** not ready to sign off.
- 3 blockers: two numbers disagree between pages, and the phone and tablet layouts break.
- 9 major issues.
- 8 minor issues.

The audit totals include rule A8 (card padding 20 22 18 22 on `cc5`), which comes from another chat's shared KPI change on every page. It is listed once at the end, not counted as Field.

---

## Blockers

| # | Where | Problem | Fix |
|---|---|---|---|
| B1 | Cluster drill vs Visits & calls | **Same metric, different numbers.** Hyderabad's "Visit to order" is **22%** on the drill. "Visits that got an order" is **32%** for Ravi on Visits & calls (By CM). The two pages use two formulas (a `conv` field against interaction records). | One definition ("visits ending in Order placed, of visits done, shop-closed excluded") and one source. Use it on the drill, or drop the drill KPI (see M2). |
| B2 | Beat plans and Nudges at 390 | **The page scrolls sideways** (main column 728px and 686px wide in a 390 screen). Chart x-labels overlap at 390 and also at 1440 ("Bangalore & K." over "North 2"). | Tables scroll inside their frame. Cluster labels on charts become short codes or rotate under 640px. Fix at `P.vbars`, not per page. |
| B3 | Field activity at 1024 and 768 | **5-KPI row breaks:** labels wrap to 3 lines and footers are cut ("As usual for t…", "Most in Hyde…"). Group cards in the map list squeeze to "Hyd…", "CM Rav…" with the flagged pill on top of the name. The map tiles poke 136 to 253px out of the card. | `.vpf-k5` goes to 3 + 2 under 1280 and to 2 columns under 900. The list column gets a 300px minimum, or the list stacks above the map under 1100. Clip the map (`overflow:hidden`). |

## Major

| # | Where | Problem | Fix |
|---|---|---|---|
| M1 | Beat plans and Nudges, top | **The AI verdict strip from `mod-vpverdict.js` (another chat) repeats this page:**<br>• "AI beat plans · 1.3× sales pace when SEs follow it" says what the Avg sales by plan followed chart now says.<br>• On Nudges, "'Customers left on the plan' fixes only 39%" is repeated word for word in Suggested nudges.<br>It also sits *above* the KPIs, while every other AI line in Field sits below them. | Agree one rule with that chat: the verdict strip replaces the page AI line, or it doesn't render on pages that already have one. Remove the duplicate sentence. |
| M2 | Cluster drill | **Doesn't match its parent page after the merge.**<br>• It still shows Short visits and Visit to order as KPIs, which were removed from Beat plans.<br>• It has no Sales from beats or New customers, so the VP loses the results half one click down.<br>• Its table is "Plan adherence by city", while the parent's is "Beat plans by cluster". | Same KPI row and same table columns as Beat plans, scoped to the cluster. Flagged SEs stays. |
| M3 | Visits & calls vs Beat plans | **Same thing under two names and forms:** "Beat adherence 27,663 / 33,401" vs "Plan adherence 83% / 90%". Both are 83%. | Visits & calls drops Beat adherence (it belongs to Beat plans). Use the free slot for "Calls made of planned", which no other page shows. |
| M4 | Visits & calls KPIs | The goals are rates (40%, 30%), but the tiles show counts (6,746 / 18,314). The VP must work out that this is 37%. | Show "37% / 40%" as the number, with counts in the tooltip. |
| M5 | Visits & calls escalations | **Not plausible:** "Suspicious visits with no CM action: 476 visits · 189 SEs" is more than half of all 339 SEs. The Suspicious visits column on By CM sums to 616. | Tighten the sample (a few per cluster), and make both views count the same thing (unreviewed only). |
| M6 | Nudges, Needs your attention | **Not plausible:** "Your nudges to CMs with no reply: 7 CMs", so every CM ignores the VP, at Critical, every day. | Sample about 1 to 2 CMs. Show "Critical" only past the 4 h rule from Rules and parameters. |
| M7 | Field activity | **Conflicts with your 8 Dec rule (track SE activity, not CMs):** the "Nudged by CM" KPI, the "Nudged by CM" table column, and the "Not nudged by X yet" line on SE cards all track the CM. | Your call: keep them (you asked on 7 Dec) or remove all three. |
| M8 | Rules and parameters | Parameter names are cut with no ellipsis ("Consistently behind tar", "Flagged SEs not nudge", "Suspicious visits not re", "Cluster far behind mon"). The text overlaps the next column at every width. The pause icon reads as "columns". | Let the name wrap to two lines. Use a real pause icon with a tooltip, or one "On / Off" switch in place of the pill and the icon. |
| M9 | Nudges, Send nudge to everyone | This conflicts with "the VP contacts CMs only". The Suggested nudge "one nudge to everyone reaches all CMs and SEs" and Send nudge to SEs let the VP message SEs directly. | Your call: is a VP broadcast to SEs allowed (VP-12 says yes), or only through CMs? |

## Minor

| # | Where | Problem | Fix |
|---|---|---|---|
| m1 | Beat plans, Nudges and drill headers at 1024 to 390 | The page title is covered by the header controls ("Nudges" under Send nudge, "Hyderabad" under Nudge Ravi). | Header controls wrap below the title under 1100. Fix in the shared header. |
| m2 | Needs your attention (Beat plans, Nudges) | Divider under the last row at 768 and 390 (`c5-tr`). The table squeezes into one column with misaligned pills at 390. | Shared rule `:last-child{border-bottom:0}`. Attention rows become cards under 640. |
| m3 | Drill and Nudges KPIs | A grey "0%" change chip next to the number ("73% / 90%  0%") reads like a second value. | Hide the chip when the change rounds to 0, or show "No change". |
| m4 | Nudges KPIs | **Two bases in one row:** Got a response is out of 363 (all nudges) and Fixed is out of 342 (SE nudges). Footer "48% of nudges to SEs" starts with a number. | Same base, or say the base in the label ("Fixed after a nudge to an SE"). Footer in words. |
| m5 | Nudge log | The When header shows ↑ (ascending), but the rows run newest first. | Set the sort state to descending. |
| m6 | Visits & calls, Visits tab | Rows are ordered flagged first, then by time, so the times jump (15:00, 15:19, 15:33, 15:02). The first page is all one CM (sample twin data). | Default to newest first and offer "Flagged first" as a sort. Spread the sample across clusters. |
| m7 | Beat plans, attention | "SEs off the field 2+ days" says "16 SEs not checked in" in its second column. That wording is today's check-in, not 2+ days. | "16 SEs off 2+ days". |
| m8 | Drill, Flagged SEs | The Health column mixes health (Watch, At risk) with tenure (New joiner). Short visits are coloured above 12% while the limit is 15%. | Tenure as a small tag under the name. One threshold (15%) for colour. |

## Passed

- **Beat plans (merged):** status → attention → territory → charts order; one KPI row with footers in words; no repeated sections inside the page.
- **Clicks work:** every Review opens its list, territory rows open the drill, visit and call rows open Visit details with Nudge CM, and KPI links open the filtered list.
- **Field activity groups:** the Clusters, Cities and Dark stores switch is shared with the Table view, and the back button names the level.
- **Visits & calls:** By CM and Visits tables are clean at all four widths.
- **Without AI:** every page holds together with no holes.

## Not Field

**A8 card padding** (`cc5` 20 22 18 22) on 8 pages comes from another chat's shared KPI change, not from Field.

---

## Decisions (8 Dec, user)

- **M7 (Nudged by CM): keep.** CM activity is tracked as management (who they nudged, how they manage their SEs, their cluster's targets), never as field activity or beat plans; CMs have no beat plan. Field pages track SEs, grouped by cluster with the CM as owner. Follow-up: check that no Field page shows CM visits, CM field status or a CM beat plan.
- **M9 (VP messaging SEs): allowed.** The VP can message and nudge CMs **and** SEs. This replaces "the VP contacts CMs only". Follow-up: where the VP sees an SE (Field activity SE cards and pop-up, Flagged SEs, Visits & calls records, Visit details), add **Nudge SE** next to Nudge CM.
