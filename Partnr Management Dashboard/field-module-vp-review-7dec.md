# Field (VP): Beat plans and Nudges, in-depth review and final structure (7 Dec 2026)

Scope: the VP sidebar group **Field**, as rendered today:
- `#/vpbeat`: Beat plans tab (mod-vp9 `bpA`, wrapped by mod-vpteam);
- `#/vpbeat?tab=field`: Field activity tab (live map and table, `P.vp18.fieldTab`);
- `#/vpfield/<cluster>`: Field health drill (mod-vp9 `fhA`);
- `#/vpnudges`: Nudges with its CM pushes and Template adoption tabs (mod-vp13), plus the "Nudge CMs" tab, which opens the CM page `#/nudges`.

Checked against:
- the VP stories in Features v1.0:
  - VP-04 CM discipline board, VP-09 Network alerts feed, VP-10 Nudge health per CM;
  - VP-11 VP lens · week, VP-12 Broadcast compose, VP-13 Broadcast log;
  - VP-14 Suggested nudges (VP), VP-23 Fair-workday risk, VP-24 Drive-by column;
  - VP-30 Manager-push log and template adoption, VP-41 All-India execs needing attention;
  - VP-17 Escalations inbox and VP-18 CM stand-in;
- the client Q&A, the KPI definitions, and the 12 Nov and 3 Dec calls;
- the earlier Field and Nudges audits (17, 19 and 24 Nov);
- think.md (L/S/V/U/D), the section-header skill and design-system.md (§6.67, §6.68, §6.69, §12, §13).

Everything below is a design proposal. Nothing is client-confirmed unless the text says so.

---

## 1. Verdict in one paragraph

Today the Field module **counts activity**. It doesn't say whether the field works, why not, or what the VP should do.

- **Beat plans** shows plan coverage and "plans changed by AI". With autonomous plans (client, 12 Nov), neither leads to a decision.
- What the VP actually needs is missing:
  - **adherence**: were planned visits done;
  - **visit norms**: 15 a day minimum, 20 decent, 30 capacity;
  - **visit quality**: minimum duration by customer type, drive-bys;
  - **plan quality**: are the right customers in the plan, at the right frequency;
  - **CM levers**: focus days, and whether they worked.
- **Nudges** shows only manual CM pushes (VP-30). The most important story, **nudge health per CM** (VP-10), is not there: system nudges fired, fixed, ignored and escalated. Nor are VP broadcasts (VP-12/13) or VP suggested nudges (VP-14).
- The "Nudge CMs" tab drops the VP onto **one CM's own page**: Amit Joshi's, with "Escalated to you".
- Neither page has an **AI insight** or an **infographic**. Both are tiles plus tables.
- Several numbers contradict each other or the client facts (section 5).

**Rating (0 to 10):**
- Coverage of VP needs: 3
- Decision value: 3
- Non-repetition: 5
- Data correctness: 4
- Design-system compliance: 6

---

## 2. What a VP of Sales needs from Field

The VP manages **7 CMs**, not 350 SEs, and contacts CMs only (3-role rule). Field is where they check that the **engine behind the four target KPIs** runs: plan → visit → order.

| # | VP question | How often | Today |
|---|---|---|---|
| Q1 | Is the field out and working right now? Who isn't checked in by 10:30? | Daily, morning | ✓ Field activity (map and table) |
| Q2 | Are the AI plans being followed, and where not? | Weekly | ✗ only "Visits completed %" |
| Q3 | Are visits real and long enough? Drive-bys, short visits, visits per day vs the 15 norm | Weekly | ⚠️ drive-by and fair-day only in the drill |
| Q4 | Are plans aimed at the right customers (never-ordered, new, lapsing) at the right frequency? | Weekly | ✗ |
| Q5 | Do visits turn into orders, new customers and Partnr GMV? Which visit goals work? | Weekly or MTD | ✗ |
| Q6 | Are CMs using their levers (nudges, focus days), and does it work? | Weekly | ⚠️ push counts only |
| Q7 | Do nudges work? Which ones get fixed, which are ignored, are SEs flooded? | Weekly | ✗ (VP-10 missing) |
| Q8 | Which CMs don't act on flagged SEs? | Daily or weekly | ✗ (VP-41 "actioned or pushed" missing) |
| Q9 | What should I tell all CMs or SEs this week? | Weekly | ✗ (VP-12/13/14 missing) |
| Q10 | Can I trust the AI plan? Why does it change plans, and do the changes drop key customers? | Monthly | ⚠️ a count only |

**Levers the VP has here** (from the features and the client):
- Ask a CM to act: **Nudge CM**, an AI-written message to the CM.
- **Broadcast** to CMs and/or SEs, with Mandate or Critical flags and Tip of the day (VP-12).
- Send a **suggested national nudge** (VP-14).
- Run a **global campaign**, which becomes campaign priority in the beat plan. This is via Campaigns.
- **Escalation** handling and **CM stand-in** (VP-17/18). These live in the Action Centre; Field links to them.

