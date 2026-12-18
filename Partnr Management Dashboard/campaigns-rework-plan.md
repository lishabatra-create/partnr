# Campaigns: rework plan (18 Nov 2026, for approval before any build)

Part A defines the module's job and judges every element against it, on all three screens: the Overview (`#/campaigns`), the campaign page (`#/campaigns/<id>`) and the creation wizard (`#/campaigns/new`). The layout follows **Part B of `my-team-rework-plan.md`**, which is still a draft. Nothing is built until this plan is agreed.

Seen on the local prototype at 1440×900 on 18 Nov. The numbers below are from that copy.

---

## Part A: what Campaigns is for

### Who and when
- **Cluster Manager**, in the office, with up to 50 SEs.
- Most campaigns come from the centre (Category team, Sales ops). Some are the CM's own.
- Opens Campaigns **after stand-up** (09:00), to see which campaign is slipping before the day's check-ins. Opens it again **the afternoon before a focus day**, to choose which stores or cohorts to push. Opens it **once a week** to check drafts, approvals and anything that has ended.
- A campaign is only a means to the four numbers the CM is accountable for. Each objective feeds one of them:

| Objective | Feeds |
|---|---|
| Partnr switch | **Partnr GMV** |
| First orders | **New customers** |
| Reactivation, repeat purchase | **Unique ordering customers** |
| Category cross-sell | **Retail GMV** |

- **The only levers:** call an SE, send a nudge, set a focus day (campaign priority for chosen dark stores or SE cohorts, set the day before or that morning). The CM also **designs local incentives**, which **SEP/VP approve**. The CM does not assign customers, change beat plans or approve anything.

### The one question
> **"Which campaigns are slipping, why, and which SEs or dark stores do I push today?"**

Every block must answer that question or one that follows from it:
1. Which live campaigns are behind expected pace, and which of my four numbers do they hurt? *(summary)*
2. Why is each one behind, and who do I call or nudge? *(exceptions, with the lever)*
3. Where is the gap: which dark store or cohort gets the focus day? *(breakdown)*
4. What is waiting on me: changes requested, drafts, incentives to propose? *(my actions)*

A block that answers none of these goes.

### The problem in one line
**The Overview leads with "Campaign GMV ₹30.3 L"**, which isn't one of the CM's four numbers and adds up unlike campaigns. **"Which SEs need help" is counted three ways** (48/48 with 28 needing help, 12/45 on pace, 12+11+10+18 = 51 in the bar). **The campaign page spreads one story over four tabs** with three different GMV figures.

---

### Screen 1: Overview (`#/campaigns`): about 11 blocks today

| Element | Verdict | Why |
|---|---|---|
| Period switcher (Today … MTD) | **Cut** | Campaigns run on their own dates. The switcher only changes the GMV KPI, which is being cut, so it would drive nothing. |
| 7 filters (Cluster, City, Dark store, Cohort, SE, Objective, Status) | **Cut** | A CM has 5 live campaigns and at most 50 SEs. Cluster and city don't apply to one CM's scope. Objective and status become the list's grouping. Dark store and cohort become the switch on *Where the gap is*. SE drill-down is the campaign page. |
| KPI: Campaign GMV · MTD ₹30.3 L | **Cut** | Not an accountable number. It mixes cross-sell GMV with Partnr GMV and appears to include October campaigns under "month to date". |
| KPI: Customers converted 600 | **Cut** | Adds first orders, reactivations and cross-sell buyers together, so no decision follows from the total. It also disagrees with the funnel (601). |
| KPI: Live campaigns on pace 1/5 | **Keep**, moved into the subtitle | It's the headline answer: "5 live · 1 on pace". |
| KPI: SEs contributing 48/48 · 28 need help | **Merge** into *SEs holding campaigns back* | A third count of the same people. It disagrees with 12/45 below. |
| Campaigns by status (stacked bar + 5 counts) | **Merge** into the list | Status becomes the list's grouping: Live, Needs you, Scheduled & pending, Completed. The bar repeats the counts, so it goes. The Cancelled campaign is missing from it today. |
| Campaign performance table (7 columns + inline intervention rows) | **Keep, rebuilt** as *Live campaigns* | This is the summary. Columns become: Campaign · Feeds (which of the four) · vs expected · **one** reason · days left · lever. "Effectiveness" says "no history" on 3 of 5 rows, so it becomes part of the reason. "Execution" (% reached vs % time) also becomes the reason. The inline intervention rows become the reason column. Completed campaigns move out. |
| Customers in live campaigns (funnel bar + table + overlap note) | **Cut** from the Overview | A funnel summed across campaigns with different audiences. It needs a footnote ("776 counted once") to make sense. The funnel stays on each campaign page. |
| Remaining opportunity (1,173 + table) | **Cut** | "Not contacted" is already the execution reason. The CM can't assign customers, so there's no lever. Its numbers don't reconcile: the rows sum to 1,788 against 1,173 in the headline. |
| SE contribution (Needs help / Top performers, 12/45, bar, table) | **Merge** into *SEs holding campaigns back* | Group SEs by reason: not contacting campaign customers (execution) or contacting but not converting (conversion). Each group gets a face pile and **Nudge all** or **Call**. "Top performers" drives no action, so it's cut. |
| Dark store contribution (11/18, table) | **Keep** as *Where the gap is* | This is what the focus day acts on. It gets a By dark store / By cohort switch and one AI line with a reason and **Set focus day**. |
| New campaign (primary button) | **Depends on decision 1** | |

