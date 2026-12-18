# Nudges and My Team: analysis (24 Nov 2026)

Sources checked:
- The live local prototype at 1440 px.
- The feature list (Features, User Stories & Estimation v1.0, 15 Nov; index of 16 Nov).
- The client Q&A PDF and the 12 Nov call facts.
- The client reference recordings of 10 Nov. Recording 5 is the Salestrack NCR prototype, the closest reference; recording 4 is our old manager prototype.
- design-system.md §6.69.

## Overview: is it ready?

Content is done and checked locally. These items are still open:

1. **Not published.** The daily publish limit was hit, so everything since version 720 is local only.
2. **Height shift at 1280 px.** On a 1280 px laptop, the Field activity and Needs your attention row grows 23 px on Last 7 days and MTD. At 1440 px every card is stable across all 5 periods.
3. **Unique customers target.** The target figure is our assumption (last month plus 8%). The client named the KPI but gave no number.
4. **First GMV card.** Whether it shows total GMV or retail GMV (12 Nov call) is still open with the client.
5. **One legend still shows numbers.** The legend rule misses swatches that are coloured by class rather than inline style. Example: Nudges, "Nudge outcomes today" (`.ng-ol i.o-fix`).

## Nudges

### Feature coverage (CM – Alerts & Nudges)

| ID | Feature | Status | Where / gap |
| --- | --- | --- | --- |
| CM-11 | Alerts inbox by priority, grouped, Done | Partial | "Needs your nudge" groups by trigger with priority tags; handled items drop off. There is no Done view and no filter by type, SE or priority. Complaints and Send kudos are missing. |
| CM-12 | Alert detail and actions | Mostly | The SE drawer has why-timeline, today so far, AI message, Skip, Call and Send on WhatsApp. Missing: delivery status (queued, delivered, read, failed), opt-in and SMS fallback, the resend cooldown (Resend shows immediately), and view history. |
| CM-13 | Compose alert and sent log with funnel | Partial | "Send a Nudge" picks an audience by team, city, store or cohort, with parameter, priority, message and expiry. Missing: the funnel (sent, received, acked, actioned), resend to unacked, and a rate limit. |
| CM-14 | Suggested nudges, one card per SE with a recommended action | Partial | Our list is grouped by trigger, not one card per SE with a recommended action (Call now, set daily number, send list). The Salestrack flags (key customers lapsing, % of target, returns, dormant book, late start) and its chips (field discipline, sales gap, customer risk) are missing. |
| CM-15 | Nudge log | Covered | Shows time, SE, nudge, priority, sent by, response, issue and escalation. The "ignored 3+" filter and the SE skip reason / paused periods are missing. |
| CM-16 | Contact log (calls, WhatsApp, audit) | Missing here | Check whether Communications covers it. |
| CM-17 | VP broadcasts in CM inbox | Covered | Shown in "From leadership" with Mandate. "Preview what my SEs see" is missing. |
| CM-62 | WhatsApp template library (17 codes, placeholders, save for all, approval status) | Missing | The client prototype has it ("WhatsApp templates", flag codes, live preview). Our Rules tab has no template text at all. |

### Missed vs the client reference (recording 5, Salestrack)

- **Act-now card per SE.** Shows store, today orders, % of last month, a recommended action line, flag badges, and Open & nudge / Call / Done. A header shows "35 to action · 0 done".
- **Deep-dive drawer.** Includes a last-7-days punch-in log and a "Mark actioned" option.
- **WhatsApp template library.** Flag codes (NOATTEND, RED, YELLOW, DOWN, LAPSE…), placeholders, and a live preview for a sample SE.

### UX issues

