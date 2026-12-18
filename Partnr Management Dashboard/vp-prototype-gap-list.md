# VP dashboard vs the client's first prototype: gap list

8 Dec 2026. I walked every VP Sales page of the client's first prototype (partnr-manager-proto.web.app, VP Sales demo login, synthetic data). That covers Home, Discipline, Alerts, Managers, VP lens, Config, the manager card and the SE read-only page. I compared each one with our 17 VP pages.

Status key: **Missing** = not in our VP dashboard. **Partly** = we show some of it, or show it somewhere else. **Covered** = we have it. **Decided differently** = a later client decision replaces it.

## 1. Missing (worth adding)

| # | Prototype feature (page) | What it shows | Where it would go in ours |
|---|---|---|---|
| M1 | OPD metrics (Home, league) | Orders per dark store per day (OPD/DS), OPD/DS without new stores, OPD per SE, "OPD qualifying ₹1,500+", SEs above 20 OPD. The prototype ranks the CM league on OPD/DS. | Command Centre KPI row and the CM tables (CM & Team Performance → All CMs) |
| M2 | Capacity & coverage tile (Home) | Headcount filled vs approved (91/98, 93%), dark stores with no SE (vacancies), maturity mix (Star · Mature · Emerging · Laggard · New · Mature-at-risk) | CM & Team Performance overview; a capacity line on Command Centre |
| M3 | League columns (Home) | Dark-store count and new dark stores, new customers per new dark store, approved vs current SEs, gate rate per CM, growth in transacting mechanics, Red/Yellow/Green/New split | Extra columns on CM & Team Performance → All CMs |
| M4 | Raise → action time (Discipline) | Median minutes from a flag being raised to the CM's first action, with a per-flag log (raised, first action, minutes, open or actioned) | Action Centre → CM discipline |
| M5 | Red list at stand-up (Discipline) | SEs in Red at the stand-up, why they were Red, whether the CM contacted them, and their bucket now | Action Centre → CM discipline, or the CM profile |
| M6 | Agenda reach and not-punched chased (Discipline, manager card) | Share of SEs who acknowledged the stand-up agenda; SEs not punched in who were then contacted | CM discipline table (secondary columns) |
| M7 | Business-event alert feed (Alerts) | One feed of the client's own alerts: High Alert dark stores (yesterday's OPD vs 18-day average vs plan, 12:00 / 16:00 / 20:00 runs), orders of ₹50k or more, repeat ₹5k+ orders within an hour. Each has a verify state: Unverified → Manager acknowledged → Verified | Action Centre (a new "Alerts" tab) or Orders → Exceptions |
| M8 | Alert health per CM (Alerts) | CM alerts sent, acknowledged %, unacknowledged past expiry; Resend | Nudges → CMs, or Action Centre → CM discipline |
| M9 | Drill read-audit (VP lens) | Log of each manager card or SE page the VP opened (who, level, when) | Settings → Rule audit (as a "Views" log) |
| M10 | Baseline proof (VP lens) | OPD per SE, transacting customers and gate rate, by week, against the pre-launch baseline ("6 must not become 5") | Reports & MIS → Executive review |

## 2. Partly covered

| # | Prototype feature | What we have | What is missing |
|---|---|---|---|
| P1 | National pulse vs yesterday and last week (Home) | Command Centre KPIs (retail GMV, projected, Partnr GMV, new customers, unique customers, CMs on pace) with a period switch | Change vs yesterday **and** vs last week on each tile; "First-time this month" vs last month to date; reactivated today; % checked in today |
| P2 | Incentive tile (Home) | Incentives & Payouts → Payouts (by CM, by cohort, met / near / at risk) | Gate rate, on offer and earned/offer vs last week, on Command Centre |
| P3 | Network strip per CM (Home, VP lens) | Spread over Orders (cancellations), Visits & calls (evidence not reviewed), Nudges (escalations) | One row per CM with cancellations today (₹), not followed up, evidence queue with the oldest item's age, nudge escalations, orders needing attention |
| P4 | Manager discipline board (Discipline) | Action Centre → CM discipline (nudges acted, exceptions actioned, Red SEs contacted, explanations waiting); stand-up on the CM profile | Stand-up done today and over 7 days, side by side for all CMs; national median row |
| P5 | Nudge health per CM (Alerts) | Nudges log and CM tab | Fired / ignored 3+ / escalated / acknowledged per CM in one table |
| P6 | Adoption (VP lens) | Call-assist adoption; SEs working now | Active SEs (punched in or one task done), priority cards done %, agenda acknowledged |
| P7 | Call mix per CM (VP lens) | Visits & calls → Calls (outcomes, conversion by CM) | Answered % per CM; top products pitched per CM |
| P8 | Weekly alert counts (VP lens) | — | High Alert / ₹50k / repeat counts for the week and % verified within the week |
| P9 | Manager card outcome strip (manager card) | CM profile (Overview, Performance, SEs, Actions & history) | Transacting mechanics, orders per mechanic, ABV, repeat %, churn %, each vs last month |
| P10 | SE read-only page (SE) | SE profile (Overview, Beat plan, Visits/calls/orders, Customer book, Health, Targets, Attendance) | "Why Red" reasons in one block; day journey (punch in, first visit, last event, punch out, gaps of 45+ minutes) |

## 3. Covered

Period switch (MTD / Today / Yesterday) · click a CM for their card · drill to SE · data-health checks (Reports → Data health and the "data issues" chip) · broadcast to SEs and CMs with audience, templates, critical / acknowledgement and expiry (Communications) · week-close payout by CM and by cohort (Incentives → Payouts) · assisted vs self-ordered sales (Analytics → Sales mix) · business rules and thresholds (Settings → Business rules, CM and SE health models) · beat-plan adherence and priority customers touched (Beat plans).

## 4. Decided differently since (no change needed)

- **VP is read-only** in the prototype. Since 8 Dec, the VP can nudge and message CMs and SEs.
- **Beat plans published by the manager** and "manager-edited / added": since 12 Nov the AI builds and updates beat plans on its own, with no manual plans.
- **KAM orders excluded from OPD**: our retail GMV already counts only orders of ₹50k or less.
- **Live-derived vs static labels**, the "event story" timeline and "not wired yet" tags: prototype plumbing, not features.
- **Customer book locked for the VP**: ours opens the customer book. Decided 8 Dec (user): the VP can see the customer book.

## 5. Open questions for the client (raised by the prototype)

1. Should the CM league rank on OPD per dark store (as in the prototype and the ASMR report) or on pace to the retail GMV target (as now)? *Still open.*
2. Red / Yellow / Green / New buckets: where they come from. The client's PDF (KPI section) defines them as performance bands on target pace: Red under 60%, Yellow 60–90%, Green 90% or more, New for an SE with under 30 days. They are not the incentive cohorts (Blue, Yellow, Orange, Green). The client's first prototype uses the same four buckets. Ours shows health bands (healthy / watch / at risk / new) from the SE health model. Keep both, or replace ours with the client's? *Still open.*
3. Can the VP see the customer book? **Answered 8 Dec: yes.** Whether each view should be logged (M9) is still open.
4. Clusters: the PDF lists 6 clusters for 7 CMs. Are there 7 clusters, or does North have 2 CMs? *Needs the client.*

Note: this list compares only the VP Sales demo login of the client's prototype. The CM demo login has not been compared yet.