### Screen 2: Campaign page (`#/campaigns/<id>`): 4 tabs and about 14 blocks today

| Element | Verdict | Why |
|---|---|---|
| Header: status pills, description, objective, dates, days left, SEs, stores | **Keep** | It's context. Add **"Feeds retail GMV"** (the objective → accountable number link). |
| Header actions: Nudge SEs behind · Open customers | **Keep Nudge**, **cut Open customers** | The CM doesn't work customer lists. |
| "4 notes about this data" | **Cut** | Method notes belong in the design doc or a tooltip on the metric, not as a link on the page. |
| Tabs (Progress, Outcomes, SEs, Offers & incentives) | **Cut** | With duplicates gone, one page in reading order is enough. |
| AI strip ("75% of expected · conversion gap…") | **Keep** as the page's one AI block | A reason plus one action (Nudge the 5 SEs). |
| 4 KPI cards: primary metric · Remaining · Reach · Contact → order | **Keep, tightened** | Primary metric vs expected. Needed per day vs run rate. Contacted (% of targeted). Contact → order vs the usual rate. These are the pace and the two reasons. |
| Pace chart (actual · expected · run rate) | **Keep** | It's the only view of whether the gap is closing. |
| Outreach and conversion (8 rows) | **Keep, cut to 3 stages** | Targeted → Contacted → Converted. "Ordered without SE contact" becomes a note. "Follow-ups pending" and "Cancelled / returned" are cut: no lever. |
| Business outcomes (Attributed GMV ₹4.79 L, orders, new, reactivated, Partnr GMV, repeat; raw ₹25.1 L) | **Merge** into one line under the KPIs | "Also added: 14 new customers · ₹1.32 L Partnr GMV". That links the campaign to the four numbers. The extra GMV figures go: three different GMVs on one page. |
| Geography table (by cluster) | **Merge** into *By dark store* | One CM means one cluster, so a cluster row is a single row. |
| Outcomes tab: 6 counts + top 12 uncontacted customers | **Cut** | The counts repeat the funnel. The customer list has no CM lever, because the AI beat plan already schedules them. |
| SEs tab: 2 AI strips + 8-column table | **Keep, rebuilt** as *SEs* | Columns: SE · target · achieved vs expected · contacted of targeted · **one** reason · Call / Nudge. Behind SEs first, then the rest under "All 22". The two AI strips become the reason groups' **Nudge all**. Visits · calls, planned and orders · GMV go. |
| Offers & incentives tab: products, customer offer, "SE earns ₹5/unit (provisional)", Propose SE incentive | **Keep, compact** as *What SEs pitch* | Products and the central offer (view only), plus **Propose local incentive**: a real CM lever. "SE earns ₹5 per unit" is unconfirmed: decision 4. |
| Pending / draft states: Plan card · Target split (48 rows) · Approval · History | **Keep Plan and Approval**, **cap Target split at 5** ("View all 48"), **History collapsed** | A 48-row list has no decision unless it's being edited. |
| Changes-requested state: the ask + Edit and resubmit | **Keep** | It's a CM action. It surfaces on the Overview under *Needs you*. |

### Screen 3: Wizard (`#/campaigns/new`): 6 steps and about 25 fields today