1. **Absent 3+ days.** The card offers "Nudge all". The client says absence for 3–4 days without telling anyone is an escalation, so the action should be Call or Escalate, not a bulk WhatsApp.
2. **Bulk message bug.** A bulk message to several SEs uses the first SE's numbers. Example: "Behind today's target" to 3 SEs reads "you're at ₹19,934 today against ₹11,700", which is ahead, not behind, and only the name changes per SE. It needs per-SE values or a generic template with a per-SE preview.
3. **Rules duplicated and contradictory.** The Rules & Parameters tab lets the CM edit thresholds and priorities and add parameters. Settings → Rules & alerts says rules are set centrally, and the values differ: check-in 10:30 here vs 10:15 in Settings. Decide one owner and one place.
4. **Follow-ups due.** "Mark done" lets the CM close the SE's own tasks (KYC, visit shop). Only the SE should close them; the CM's action is the reminder.
5. **Counts disagree across modules.** Nudges shows "Needs your nudge 20/21", My Team shows "Needs attention 10", and Overview's attention card has its own numbers. The same exceptions need one count, or labels that make the difference clear.
6. **Different numbers for the same thing.** "Still with the SE 6 ignored" (KPI) vs "27 ignored" (outcome bar). One counts open items and the other all of today's, but the labels don't say so.
7. **Composer SE list is flat.** All 48 SEs are listed with no grouping or flag filter. That's fine at 48, but the critical principle asks for "SEs with this issue" pre-selected. The composer already narrows by parameter, but the list has no reason column.
8. **Rules tab filters.** City and Dark store filters appear there although rules aren't per store.

### UI vs design system

- **Title Case:** "Send a Nudge", "Add Parameter", "Rules & Parameters". These should be sentence case.
- **Dash:** an em dash appears in AI messages ("today — start with…"); there should be none.
- **Legend numbers:** the "Nudge outcomes" legend shows numbers (81 fixed, 6 read…), which breaks the 24 Nov rule.
- **Uneven card heights:** "Needs your nudge" cards are uneven (1 row vs 6 rows), leaving empty space.

### Rework, prioritised

- **P1:**
  - Fix the bulk message values.
  - Absent 3+ days → Call / Escalate, not Nudge all.
  - One owner for rules: Settings or the Nudges Rules tab, one set of values.
  - Legend numbers on the outcome bar.
- **P1:** an Act-now view: one card per SE with a recommended action, flags and Open & nudge / Call / Done (CM-14). This is the client's own pattern.
- **P2:**
  - WhatsApp template library (CM-62): codes, placeholders, preview, approval status.
  - Delivery status and resend cooldown (CM-12).
  - Sent-log funnel (CM-13).
- **P3:**
  - Remove "Mark done" from Follow-ups.
  - Sentence-case the buttons.
  - Add "Preview SE view" on leadership messages.
  - Contact log (CM-16): check against Communications first.

## My Team

### Feature coverage (CM – Team & SE Drill)

| ID | Feature | Status | Where / gap |
| --- | --- | --- | --- |
| CM-26 | Team list and leaderboard, reds first, 50-SE scale | Covered | All SEs table plus Performance insights leaderboard. **Bug:** sorting by Needs attention puts SEs with no issues above "Not checked in" ones. |
| CM-27 | SE drill overview | Covered | Header, AI strip, health score, targets, brands, category mix, attendance. The event timeline is under Today's activity. |
| CM-28 | Today's beat | Covered | Today's activity: planned work with missed / upcoming. |
| CM-29 | Journey and location | Partial | "Track live" link only; no punch → visits → punch-out trail. Client location policy is undecided. |
| CM-30–32 | Visits, AI summary, visit quality checklist | Partial | Visits table exists. The AI summary and 4–5-expectation checklist were not visible in the SE drill (no visits on the SE checked). |
| CM-33/34 | Calls and orders | Covered | Visits, Calls & Orders tab. |
| CM-35 | Nudges and messages for this SE | **Missing in new page** | Exists only in the old My Team code (`mod-team.js` spNudgesAll), unreachable since 18 Nov. |
| CM-36 | Attendance | Covered | Calendar on Overview. |
| CM-37 | Follow-ups | Partial | Overdue follow-up inside Today's activity only. |
| CM-38 | Customer book | Covered | Lifecycle and next action; "Customer Book Intelligence" strip. |
| CM-39 | Reassign a deactivated SE's customers | **Missing in new page** | Only notes in the old code. |
| CM-40 | Coaching list (consistently behind, AI pattern) | **Missing in new page** | The old code had a coaching flag/filter. |
| CM-66 | Dark-store and city drill | Covered | Territory summary (store level). The city level and click-through to SEs need a check. |
| CM-69 | Drive-by detection column | Missing | — |
| CM-70 | Richer table (buyers/mapped, AOV, first-visit time, returns, projected incentive) | Partial | GMV, Partnr, unique customers, visits, calls, issues. AOV, first-visit time, returns and projected incentive are missing; AOV logic exists in the old code. |
| CM-87 | SE profile: persona, health trend, strengths, risks, recent coaching | Partial | Health score and breakdown drawer exist. Persona, the 4–8 week trend, strengths/risks and recent coaching are missing. The persona exists in old code. |
| CM-88 | Health score dashboard by parameter | Partial | Per-SE breakdown shows 7 parameters, not the 13 locked ones. There is no team view by parameter. |