The VP never edits a plan, inserts visits or nudges an SE directly.

---

## 3. Element-by-element verdict (think skill)

How to read the codes:
- L = logical for the job
- S = simplest form
- V = should be seen here
- U = understood in 5 s
- D = data right

A fail on L or V means remove. A fail on S, U or D means redesign.

### Beat plans tab
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| Header "Preview state Normal" dropdown | ✗ | — | ✗ | ✗ | — | **Move** to the bottom-right Prototype dock (§13, as on Sales Overview). |
| Scope line "All India · This week", no period control | ✓ | ✗ | ✓ | ⚠️ | ✗ | **Redesign.** Add Today · Week · MTD. "Checked in on time" says *Today* under a *This week* page. |
| KPI Plan coverage 79% | ✗ | — | ✗ | ⚠️ | ✗ | **Remove.** The AI builds a plan for every SE who isn't on leave. "No plan" is either leave or a system fault, not a CM failure. |
| KPI SEs without a plan 71 | ✗ | — | ✗ | ✓ | ✗ | **Remove.** 71 of 339 (21%) contradicts autonomous planning. Replace with "On leave today" (Darwinbox, shown only), inside Field activity. |
| KPI Plans changed by AI 121 | ✗ | — | ⚠️ | ✗ | — | **Replace** with a *reasons* breakdown in Plan quality (Q10). A count leads to no action. |
| KPI Visits completed 78% | ✓ | ✓ | ✓ | ⚠️ | ✓ | **Keep, rename** "Plan adherence": planned visits done ÷ planned, with a pace delta. |
| KPI Checked in on time 89% | ✓ | ✓ | ⚠️ | ✓ | ⚠️ | **Move** to Field activity (today, live). Define "on time" as by 10:30 (client: check-ins 9:30 to 10:30). |
| KPI Nudges acted on "148 of 286" | ⚠️ | — | ✗ | ✗ | ✗ | **Remove here.** It repeats the Nudges page and contradicts it: 52% here vs 49% there. "Of" breaks the "x / total" figure pattern. |
| Table Beat plans by cluster, 9 columns | ✓ | ✗ | ✓ | ⚠️ | ⚠️ | **Redesign** as "Adherence by territory" (section 6), with a Clusters · Cities · Dark stores switch. Today the 9th column is clipped off-screen. |
| Footnote "Read-only. The AI builds…" | ✗ | — | ✗ | — | — | **Remove.** It's an internal note. |
| No AI, no chart | — | ✗ | — | — | — | **Add** an AI strip and three infographics (section 6). |

### Field activity tab
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| Live map with "All clusters" panel (working, idle, not checked in) | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep.** It's the right Q1 view. Add "On leave" to the panel line. |
| Two Live / Table switches (page level and in-card) | — | ✗ | — | ✗ | — | **Fix.** Keep one, in the card header. |
| Table: On duty, Idle 2 h+, Visits done %, Orders today, Drive-by, Fair-day risk, Pushes today | ✓ | ⚠️ | ✓ | ⚠️ | ✗ | **Redesign.** Visits per SE per day (8.7 to 12.8) is under the 15 norm in every cluster, yet only some cells are red. Colour against the norm. "Fair-day risk" uses 8 visits a day, which conflicts with 15 (VP-23, pending with Sparsh). "Pushes today" belongs to Nudges. |
| No KPIs on this tab | — | ✗ | — | — | — | **Add 4 live KPIs** (section 6). |

### Field health drill (`#/vpfield/<cluster>`)
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| Title "Field health", crumb "Beat plans / Hyderabad" | ✓ | — | ✓ | ⚠️ | — | **Rename** the title to the cluster ("Hyderabad"), with the CM name in the scope line. |
| Preview state in the header | ✗ | — | ✗ | — | — | **Move** to the dock. |
| 6 KPIs: On duty "33 of 47", Idle, Fair-day risk, Drive-by, With flags, Orders today | ✓ | ✗ | ✓ | ⚠️ | ⚠️ | **Redesign** to the same 4 KPIs as the Adherence tab, for one cluster. Use "33 / 47". |
| "SHOW" chip row above the table | ✓ | ✗ | ✓ | ⚠️ | — | **Merge** into the table toolbar as a filter dropdown (§13). |
| Table "SEs to look at", column "Cohort" showing Red / Yellow / New | ✓ | ✓ | ✓ | ✗ | ✗ | **Fix.** Those are health bands, not cohorts. Rename the column to "Health". Rename the title to "SEs by field flags" (header skill: no advice). |
| Drive-by 22% red on every row | ✓ | — | ✓ | ⚠️ | ⚠️ | Red only above the cluster's threshold (proposal: 15%). |
| Missing: cities and dark stores inside the cluster | — | — | — | — | — | **Add** a territory table above the SE list (summary before people). |

