# VP · Targets & Allocation — UX + UI review (8 Dec 2026)

Scope: `#/vptargets` tabs Achievement, Target setting, SE allocation, Change requests, Cohorts & gates, Published & history, plus `#/vpallocate`. Incentive tabs (Schemes & payouts, Incentive programs, Incentive performance, Payouts) are left for the Incentives & Payouts review.
Method: `partnr-ux-review` (six passes per section, feature map VP-16/32–35/37, CM parity with `#/targets`, every button clicked) then `partnr-ui-review` (`tools/ui-audit.js` at 1440 / 1024 / 768 / 390, with and without AI, visual pass).
Code: `js/mod-vp3.js` (tabs), `js/mod-vp13.js` (upload), `js/mod-vp4.js` (placeholders), `js/mod-vpverdict.js` (strip). All built by the original session; nothing changed yet.

## 5-second read, as the VP

| Tab | What I get in 5 seconds | Verdict |
|---|---|---|
| Achievement | India is at 97% projected, ₹39.8 L short; Hyderabad and Bangalore are the gap. **Only on GMV.** | Fails the VP's first question for 3 of the 4 KPIs |
| Target setting | A cluster table of December GMV targets to type into. I can't see why the suggestion is what it is. | Fails: number can't be explained |
| SE allocation | 6 store cards of 3 SEs each for one cluster, "6 of 26 stores". I can't tell which SE got an unfair target. | Fails: no exceptions, doesn't scale |
| Change requests | 3 store-target requests with Approve / Reject. | Passes, thin on context |
| Cohorts & gates | 4 cohort counts and a gate form. I can't see who moved or what the gate would cut. | Partly |
| Published & history | Placeholder | Not built |

## Findings, ranked

### Blockers
1. **Only one of the four target KPIs.** The client sets targets on Retail GMV, Partnr GMV, new customers and unique ordering customers (Q&A PDF). Achievement, Target setting and SE allocation show GMV only. The CM's own Targets page shows all four plus orders and reactivations, so **the VP sees less than the CM** (breaks the 7 Dec rule). *Fix:* a KPI switch (Retail GMV · Partnr GMV · New customers · Unique customers) on Achievement, Setting and Allocation; Achievement KPI row = the four KPIs with "of target" and pace, like CM `#/targets`.
2. **Suggested target can't be traced.** "Last month + 12%" shows ₹1.81 Cr → ₹1.84 Cr (+1.7%). The code takes "last month" as November target ÷ 1.1, not November sales. The client rule is last month's **actual** + 10–15%. *Fix:* add a "November sales (projected)" column; suggestion = that × (1 + growth); show the growth per row.
3. **The 115% SE buffer is invisible where it is set.** The strip says "SE targets add up to 115% of cluster targets", but every SE allocation card adds up to exactly the store target (Mumbai Station Road 3.29 + 5.22 + 6.37 = ₹14.9 L). One of them is wrong. *Fix:* show "store target ₹14.9 L · SE total ₹17.1 L (115%)" on each store, and use the same buffer rule in both places.
4. **The verdict strip is the pattern you rejected on Beat plans today** (generic "Targets" header, a "Not working" tag, a number, a second subtext). It also repeats unchanged on Achievement, Target setting and SE allocation. *Fix:* one AI insight on Achievement only — heading names the gap ("SE targets sit 15% above cluster targets, so 205 SEs look behind"), one line on why and the cost, one action (Review SE split). No strip on the other tabs.

