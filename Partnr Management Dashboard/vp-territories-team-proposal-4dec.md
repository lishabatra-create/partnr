# VP · Territories tab and CM & Team Performance: proposed layout (4 Dec 2026)

Every element below was checked against think.md, rewritten for the VP: **L** fits the VP's job (all-India target and revenue, acting through the 7 CMs), **S** simplest form, **V** belongs on this page, **U** readable in 5 seconds, **D** data agrees with the other pages.
Nothing here is built yet. Items marked *my call* are not from your feedback.

---

## A. Sales & Business Analytics · Territories tab

### The VP's questions on this tab (pain points)
1. **Where is the month being lost?** Which clusters, cities and dark stores hold the ₹ gap to plan, and how big is each share?
2. **Is it a few bad places or everywhere?** A handful of weak stores calls for a different action than a broad slowdown.
3. **Why is a place behind?** Too few SEs working, too few orders per SE, or orders too small.
4. **Is it getting better or worse?** How pace has moved through the month, and against last month.
5. **Who owns it?** The CM, so the VP can act on them.

Today's tab answers only 1, and only as a ranking. 2 is the "Pace spread" chart, which has no context. 3 is the "against India" heatmap, which is unreadable. 4 and 5 are missing.

### KPIs: target-focused (your question)
- **Overview = revenue.** How much we have sold, where the month heads, Partnr GMV and new customers.
- **Territories = targets.** Territories differ in size, so ₹ alone always ranks big clusters first. Comparing them fairly means comparing each against its own target.
- **Recommendation:** keep two KPI rows, one per tab. That keeps the KPIs inside each tab, so the order stays tabs → KPIs, not KPIs → tabs.

| KPI | Value / comparison | Footer |
|---|---|---|
| Target achieved | 33% / of ₹15.2 Cr | Pace word (A11) · gap |
| Pace to plan | 95% / of expected today | A11 word |
| Territories on pace | 3 / 7 clusters (or cities, stores at the level shown) | "4 behind" |
| Gap to plan | ₹26 L / behind today | "₹80 L short at month end" (projected) |

### Filters: one way to move through the geography (fixes "filters repeating twice")
- **Removed:** the scope header (All India · 48 cities · 127 dark stores · 339 SEs) and its Clusters / Cities / Dark stores / SEs switch.
- **The tab-line filters (Cluster · City · Dark store) decide the scope.** Every section shows the level just below it: All → clusters, one cluster → its cities, one city → its dark stores.
- **Clicking a row or a map point sets the filter.** That is the drill-down, and the filter chips are the breadcrumb.
- **SEs are not a level here.** They live in CM & Team Performance and the SEs module.
- **Preview state** is now a small "Prototype" control fixed bottom-right, outside the dashboard (done).

### Sections, top to bottom
1. **KPIs** (above).
2. **AI strip:** one sentence with the reason ("Hyderabad and Bangalore & Kerala hold 70% of the gap, mostly because fewer of their SEs are ordering daily").
3. **Row of two:**
   - **Pace map** (half): the India map with each cluster (or store, at the deeper level) as a dot coloured by the A11 status (Ahead / On pace / Slightly behind / Behind). The legend sits below, centred, and a click drills in. Replaces "Clusters ranked" and "Pace spread". *My call: the CM dashboard already has the map component.*
   - **Where the gap is** (half): one horizontal bar per cluster showing ₹ ahead of or behind plan today, around a zero line. Ahead bars are blue, behind bars are light red (A12). It shows at a glance whether one place or many hold the gap. The ✦ explains it on click.
4. **What drives each cluster's pace** (full width): replaces the "against India" heatmap. Each row is a cluster, with three small bars:
   - SEs ordering daily
   - Orders per SE
   - Order size

   Each bar has a tick at the India average, and the weakest driver is tagged. This is the *why* for question 3, in one look.
5. **Pace through the month** (full width): the DS line chart (L1). It shows cumulative pace by week for each cluster, with the 3 weakest coloured, the others grey, and the 100% plan dashed. ✦ on click.
6. **All clusters table** (targets only, DS table D11, framed, no All India row):
   - **Columns:** Cluster + CM · SEs · Month target · Sold · Achieved % · Pace (A11 tag) · Projected · Gap to plan · Last month attainment.
   - **Show filter:** All / Behind / On pace.
   - **Gone:** the Business / Field health switch. Field figures move to CM & Team.