### Nudges page
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| Tabs CM pushes · Template adoption · Nudge CMs | ⚠️ | ✗ | ⚠️ | ✗ | — | **Redesign** (section 6). "Nudge CMs" navigates to the CM page, where the VP sees "North Cluster 1 · Amit Joshi" and "Escalated to you": a V fail. |
| KPI Pushes this week 286 | ⚠️ | ✓ | ✓ | ✓ | ✓ | **Keep** as a column per CM. Volume alone isn't good; the client wants fewer nudges. |
| KPI Acted on 49% | ✓ | ✓ | ✓ | ⚠️ | ⚠️ | **Rename** "Fixed by the SE", the same word as the CM page. Define it: the flag cleared within 24 h. |
| KPI AI-written 66% | ⚠️ | ✓ | ⚠️ | ✓ | ✓ | **Move** into the CM table as a column. |
| KPI CMs pushing little: 1 | ✗ | — | ⚠️ | ✗ | — | **Replace** with "Flagged SEs with no CM action" (VP-41). Silence on a flagged SE is the problem, not a low push count. |
| Cluster chip row (with "CLUSTER" label) | — | ✗ | — | — | — | **Remove.** It duplicates the header Cluster filter. |
| Table CM push log: When, CM, Cluster, Template, Written by, SEs, Delivered, Acted on | ✓ | ✓ | ⚠️ | ✓ | ⚠️ | **Keep, demote** to the third section of the CM responses tab. 8 to 45 SEs per push reads like bulk messaging, but CM nudges are 1:1 AI WhatsApp. Show the audience per push only for group pushes. |
| Template adoption tab | ⚠️ | ✗ | ⚠️ | ✓ | ✓ | **Fold** into "Which nudges work" (fix rate by nudge type). Adoption only matters when it moves the fix rate. |
| Footnote "Read-only… Counts are prototype sample data" | ✗ | — | ✗ | — | — | **Remove.** |
| Missing: VP-10 nudge health, VP-09 unacked past expiry, VP-12/13 broadcast, VP-14 suggested nudges, cap and dedupe | — | — | — | — | — | **Add** (section 6). |

---

## 4. What's missing (by priority)

**P1: without these, the module doesn't answer the VP's job**
1. **Plan adherence by territory** (Q2):
   - planned visits done ÷ planned;
   - visits per SE per day against the 15 / 20 / 30 norm;
   - by cluster, city and dark store.
2. **Nudge health per CM** (VP-10, Q7):
   - system and CM nudges fired, fixed, read but not fixed, ignored, escalated;
   - median time to fix.
3. **CM response to flagged SEs** (VP-41, Q8):
   - of SEs flagged (not on field 3+ days, far behind mid-month, repeated cancellations, drive-bys), how many got a CM action within 24 h;
   - which CMs leave them alone.
4. **AI insights with a why and one action** on every tab (section 7).

**P2: quality and outcome**

5. **Visit quality** (Q3):
   - short visits against the minimum duration (20 min never-ordered, 10 min under 4 orders, 5 min regulars);
   - drive-by share (VP-24);
   - fair-day risk (VP-23, threshold pending).
6. **Visit to outcome** (Q5): conversion and new customers per visit, by visit goal (first order, reactivation, Partnr push, regular).
7. **Plan quality** (Q4):
   - customer mix in the plans: never-ordered, new, lapsing, regular;
   - frequency compliance: new or one-order customers visited weekly; 10+ ordering days a month visited at most monthly.
8. **Broadcast** (VP-12/13): compose as the header primary button; a log with reach and acks.

**P3: levers and trust**

9. **Focus and campaign days**: which CMs set one, for which stores or SEs, and the lift (orders per visit on focus days vs normal days).
10. **AI plan changes by reason** (Q10):
    - order placed, leave, complaint, campaign, route;
    - plus "key customers dropped from a plan".
11. **Suggested national nudges** (VP-14), as the AI card on the Nudges page.
12. **Nudge load**: nudges per SE per day against the cap, and duplicates suppressed. The client said too many nudges is a risk.

**Repetition to remove**
- Nudge numbers appear on Beat plans (tile), on Field activity ("Pushes today") and on Nudges. **Nudges owns them**; the other two drop them.
- Absence and idle appear in Field activity and CM & Team. **Field activity owns live presence.** CM & Team keeps the *people* list (CMs and SEs needing you) and links to Field for the map.
- Escalations (absent 3 to 4 days, far behind by the 15th, repeated cancellations) **live in the Action Centre**. Field shows the counts in its Needs your attention card and links there.

---

## 5. Data contradictions to fix (D fails)