### Major
5. **Ten tabs in one module, two cut off at 1440** (Incentive performance and Payouts sit off-screen). The CM has two modules, Targets & Allocation and Incentives & Payouts. *Fix:* split the VP the same way — Targets & Allocation (Achievement, Setting, Allocation, Change requests, Cohorts, History) and Incentives & Payouts (Schemes, Programs, Performance, Payouts).
6. **SE allocation doesn't scale or show exceptions.** One cluster at a time, 6 of 26 stores, no way to see the other 20, no flags. "Weighted by pace" raises top performers hardest (Tushar Patil 124% pace: ₹3.60 L → ₹4.85 L, +35%) and nothing warns. *Fix:* lead with exceptions ("12 SEs get more than +25%", "4 new joiners above ramp"), then a searchable SE table for all clusters (store, cohort, Nov pace, Nov target → Dec target, change), bulk adjust; cards go.
7. **Cluster SE counts break the 50-per-CM limit** in sample data (Maharashtra 68 SEs; 26 stores × 3). *Fix:* re-seed so no CM has more than 50 SEs (shared data, affects every page).
8. **Cohorts: no who, no movement, no gate impact.** Cards give counts only; the strip says +18 moved up but the page can't show who. "Bulk assign SEs" only shows a toast (dead end). The gate form has no preview of how many SEs it would cut. *Fix:* cohort table of SEs with last month's cohort → this month's, moves and bulk moves (your 7 Dec placement decision); gate preview: "At 8 orders on 80% of days, 31 SEs are cut ₹2.4 L".
9. **Gate and cohort rules sit in Targets.** Your 7 Dec decision puts the rules (cohorts, criteria, default target per cohort) in Settings, and assignment and targets here. The fair-workday gate form is a rule. *Fix:* move the gate form to Settings; Targets shows the gate's effect.
10. **Change requests lack the context to decide.** No store's current pace, no effect on the cluster total (does −₹2.6 L lower the cluster or get re-spread?), no age ("N days ago"), no approval level. The first card has a black Approve, the others grey. *Fix:* add pace, cluster impact and age to each card; one primary style for all; Reject asks for a reason.
11. **Published & history and the allocation wizard (`#/vpallocate`) are placeholders.** VP-16 and VP-32/35 need them for the month-end publish. *Fix:* build history as a version table (who, when, method, change vs previous); fold the wizard into Setting → Allocation → Publish as steps.
12. **Period control is meaningless on planning tabs.** Today / Yesterday / Last 7 days on Target setting, SE allocation and Cohorts changes nothing. *Fix:* period control on Achievement only; planning tabs show the month being planned.

### Minor
13. Subtitles beside card titles ("Same pace formula as the CM view · click a row for the CM", "Cluster targets roll down…", "Placed at month start…") and titles with arrows ("company → cluster", "Dark store → SE allocation"). *Fix:* plain titles per the header skill.
14. Client-facing UI shows internal notes: "The split rule is still open with the client…", "Conflict still open with the client: 8 orders a day vs the 15-visit norm". *Fix:* remove from UI; keep in the open-questions list.
15. "Needed to close" shows "₹0 a day more" for covered clusters. *Fix:* "—".
16. Target setting total row values sit left of their columns; "vs suggestion" column is empty until an edit. *Fix:* align totals to the numeric columns; show "0%" or "—".
17. "Target change" tag on every card of a tab already called Change requests. *Fix:* drop it.
18. Cohort colours: check against the SE app — the client lists Blue, Yellow, Orange and Green (new); here Green is "Partnr growth" and Blue is "Highest priority · new-customer gate".

### UI audit (1440 / 1024 / 768 / 390, with and without AI)
- Clean at 1440 and 1024 on all six tabs.
- Divider under the last table row on Achievement and Target setting at 768 and 390.
- Target setting scrolls sideways at 390 (table inputs).
- Gate form inputs: "Orders per field day" stretches to 680px while its neighbours are 160px.

## Proposed order of work
1. Split the module (finding 5) and add the four-KPI switch with the CM-parity Achievement (1, 4).
2. Fix the suggestion and buffer numbers (2, 3).
3. SE allocation as exceptions + table (6), cohorts table with moves and gate preview (8), move gate rules to Settings (9).
4. Change-request context (10), history (11), period control (12), minor fixes.

## Questions for you
- Split into two modules like the CM? (recommended)
- Should the SE buffer be visible to the VP as a separate number ("SE total 115%"), or should SE targets add up to the store target exactly?
- Gate form to Settings now, as decided on 7 Dec?