**Removed from Territories:**
- **Clusters ranked:** the same thing as the Overview ranking.
- **Pace spread:** no context; the map does its job.
- **Against India heatmap:** not in the feature list. VP-03 asks for drill-down, not a heatmap. Replaced by section 4.
- **Top and bottom table:** already on the Overview.
- **Field health view:** moves to CM & Team.

---

## B. CM & Team Performance: rebuilt on the CM dashboard's My Team

This is the CM dashboard's My Team module (KPIs → composition → needs attention → tabs → tables), with the content changed for the VP. The VP manages **7 CMs and, through them, 339 SEs**. The VP acts on CMs (nudge, review), never directly on an SE.

### The VP's questions here
1. Which CM needs me, and why?
2. Is the team healthy overall, and what is pulling it down?
3. Is the field working right now, and where is it not?
4. Is each SE on their targets?

### KPIs (first section, CM style)
| KPI | Value | Footer |
|---|---|---|
| CMs on pace | 3 / 7 | "Most behind: Hyderabad" |
| SEs checked in today | 299 / 339 | "24 not checked in · 16 on leave" |
| SEs behind pace | 118 | "47 far behind" |
| Team health | 71 / 100 | Healthy / Watch / At risk word |

Then the **AI strip:** the one CM who needs the VP most, and why.

### Tabs
**1 · CMs**
- **Needs your attention:** the same list component as the CM dashboard's. Each row is a CM-level item, e.g. "Ravi Teja Reddy: 16 flagged SEs not followed up", with one action (Nudge / Review). Up to 3 rows, then View all.
- **All CMs table:** more on each CM, as you asked.

| Column | Shows |
|---|---|
| CM | Name + cluster |
| Leads | Cities and dark stores they run ("4 cities · 18 stores") |
| SEs | Total, with active today below |
| Target achieved | Sold / target, A11 pace tag |
| Partnr GMV | Sold / target |
| New customers | Done / target |
| Team health | Share bar in DS status colours |
| Follow-up | Flags not acted on |

- **Month so far:** rebuilt as the DS line chart (L1) with the DS legend below. The current one does not follow the system.

**2 · Team health** (replaces "SE health", taking in attendance and capacity)
- **Overall team health** (donut, legend below): Healthy / Watch / At risk / New for all SEs in scope. One overall view, not per CM.
- **What decides health** (bars beside the donut): the factors the score is built from, each showing the share of SEs failing it:
  - attendance
  - pace to target
  - activity (idle, late start)
  - customer upkeep (key customers lapsing)
  - visit quality (drive-by)
  - fair-day risk

  These are the same rules the CM dashboard uses for its SE health.
- **Top flag reasons → one AI insight card:** the 3 biggest reasons, each with why and where. It replaces the 7-row list.
- **Attendance and capacity** (moved from the Territories tab): checked in, not checked in, on leave (from Darwinbox, view only) and working SEs against planned, by cluster.
- **Health by territory table:** cluster / city / store rows with health split, at-risk count and main reason. It replaces "Weakest pockets", and the bold fonts go.

**3 · Field activity** (territory-wise, with a live view, like the CM dashboard)
- **Switch Live / Table.**
- **Live:** the CM dashboard's live map, showing every SE's last position coloured by state (on a visit, moving, idle, not checked in). It is filtered by the tab-line filters.
- **Table:** by cluster → city → store, not by CM:
  - On duty
  - Idle 2 h+
  - Visits done / planned
  - Orders today
  - Drive-by
  - Fair-day risk
  - Pushes today

**4 · All SEs** (like the CM dashboard's All SEs, read-only)
- **Columns:**
  - SE (cohort · store)
  - CM
  - Needs attention (one reason)
  - Retail GMV / target
  - Partnr GMV / target
  - Unique customers / target
  - New customers / target
  - Reactivated / target
  - Health tag
- **Filters:** CM, Health, Cohort, Issue.

**Removed from CM & Team:**
- **Territories tab:** its capacity part goes to Team health, and its coverage part to Field activity.
- **New hire ramp and Reassignment backlog:** move to Customers → Reassignment.
- **Per-CM health bars** with non-DS colours.

---

## Decisions I need from you
1. Territories KPIs target-focused, Overview revenue-focused (recommended), or the same KPI row above both tabs?
2. Pace map on Territories: yes or no?
3. CM & Team tabs: CMs · Team health · Field activity · All SEs. OK?