| # | Where | Contradiction | Fix |
|---|---|---|---|
| 1 | Beat plans table and Command Centre | SEs add up to **339** (47 + 56 + 48 + 68 + 41 + 44 + 35). The client confirmed **350**. Maharashtra (68) and Bangalore & Kerala (56) break the **50 SEs per CM cap**. | Re-seed: 7 CMs, 350 SEs, at most 50 each. |
| 2 | Beat plans KPIs | **71 SEs without a plan** under an autonomous AI plan. | Only SEs on leave have no plan. Show leave from Darwinbox. |
| 3 | Beat plans vs Nudges | "148 of 286 acted on" (52%) vs "Acted on 49%". One counts pushes, the other delivered messages. | One measure, "Fixed by the SE", shown on Nudges only. |
| 4 | Beat plans KPIs | "Checked in on time · Today" on a "This week" page. | Period control. Check-in moves to Field activity. |
| 5 | Field activity table | Visits per SE per day is 8.7 to 12.8 in every cluster, all under the 15 norm, but red only below 80% "visits done". | Colour against the norm (A11 words). The headline is "every cluster is under 15 a day". |
| 6 | Field activity and the drill | Fair-day risk assumes 8 visits a day; the client norm is 15. | Mark "threshold pending" until Sparsh confirms (VP-23). |
| 7 | Field health drill | "Cohort" column shows Red, Yellow and New. Red and Yellow are health bands. | Column "Health". Cohorts only where they explain something. |
| 8 | Nudges vs CM Nudges page | VP says "Acted on", CM says "Fixed by the SE". | One word, "Fixed by the SE", on both. |
| 9 | Nudges log | Pushes reach 8 to 45 SEs each. CM nudges are 1:1 AI-written WhatsApp. | Seed mostly 1:1 nudges, with a few group pushes. |

---

## 6. Final structure

Sidebar **Field** keeps two pages, which match the CM's levers (beat plan and nudges):

```
Field
├── Beat plans          tabs: Adherence · Visit quality · Field activity
│     └── drill: <Cluster> (cities, dark stores, SEs)  →  SE profile (read-only)
└── Nudges              tabs: Nudge health · CM responses · Broadcasts
```

Tabs come first on both pages (§6.68: the KPIs change per tab). Page controls sit at the right of the title row: Cluster · City · Dark store, then the period. Adherence and Visit quality use Today · Week · MTD. Field activity is live, with no period. All Nudges tabs use Today · Week · MTD.

### Beat plans › Tab 1 · Adherence (Q2, Q6, Q8)
1. **KPIs (4)**, each with a pace or norm delta and one footer line:
   - **Plan adherence**: planned visits done ÷ planned. Footer: the worst cluster.
   - **Visits per SE a day**, against the 15 norm. Footer: the number of SEs under 15 on most days.
   - **Visit to order**: share of visits with an order. Footer: change vs last period.
   - **Focus days run**: number this week. Footer: lift in orders per visit vs normal days.
2. **AI strip**, one line. Example: "Hyderabad is at 69% adherence: 11 SEs start after 11:00, so the first 3 visits slip. Ask Ravi to review late starts at stand-up." Action: **Nudge CM**.
3. **Needs your attention** (two `.vs-att` cards, rows are links):
   - **Clusters**: adherence under 75%; short visits over 20%; focus day with no lift.
   - **SEs**: not on field 3+ days; under 15 visits 5 days running; drive-by over 20%; flagged with no CM action.
   - Counts only. Each row opens the drill or the Action Centre.
4. **Adherence by territory** (D11 table, Clusters · Cities · Dark stores switch). Columns:
   - Territory + CM;
   - SEs (working / on leave);
   - Plan adherence (G1 bar with a grey tick at 90%);
   - Visits / SE / day (A11 word against the 15 norm);
   - Visit to order;
   - Focus days.
   - A row opens the cluster drill.
5. **Visits per SE a day** (infographic, C1 stacked capsule bars). One bar per cluster, showing the share of SE-days under 15, 15 to 19, 20 to 29 and 30+. This shows at a glance where the norm fails.

### Beat plans › Tab 2 · Visit quality (Q3, Q4, Q5, Q10)
1. **KPIs (4)**:
   - **Short visits**: share under the minimum for the customer type.
   - **Drive-by share** (VP-24).
   - **Never-ordered customers visited**, against the plan.
   - **Fair-day risk**: SEs at risk, marked "threshold pending" (VP-23).
2. **AI strip.** Example: "Short visits doubled in Chennai: 70% are at never-ordered customers, who need 20 minutes. First orders there are flat. Ask Karthik to coach on first-visit pitch." Action: **Nudge CM**.
3. **Visit quality by territory** (table):
   - short visits by customer type (never-ordered, under 4 orders, regular);
   - drive-by %;
   - median visit length;
   - visit to order;
   - new customers per 100 visits.