| Step / field | Verdict | Why |
|---|---|---|
| Name, description | **Keep** | |
| Objective (5 radios) | **Keep** as one dropdown, labelled with its metric and the number it feeds | You asked for a dropdown (open comment). The objective **is** the metric choice, so the separate Primary metric field goes. |
| Intended outcome (text) | **Cut** | Derived from the objective, so typing it is busywork. |
| Primary metric | **Merge** into Objective | See above. |
| Secondary metrics | **Cut** | Every campaign reports against the four numbers anyway. |
| Instruction to SEs (+ Suggest another) | **Keep** | It's what SEs see in the app. |
| Focus: Field / Product / Both | **Cut** | Set by the objective. Product objectives have products, the others don't. |
| Influence AI beat plans: Yes / No | **Cut** | The client confirmed beat plans are AI-run. A live campaign always feeds them. The CM's control is the focus day. |
| Priority: Normal / High | **Merge** into focus day | The focus day is the client's mechanism for priority. |
| Which SEs: entire team, cluster, city, dark stores, selected SEs, cohort, criteria | **Keep, cut to 3** | Whole team · dark stores · cohort. Cluster and city don't apply to one CM. "Criteria" groups are cohorts. Hand-picked SEs: cut. |
| Group membership: dynamic / fixed | **Cut** | Pick one default (fixed at launch) and state it. |
| Customer refinements: lifecycle, potential, inactivity days, brand | **Keep, collapsed** under "Refine audience" | Defaults come from the objective. |
| Products step | **Keep only for Partnr switch and cross-sell** | Skipped for the other objectives. |
| Dates, target (+ recommended) | **Keep** | |
| Secondary targets | **Cut** | |
| Per-SE target split (editable) | **Keep read-only** (auto split, view the top 5) | Hand-editing 50 targets is the manual work the critical principle forbids. |
| Customer offer (view only) | **Keep** | |
| SE incentive (slabs) | **Keep** | The CM designs it. It shows its own approver, **SEP/VP**, which is separate from the campaign's approver. |
| Review & submit (approval route) | **Keep** | |

**From 6 steps to 3:** *What & who* (objective, name, stores or cohorts, products if needed) → *Target & dates* → *Incentive & review*.

---

### Proposed layouts

**Overview: one page, no tabs**
```
Campaigns                                              [+ New campaign]
5 live · 1 on pace · 1 waiting on you

┌ Live campaigns (12 cols) ──────────────────────────────────────────────┐
│ Campaign            Feeds            vs expected   Why behind          Left   │
│ East NCR First Ord. New customers    73% ▬▬▬▬╎     Audience too small   4 d [Review]
│ Brake Parts Booster Retail GMV       75% ▬▬▬▬╎     Low conversion: 21%  13 d [Nudge 5]
│ Partnr 20W40 Switch Partnr GMV       89%           Reach: 41% contacted 20 d [Nudge 6]
│ Delhi Regulars      Unique ordering  92%           Reach                14 d [Nudge]
│ Win-back November   Unique ordering 106%           On pace              20 d
└──────────────────────────────────────────────────────────────────────────────┘
┌ SEs holding campaigns back (8) ─────────┐┌ Needs you (4) ─────────────────┐
│ Not contacting campaign customers · 10   ││ Changes requested · Reactivation│
│   ◐◐◐◐ +6               [Nudge all]      ││   catch-up        [Edit & resubmit]
│ Contacting, not converting · 18          ││ Draft · Sonipat First Orders   │
│   ◐◐◐◐ +14              [Call]           ││                       [Finish] │
│ (one row per reason, capped at 5)        ││ Pending · Spark Plug · with NH │
└──────────────────────────────────────────┘│ Scheduled · Chain Kit · 16 Nov │
                                            └────────────────────────────────┘
┌ Where the gap is (12) ─────────────────── [By dark store | By cohort] ┐
│ ✦ Ballabgarh is furthest behind: 2 of 3 SEs haven't contacted…  [Set focus day] │
│ Dark store · SEs · Live campaigns behind · Contacted · vs expected   (worst 5, View all 18) │
└──────────────────────────────────────────────────────────────────────┘
Completed (2) ▸   name · result vs target   (collapsed)
```
Blocks 1 and 2 are visible at 1440×900 without scrolling. **From about 11 blocks to 4.**

