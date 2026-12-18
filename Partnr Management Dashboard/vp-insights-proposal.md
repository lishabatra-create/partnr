# VP dashboard: from "who is behind" to "is it working" (proposal, 7 Dec)

You said the VP dashboard doesn't yet tell the VP whether their plans, SEs and campaigns are working, why, and what to do. I read every insight line on all 58 VP pages and tabs as they render today. This is what I found and what I propose. **Nothing has been built yet.**

## What's wrong today

1. **It reports status, not verdicts.** Almost every KPI says "Behind pace" or "Slightly behind". None says whether one of the VP's own levers is working: targets, AI beat plans, campaigns, incentives, cohorts, nudges, focus days, CM interventions.
2. **The "why" is a single correlation, and it's the same one everywhere.** 18 lines follow "X is behind, mostly because Y". Hyderabad or Ravi comes up 35 times across the pages. Nothing compares against a baseline or a similar group, so the VP can't tell cause from coincidence.
   - Campaigns: "₹5.1 back for every ₹1" doesn't say how much of that would have been sold anyway.
   - Nudges: "Fixed after a nudge 163 of 342" doesn't say how un-nudged SEs did.
3. **Many pages have no insight at all.**
   - Targets (main tab)
   - Nudges
   - Action Centre (7 tabs)
   - Field activity
   - Reports
   - Cohorts
4. **The same KPI rows repeat on every tab.**
   - Action Centre: 7 tabs
   - Visits & calls: 4 tabs
   - Products: 3 tabs
   - Customers: 2 tabs
5. **Numbers contradict each other, so the VP can't trust a verdict.**
   - CMs on pace: Command Centre says 5 of 7, Team says 4 of 7, and the Territory tab says 7 of 7 clusters are behind.
   - Only 55 of 339 SEs are "on track", yet India heads for 97% of target. That points to SE targets that are too high (the 15% buffer), not to 284 failing SEs, and nothing says so.

## The proposal: one question per lever, "Is it working?"

Each lever gets one verdict block in the same shape:

| Part | What it says |
|---|---|
| **Verdict** | Working · Not working · Too early to tell (a pill) |
| **Evidence** | Lift against a fair comparison: before and after, or targeted against similar untargeted. One number. |
| **Why** | The driver that explains most of the gap, as ₹ or customers (SEs working × visits × conversion × order size × repeat), not a "mostly because". |
| **Do** | One action with its value, for example "Stop the Kerala scheme (₹1.2 L, no lift)" or "Extend Ahmedabad's playbook to 2 clusters (~₹5 L)". |

### Levers and their tests (all illustrative; numbers come from the data once built)

| Lever | "Working" means | Comparison |
|---|---|---|
| **Targets** | Targets are reachable and fairly split | Share of SEs on track vs the share of the month gone; clusters whose SE targets add up to far more than the cluster target |
| **AI beat plans** | Planned visits sell more than unplanned ones, and SEs who follow the plan beat those who don't | Sales per visit, planned vs unplanned; SEs at 90%+ adherence vs under 70% |
| **Campaigns** | Targeted shops order more than similar shops not targeted | Incremental GMV and ₹ per ₹1 *on top of* the baseline |
| **Incentives and schemes** | Paid SEs improve more than unpaid ones | Payout ₹ per incremental order, per cluster |
| **Cohorts** | SEs move up a cohort, and few drop | Movement this month vs last |
| **Nudges** | The nudged metric recovers faster than for similar SEs not nudged | Recovery within 3 days |
| **Focus days** | The focus stores or SKUs sell more that day than on a normal day | Same weekday, previous 4 weeks |
| **CM interventions** | The metric the VP asked a CM to fix has moved | Before and after, 7 days |

### Where it shows

1. **Command Centre gets one new card, "Are your plays working?"**: one row per lever with its verdict, the evidence number and the action. It replaces Executive briefing's repeats of the KPI row.
2. **Each module page opens with its lever's verdict**, replacing today's "who is behind" line:
   - Beat plans: the AI beat-plan verdict
   - Campaigns: the incremental-lift verdict
   - Targets & Incentives: the targets and incentives verdicts
   - Nudges: the nudge verdict
   - Action Centre: the interventions verdict
3. **Insights stop repeating one culprit.** Each page names the driver that matters for *that* page. A cluster is named only where it holds most of that gap.
4. **Tabs stop repeating the KPI row.** KPIs sit on the first tab only.
5. **The contradictions get fixed first**: one "on pace" rule for CMs, and an explicit flag when SE targets add up to more than the cluster target.

## Order I'd build it in

1. Fix the contradictions (CMs on pace; the SE targets buffer).
2. The verdict component, added to `design-system.md` first.
3. Campaigns, Beat plans, Targets and Incentives (the levers the VP spends money or plans on).
4. Nudges, Focus days, Cohorts, CM interventions.
5. The Command Centre "Are your plays working?" card.
6. Remove the repeated KPI rows on tabs.