4. **Outcome by visit goal** (infographic, C3 ranked rows): first order, reactivation, Partnr push, regular. For each goal: conversion, with a grey tick for the India average. This shows which visit types pay.
5. **Customer mix in plans** (infographic, C2 share bar per cluster): never-ordered, new, lapsing, regular. Below it, frequency compliance:
   - "New and one-order customers visited weekly: 64%";
   - "Regulars visited more than monthly: 212 visits".
6. **AI plan changes by reason** (C3 ranked rows): order placed, leave, complaint, campaign, route. One flagged line, "Key customers dropped from a plan this week", opens the list.

### Beat plans › Tab 3 · Field activity (Q1, live)
1. **KPIs (4)**:
   - **On field now** (x / working);
   - **Not checked in by 10:30**;
   - **Idle 2 h+**;
   - **On leave today** (from Darwinbox, read-only).
2. **SE locations** (the existing Leaflet map and cluster panel; one Live · Table switch in the card header).
3. **Field activity by territory** (the table view). Columns:
   - On duty;
   - Not checked in;
   - Idle 2 h+;
   - Visits today vs plan so far;
   - Orders today.
   - Drop Drive-by, Fair-day and Pushes: they belong to tab 2 and to Nudges.
4. **AI line** on the map card (already there). It names the cluster with the most SEs not checked in and the likely reason, from the not-reached reasons.

### Cluster drill (`#/vpfield/<cluster>`)
- Title is the cluster name, with "CM · Ravi Teja Reddy" as the scope line. Tabs mirror Beat plans: Adherence · Visit quality · Field activity, for this cluster only.
- Each tab has the same KPIs as its India version, then a cities / dark stores table, then **SEs by field flags**:
  - Health column (not Cohort);
  - one flag per tag;
  - "CM acted" (Nudged · Called · None), per VP-41.
- A row opens the read-only SE profile. The VP's action on the drill is **Nudge CM**, once in the header.

### Nudges › Tab 1 · Nudge health (VP-10, VP-09, VP-14; Q7)
1. **KPIs (4)**:
   - **Nudges sent** (system + CM). Footer: per SE a day, against the cap.
   - **Fixed by the SE**: % within 24 h.
   - **Ignored**: % not opened in 24 h.
   - **Escalated to CMs**: number unanswered past expiry (VP-09).
2. **Suggested national nudges** (AI card, VP-14). 2 to 3 tiles, each with Review & send or Dismiss. Example: "Stock back in for Castrol 20W-40 in 4 clusters. 380 customers asked for it last week. Send a reminder to SEs in those clusters."
3. **Nudge outcomes by cluster** (infographic, C2 share bar per cluster): fixed, read but not fixed, ignored. Name and CM on the left; median time to fix on the right.
4. **Which nudges work** (C3 ranked rows by nudge type, for example not on field, mechanics left, 40% of target, short visit, stock back in):
   - fix rate, with a grey tick for the average;
   - volume as a small number;
   - template use is part of this (replaces Template adoption).
5. **Nudge load**: SEs over the daily cap and duplicates suppressed, by cluster. Shown only when above 0, as one line in the AI card. Otherwise hidden.

### Nudges › Tab 2 · CM responses (VP-30, VP-41; Q6, Q8)
1. **KPIs (4)**:
   - **Flagged SEs**;
   - **Acted on by CM within 24 h**;
   - **CM nudges sent**;
   - **Fixed after a CM nudge**.
2. **AI strip.** Example: "Snehal left 9 of 13 flagged SEs without action this week. 6 are far behind by the 15th. Ask for a plan at stand-up." Action: **Nudge CM**.
3. **CM responses by CM** (table, one row per CM):
   - flagged SEs;
   - acted within 24 h (G1 bar);
   - median response time;
   - CM nudges;
   - AI-written %;
   - fixed after nudge;
   - focus days.
   - Row action tag: Nudge CM.
4. **CM nudge log** (the current push log, demoted). Search, When, CM, Nudge type, Written by, SE or group, Fixed.

### Nudges › Tab 3 · Broadcasts (VP-12, VP-13; Q9)
- **Header primary button: Send broadcast** (one black primary). The compose form has:
  - Audience (CMs / SEs / both);
  - Mandate and Critical toggles;
  - Tip of the day;
  - preview of the SE and CM view.
- **Broadcast log** (table). When, Title, Audience, Flags, Reach, then the acks funnel (delivered → seen → acknowledged), as a G1 bar. A row opens the list of people who haven't acknowledged, grouped by CM.
- Empty state: "No broadcasts yet".
- The old "Nudge CMs" tab goes. Nudging one CM is a row action (Tab 2) or a header action on the drill.

---

## 7. AI rules for this module