### Missed vs the client reference

- **Salestrack team table (recording 5):** a dense row per exec with an inline pace bar, % to target, orders, buyers, AOV, active %, first-visit time and flags. Ours is lighter on columns.
- **PULSE ASM view (recording 2):** a "POC performance" table, "best first, tap a heading to rank by it", with orders, Partnr, customers, first-time this week and new / reactivated. Ours has no first-time or new/reactivated columns.

### UX issues

1. **Two period controls on the SE profile.** The header and the tab each have one, and they disagree (header Today, tab Week). Targets then say "this week's targets" while the page period is Today.
2. **Data contradicts itself on one page:**
   - Health breakdown says "Sales 58% of target due, 26 working days, 25 on time".
   - The Targets card says 0%.
   - The attendance card says 22 working days, 21 on time.
   - Visits: Today's activity has 12 planned and the Visits tab says 0 of 9.
3. **Check-in times.** The SE calendar shows 07:33–08:05. The client said check-ins are 9:30–10:30 (the Attendance tab does show 9:41 etc.).
4. **Unique customers.** Shows "no target" on the SE profile, but it is one of the client's 4 target KPIs.
5. **Period mismatches:**
   - "GMV far behind pace: under 70% of GMV expected this month" appears on the Today view.
   - "Repeat-order frequency fell" (7-day) sits above an empty Today orders table.
6. **Cluster filter.** Territory summary and Leaderboard still have a Cluster filter. A CM has one cluster, and it was dropped elsewhere.
7. **Meaningless badge.** The "Visits, Calls & Orders 280" tab badge doesn't mean anything.
8. **Rows not clickable.** The table "Action" column is empty for rows without issues.

### UI vs design system

- **Names lower-cased.** "Shalini sehrawat": the sentence-case pass in `mod-controls.js` changes people's names in the SE header.
- **Truncated category label.** "spr" appears as a category name in Category mix.
- **Title wraps.** "Category mix" wraps onto two lines because its subtitle takes the space.
- **Pace ticks.** Targets bars still show pace ticks, which were removed on Overview.
- **Triangles.** "▲ 12 pts" uses triangles in Performance insights; Overview uses arrows.
- **Avatars.** The Needs your attention card shows avatars; they were removed on Overview as not useful.

### Rework, prioritised

- **P1:**
  - Fix name lower-casing and "spr".
  - One period control on the SE profile.
  - Make the health breakdown, targets, attendance and visits agree for the same period.
  - Fix the Needs attention sort.
  - Give unique customers a target.
- **P1:** bring back what the old My Team had and the new one lost:
  - Nudges & messages for the SE (CM-35)
  - Coaching list or flag (CM-40)
  - Persona (CM-87)
  - Reassign a deactivated SE's customers (CM-39)
- **P2:**
  - Richer table columns: AOV, first-visit time, returns, projected incentive, drive-by.
  - First-time and new / reactivated columns, as in PULSE.
  - Drop the Cluster filter.
  - City level in Territory summary.
- **P3:**
  - Badge meaning.
  - Pace ticks, triangles and avatars made consistent with Overview.
  - Visit AI summary and quality checklist shown on a visit row.