**Campaign page (live): one page, no tabs**
```
Campaigns /
Brake Parts Booster                                    [Nudge 5 SEs behind]
Active · Behind pace · Cross-sell → feeds Retail GMV · 3–23 Nov · 13 days left · 22 SEs · 8 dark stores

┌ Category GMV ┬ Needed / day ┬ Contacted ─┬ Contact → order ┐
│ ₹1.66 L      │ ₹37.7k       │ 41%         │ 21%               │
│ 75% of exp.  │ run rate 24.8k│ 336 of 813 │ usual 33%         │
└──────────────┴──────────────┴─────────────┴───────────────────┘
Also added: 14 new customers · ₹1.32 L Partnr GMV
✦ Conversion gap: contacted customers are converting at 21% vs 33% usual.  [Nudge the 5 SEs]
┌ Pace (8) ─────────────────────────┐┌ Funnel (4) ───────────┐
│ actual · expected (dashed) · today ││ Targeted   813        │
│                                    ││ Contacted  336  41%   │
│                                    ││ Converted   95  12%   │
└────────────────────────────────────┘└───────────────────────┘
┌ SEs (12) ──────────────── [Behind 10 | All 22]  search ┐
│ SE · target · vs expected · contacted of targeted · reason · Call / Nudge │
└───────────────────────────────────────────────────────┘
┌ By dark store (6) ──────────┐┌ What SEs pitch (6) ───────────────────┐
│ worst 5 · vs expected        ││ 3 products · Brakes ₹150 off ₹1,500+  │
│            [Set focus day]   ││              [Propose local incentive]│
└─────────────────────────────┘└───────────────────────────────────────┘
History ▸ (collapsed)
```
**Not live** (draft, pending, changes requested, scheduled): Plan summary (6) + Approval route & status (6), the target split capped at 5, and History collapsed. **Completed:** result vs target, "Also added" line, SE and store tables showing the final figures.

**Wizard:** 3 steps on the same step rail. Footer: Back · Save draft · Next. No "Step x of y" text and no Cancel (per your comments).

---

### Data fixes needed with this
1. **One SE count.** The KPI says 48/48 SEs contributing, 28 needing help. The SE card says 12/45 on pace, and its bar adds to 51. Use one denominator (scheduled SEs) and give each SE **one** reason.
2. **Converted:** 600 in the KPI vs 601 in the funnel.
3. **Not contacted:** 1,173 in the headline vs 1,788 summed across rows (Overview). 477 on the Progress tab vs 454 on Outcomes (campaign page).
4. **Three GMVs on the campaign page:** Category GMV ₹1.66 L, attributed GMV ₹4.79 L, raw ₹25.1 L. Keep the primary metric only.
5. **"Month to date" Campaign GMV** includes the October campaigns. This goes with the KPI.
6. **Status counts:** the Cancelled campaign isn't counted ("11 in scope" of 12). "Drafts 2 · 1 needs changes" lumps *Changes requested* in with drafts.
7. **Colour:** health pills use green, yellow and orange. Rule: **red and black only**. Behind is red. Everything else is ink or grey.
8. **Breadcrumb grows:** after visiting a few pages it reads "Campaigns / Brake Parts Booster / Spark Plug Cross-sell / New campaign".
9. **Wording:** "Reactivation of inactive *mechanics*" in the objective list. Use "customers" everywhere. Use "Unique ordering customers" for the metric, same as My Team.
10. **Scope (shared data, not mine to fix):** campaigns span NC1 + NC2 with 48 SEs and 18 dark stores. One *Cluster* Manager normally has one cluster. I'll flag it to the session that owns `data.js`.
11. **Approvers:** campaigns go to the National Head. Local incentives go to **SEP/VP**. The UI must show the two routes separately.

Other modules (Command Centre, My Team, Home, Analytics, Beat) read `D.campaigns` (`status`, `target`, `achieved`, `funnel`). That record shape stays as it is, so nothing breaks outside this module.

---

## Decisions I need from you
1. **Does the CM create campaigns?** The client confirmed the CM *designs local incentives* (SEP/VP approve), and a local incentive needs an audience, a target and dates, which is the same form.
   - **(Recommended) A:** keep **New campaign** as one 3-step flow for *local campaigns with an optional incentive*. Central campaigns stay read-only.
   - **B:** the CM only monitors central campaigns. Remove the wizard and keep **Propose local incentive** on each campaign.
2. **Set focus day** sits on the dark-store gap and on each campaign row. Focus-day setup itself belongs to the Beat module (another session), so the button links there with the campaign and stores pre-filled. Agree?
3. **"SE earns ₹5 per unit"** is provisional and unconfirmed. Cut it, or keep it with a "Provisional" label?
4. **Approve the verdicts** above, or mark any you disagree with.
5. **Part B** of the My Team plan is still a draft. I'll build to it as it stands unless you change it.

Once approved: build, smoke-test, publish, and reply to the 7 open Campaigns comment threads (Realistic ceiling, Step 1 of 6 ×2, Cancel, Instruction to SEs, Primary metric dropdown, Intended outcome spacing).