- **Every AI line:**
  - says what happened, with one number;
  - gives the why from the field chain: late start, few visits, short visits, wrong customers in the plan, low conversion, or nudges ignored;
  - offers one action.
  - It has no "Why" label (memory rule) and runs to 2 lines, 3 at most.
- **Where the why comes from:**
  - Adherence gaps: rank SEs and dark stores by share of the missed visits, then compare start time, idle time and not-reached reasons with on-track SEs.
  - Quality: short visits by customer type; conversion by visit goal against India.
  - Nudges: fix rate by nudge type and by CM, and CM response time.
- **Actions the VP can take here:**
  - **Nudge CM**;
  - **Send broadcast**, or a VP suggested nudge;
  - **Create campaign**, which becomes campaign priority in the plans (opens Campaigns);
  - **Open in Action Centre**, for escalations.
  - Never edit a plan, insert visits or nudge an SE.
- **Suggestions, not just alerts:**
  - where a CM's focus day lifted orders per visit, suggest the same focus day to similar clusters;
  - where one nudge type is ignored everywhere, suggest retiring or rewording it.

---

## 8. Design-system compliance (measured on the render, 7 Dec)

| Rule | Status | Fix |
|---|---|---|
| §13 Preview state is not in the page header | ✗ Beat plans and Field health show it in the header | Use the bottom-right Prototype dock |
| §6.67 period control on pages whose numbers follow the period | ✗ Beat plans and Nudges have none, and say "This week" as text | Today · Week · MTD at the right of the title row (none on Field activity) |
| §6.68 tabs first when KPIs change per tab | ✓ Beat plans and Nudges | — |
| §6.68 one toggle per purpose | ✗ Field activity shows Live · Table twice | One, in the card header |
| §6.69 KPI cards, 2 to 4 per row | ✗ Beat plans and the drill have 6 per row; labels wrap to 3 lines ("PLANS CHANGED BY AI") | 4 per row |
| §6.69 figure pattern "x / total" | ✗ "148 of 286" wraps to 2 lines; "33 of 47" | "148 / 286" style, total grey and smaller |
| §6.69 KPI delta chip next to the number | ✗ none on any Field KPI | Pace or norm delta |
| §13 table toolbar on one row (search, filters, export) | ✗ Nudges "CLUSTER" chip row and drill "SHOW" chip row sit above the table | Filter dropdown in the toolbar; drop the Cluster chips, which repeat the header filter |
| Same table switch on the same kind of table | ✗ Field activity has Clusters · Cities · Dark stores; Beat plans has none | Add it to every territory table |
| Table fits the card | ✗ Beat plans' 9th column (Nudges pushed) is clipped | 6 or 7 columns (section 6) |
| Section-header skill | ✗ "SEs to look at" (advice); "Beat plans by cluster" names the page, not the measure | "SEs by field flags", "Adherence by territory" |
| Footnotes are not internal notes | ✗ three "Read-only…" footnotes, one says "prototype sample data" | Remove them |
| AI on every module (§6.29, §6.69 shapes) | ✗ none on Beat plans or Nudges (only the map line) | AI strip per tab; AI card on Nudge health |
| §12 infographics from C1 to C4 and G1 only | ✗ no charts at all, apart from the map | C1, C2, C3 and G1 as listed in section 6 |
| Title = sidebar label | ✗ drill title "Field health" | Cluster name, with the scope line |
| Persona (V) | ✗ "Nudge CMs" opens the CM page | Remove the tab; Send broadcast and Nudge CM |
| §6.69 cards 8px, 1px #e8ebf1, no shadow, titles 18/500 sentence case | ✓ | — |
| D11 table framed, no divider after the last row | ✓ | — |
| Numbers in Geist, tabular; no left strokes; no Partnr tag | ✓ | — |

---

## 9. Decisions needed from you

1. **Three tabs on Beat plans** (Adherence · Visit quality · Field activity), or keep two and put quality inside Adherence?
2. **Nudges tabs:** Nudge health · CM responses · Broadcasts. Should Broadcasts live here or under Communications?
3. **Thresholds** to show until the client confirms them:
   - adherence goal 90%;
   - drive-by red above 15%;
   - CM response window 24 h;
   - fair-day threshold (8 or 15 visits a day, pending).
4. **Re-seed the data** to 350 SEs with at most 50 per CM? This changes numbers on other VP pages too.
5. **Data we don't have yet:**
   - visit duration by customer type;
   - not-reached reasons;
   - AI plan-change reasons;
   - nudge cap and dedupe logs.
   - Until then these show sample data.

---

## 10. Revised after your review and built (7 Dec, v876)

Your review changed sections 6 and 7 as follows. This section supersedes them where they differ.

**Beat plans is one tab.** Adherence and visit quality share the **Beat plans** tab. **Field activity** keeps its own tab because it's live: it has no period, while the plan numbers follow Today · Week · Month. A period switch above a live map would mean two different "nows" on one screen.
- Beat plans tab, top to bottom:
  - 4 KPIs: Plan adherence, Visits per SE a day (against the 15 norm), Short visits, Visit to order.
  - One AI line: the cluster furthest off plan, the reason, and Nudge CM.
  - Needs your attention: clusters | SEs, counts only.
  - Plan adherence by cluster / city / dark store (table).
  - Visits per SE a day by cluster (C1 stacked bars).
- Field activity tab:
  - 4 live KPIs: On field now, Not checked in, Idle 2 h+, On leave today (Darwinbox).
  - The map, or a presence-only table. One Live · Table switch, in the card.

**How the cluster drill opens.** It is one page (no tabs), reached from:
- a row in **Plan adherence by cluster**;
- a city or dark-store row in the same table or in the Field activity table, which opens the cluster scoped to that city or dark store, with "Show the whole cluster" to widen it;
- a cluster in an attention pop-up ("Clusters under 75% plan adherence" and the others).

On the drill:
- the title is the cluster name, with "CM · name" under it, and Nudge CM in the header;
- the same 4 KPIs for the cluster, then plan adherence by city / dark store, then **SEs by field flags** (Health, visits a day, short visits, drive-by, main flag, CM action);
- an SE row opens the read-only SE profile.

**Nudges is one page** (your spec):
- **Send nudge** (black) and **Broadcast** sit at the top right, beside the period and filters. Broadcast opens the existing broadcast form; its log stays in Communications.
- The Send nudge form has:
  - To: CMs · SEs · CMs and SEs;
  - Cluster: all or one;
  - one person, or all of them;
  - nudge type, which fills an AI draft the VP can edit.
- KPIs: Nudges sent (to SEs / to CMs), Got a response, No response, Time to respond.
- **Needs your attention** (nudges that need you): your nudges to CMs with no reply; SEs ignoring 2+ nudges; clusters where SEs ignore over 20%. A row filters the log below.
- **Suggested nudges** (AI): actions that may need you, each with one button (Send nudge or Broadcast).
- **Nudge log**: one table for CM and SE nudges, with All · CMs · SEs and a Response filter. Columns: When, From (System / CM, AI-written or not / VP), To, Nudge, Response (Fixed, Replied, Seen with no reply, No response), Response time. A row opens the message.

**AI only where it helps:**
- the Beat plans AI line, only when a cluster is under 90% adherence;
- the existing line on the live map;
- Suggested nudges.

None on the drill, the Field activity table or the log.

**Design-system issues from section 8, all fixed:**
- Preview state is in the bottom-right Prototype dock.
- Today · Week · Month on Beat plans, the drill and Nudges.
- 4 KPIs per row with one footer line, using "x / total".
- One Live · Table switch.
- Filters sit in the table toolbar; the Cluster chips are gone.
- Territory switch on every territory table; no clipped columns.
- Titles follow the section-header skill.
- No internal footnotes.
- The drill title is the cluster name.
- "Nudge CMs" no longer opens the CM page.
- The map panel reads "26 / 47 SEs".

**Still open** (section 9 decisions):
- the SE count (339 vs 350, and two CMs over 50);
- the 90% adherence goal and the 15% short-visit and drive-by limits;
- sample data for visit length, the reasons behind AI plan changes, and nudge responses.

---

## 11. Built after v876, and what is still open (7 Dec, v880 and v883)

**Built since section 10:**
- **Field activity works like Live Tracking on the CM dashboard** (v880):
  - SE list on the left, with search, a Status filter and an Activity filter. SEs who need attention come first.
  - Map on the right: cluster bubbles, then city bubbles, then SE pins. A red badge counts the SEs who need attention.
  - Each SE has a pop-up with View profile and Nudge CM. Outside Delhi NCR, a city shows its area and dark stores.
  - The four live KPIs open the list with their filter. The fourth KPI is now **Behind schedule** in place of On leave today; On leave is a Status filter in the list.
  - In the Table view, Behind schedule replaces Orders today.
- **KPIs** on Beat plans, the drill and Nudges follow §6.69: delta chip beside the number, one footer line in words.
- **Needs your attention** on Beat plans is one card, with Clusters | SEs side by side.
- **Cluster drill:**
  - The table is **Flagged SEs**. Flags come from field numbers: off the field, not checked in, drive-by and short visits, under 12 visits a day, idle 2 h+, late start.
  - The page filters are hidden, because the drill is already one cluster.
- **Nudges:**
  - Today's responses never come after the current time.
  - Median time counts replies and fixes only.
  - A nudge that was only seen shows "Opened after X".
- **Nudge CMs pop-up** (shared by every VP page, v883):
  - Send is on the right.
  - Each CM is an even tile, with the name over the cluster.

**Settled from section 9:**
- **Q1:** Beat plans is one tab; Field activity stays its own tab.
- **Q2:** Nudges is one page. ~~Broadcast opens the existing form, and its log stays in Communications.~~ Superseded 7 Dec (v891, user): Broadcast is folded into Send nudge (to one person, a cluster or everyone).

**Still open: needs the client:**
1. **SE count.** The data has 339 SEs, against the client's 350, and two CMs are over 50 SEs. Re-seeding the data to 350 changes numbers on other VP pages too.
2. **Thresholds** shown until confirmed:
   - 90% adherence goal;
   - 15% short visits;
   - 15% drive-bys;
   - 24 h CM response window.
3. **Visits a day.** The KPI norm is 15, but the SE flag fires under 12. One number, or both on purpose?
4. **Data we don't have yet** (sample data until then):
   - visit length by customer type;
   - not-reached reasons;
   - AI plan-change reasons;
   - nudge responses;
   - nudge cap and dedupe logs.

**Still open: needs you:**
5. **Review the live map** (Field activity) before signing off Field. It has not been reviewed since the rebuild.
6. **Flagged SEs with no CM action reads 171.** The flags now come from field numbers, so the count is high. Keep it, or count only SEs with two or more flags?

---

## 12. Status at v891 (7 Dec): built, not signed off

All work the user asked for in Field is built and live. Field is **not signed off**: the client items and user reviews below are still open.

**Built since section 11:**
- **Beat plans:**
  - **View all beat plans**, as on the CM dashboard.
  - **Results** tab: the plan's impact per CM. Below 100% reads "Close to target", never "On track".
  - The **Needs your attention** card is redone in the §6.69 style.
- **Visits & calls** (new page in Field, v888):
  - KPIs:
    - visits that got an order (goal 40%);
    - calls that got an order (goal 30%);
    - beat adherence (goal 90%);
    - orders likely missed.
  - AI escalations are national themes, ranked by cluster: suspicious visits, big orders, complaints, competitors, stock. Each opens a pop-up grouped by CM, with Nudge CM.
  - Tabs: Needs your attention, By CM (drills to that CM's SEs), Visits, Calls.
  - A record opens the CM dashboard's interaction pop-up. The VP's action there is Nudge CM.
- **Field activity** (v891):
  - Opens on one card per CM. A card drills to that CM's SEs, with a back bar.
  - Fifth KPI, **Nudged by CM**.
  - SE cards and the table say whether the CM nudged that SE.
- **Nudges** (v891):
  - **Fixed after a nudge** replaces Time to respond.
  - **Needs your attention** has four ranked rows in place of the 703 count:
    - your nudges to CMs with no reply;
    - CMs who haven't nudged their flagged SEs (opens Field activity);
    - SEs ignoring nudges;
    - clusters where nudges are ignored.

    Tabs: All, CMs, SEs. Suggested nudges sit below.
  - **Broadcast is folded into Send nudge** (to one person, a cluster or everyone). This supersedes Q2.
  - The log covers CM and SE nudges, with a **From** filter: From you, From CMs, Automatic.
  - **Rules and parameters** tab:
    - 13 built-in rules (8 to SEs, 5 to CMs).
    - Each rule can be edited, switched off or deleted (with a confirmation). A deleted rule can be restored.
    - **Set a new parameter** adds a rule.
    - Changes last only while the page is open.
- **Communications** (VP's own page, under Operations, v891):
  - Modelled on the CM's page. Conversations with the 7 CMs, the National Distribution Head, an All CMs group and the announcements channel.
  - Call history, and CM requests approved in the chat.

**Still open: needs the client:**
1. **SE count:** 339 in the data against 350, and two CMs are over 50 SEs.
2. **Thresholds**, shown until confirmed:
   - 90% adherence;
   - 15% short visits;
   - 15% drive-bys;
   - 24 h CM response window;
   - Visits & calls goals: 40% of visits and 30% of calls getting an order.
3. **Visits a day:** the KPI norm is 15, but the SE flag fires under 12. One number, or both on purpose?
4. **Data we don't have yet** (sample data until then):
   - visit length by customer type;
   - not-reached reasons;
   - AI plan-change reasons;
   - nudge responses;
   - nudge cap and dedupe logs;
   - call transcripts and AI escalation tags;
   - who is behind each Nudges rule (VP or system) and its real triggers.

**Still open: needs you:**
5. **Flagged SEs with no CM action reads 171.** Keep it, or count only SEs with two or more flags?
6. **Review before sign-off:**
   - Field activity: CMs-first view, live map, Nudged by CM;
   - Beat plans: Results tab;
   - Visits & calls;
   - Nudges: attention card, Send nudge, log, Rules and parameters;
   - Communications.
7. **Rules and parameters:** should rules be saved for real (Settings), and can CMs see or change the VP's rules?
