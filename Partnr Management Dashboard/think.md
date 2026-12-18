# think.md: checking every request before building (18 Nov 2026)

**The rule.** Every request and every element goes through five questions before anything is built:

| # | Question | Fails when… |
|---|---|---|
| L | **Logical**: does it follow from the CM's job (four target KPIs; call / nudge / focus day)? | It answers a question the CM never asks. |
| S | **Sensible**: is it the simplest way to answer that question? | Two charts say the same thing, or text explains a chart. |
| V | **Should the CM see it here?** | It belongs on another page, or only matters once a month. |
| U | **Would the CM understand it in 5 seconds?** | It needs a legend, a footnote, or our internal vocabulary. |
| D | **Is the data right?** | It disagrees with another number on screen, or a rule mislabels people. |

Scores: ✅ passes · ⚠️ partly · ❌ fails. A ❌ on L or V removes the element; a ❌ on S, U or D redesigns it.

**Scope.** My Team (new) (`#/team?nv=1`) and, from it, a new SE detail page (`#/se/<id>?nv=1`). The original My Team and SE pages stay exactly as they are.

---

## 1. Things you asked me to explain

**Team GMV: "23% ahead" next to "▲ 18.3%" (Today).**
These are two different comparisons placed side by side:
- **23% ahead** is GMV so far today (₹7.18 L) against what was expected by 15:50 (₹5.86 L). That's pace against target.
- **▲ 18.3%** is GMV today against the same time last Tuesday (3 Nov). That's growth against last week.

Both are true, but two percentages in one line, with different bases, read as a contradiction. → **Keep pace against target** (the CM is judged on target). The week-on-week change moves into the tooltip.

**Partnr tab with no expected line.**
That was my mistake in V495. I said Partnr has no separate target, but it does: each SE has a Partnr target, 18% of their GMV target. → **Add the dashed expected line** for Partnr, the same as Total.

**Team effectiveness: what it is.**
Every SE is checked against 4 rules for the period:
1. **Finishing planned visits:** did 85% or more of the visits the AI planned.
2. **Getting orders from visits:** converts at least 75% as well as a typical SE.
3. **Keeping customers buying:** has at least 95% as many ordering customers as last period.
4. **Winning back customers:** reactivated as many inactive customers as the target expects by now. When no SE has a reactivation target yet, the card says **"None due yet"**. That's probably the "NDUV" you heard.

The card then counts SEs passing all 4, 3, or 2 or fewer ("4 of 48 doing well · 31 need help"), and shows a ring and the 4 bars.
- **L:** ✅. These are the *reasons* GMV is behind: visits, conversion, retention, win-back.
- **S:** ❌. A summary count, a ring and 4 bars give three views of the same thing.
- **U:** ❌. "4 / 48 doing well on every check" means nothing without the rule text.
- **D:** ⚠️. It uses 48 SEs on MTD but 45 on Today, which is correct but unexplained.

→ **Redesign as "Why the team is behind":** 4 plain-language rows, e.g. "Finishing their planned visits · 13 of 45 SEs". Each row has a bar, and the worst row carries **one** action. No ring, no "doing well" summary.

**Priority: why is Sunil Critical, Prateek Critical, but Ritu High, when they show the same problem?**
- **The rule:** an SE's priority is the *highest* severity among **all** their open issues.
- **What the column shows:** only the *first* issue ("No activity for 4–5 days") plus "+2 more". The issue that actually made Sunil Critical is hidden in "+2 more".
- **The data is also wrong:** "No activity for 4 days" sits next to "Checked in all 4 days" and 48 visits this month. The inactivity rule counts the wrong thing; this is audit item H1, and the other session's patch fixes it.

→ **Fixes:**
- Use the **corrected inactivity rule** (apply that patch on the new pages).
- **Drop the Priority column and the Critical / High / Medium quick filters.** Show **one** reason per SE: the one that sets their urgency.
- Above the table, the AI names **the 3 to act on now**, each with why and a Call button.

**"Organic" orders (SE profile, Orders tab: "2 SE · 30 organic").**
Orders the customer placed in the Partnr app themselves, with no SE visit or call before them. The SE still gets credit, because the customer is mapped to them. 30 of 32 orders being organic means the SE barely influences their own book. That's a strong signal, but it's hidden in tiny text. → **Give it its own block on Orders:** "SE-placed 2 · Self-ordered 30". The AI flags customers ordering on their own while the SE isn't visiting.

**Weekly gate, "Gate at risk", "Needs 14% more of the new + reactivated goal".**
- **Cohort incentive gates (client):** an SE must hit the cohort's weekly gate to unlock that week's incentives, and the monthly gate (e.g. 25 new customers), or they lose the month's weekly incentives.
- **"Needs 14% more…"** is an AI-style sentence written into a table footer.

→ **Move gate status into the SE header** as one tag ("Weekly gate · at risk"). The "what to do" goes in the page's one AI line.

**"Qualifying orders".**
Orders of ₹1,500 or more count towards the order incentive. That's an incentive rule, not a KPI the CM is judged on. → Show it only in the gate pop-up.

**The header line "Okhla · Delhi · NC1 · Delhi & West UP".**
"Delhi & West UP" is a fourth geography level, but the client confirmed only dark store → city → cluster (audit 2 flagged it too). → **Show "Okhla · Delhi · NC1" only.**

**Health score: "13 parameters".**
The score adds 7 parts that total 100:

| Part | Points |
|---|---|
| Sales vs target | 20 |
| Attendance | 10 |
| Visit completion | 15 |
| Conversion | 15 |
| Partnr share | 15 |
| Customer retention | 10 |
| Follow-up discipline | 15 |

There are no 13 parameters; if any copy says 13, it's wrong. → **Show the score as a ring** (55, with the ring filled to 55%). Remove the "/ 100" tag and the list. Clicking the ring opens a centred pop-up with the 7 parts.

---

## 2. Data contradictions found while checking (must be fixed, not just restyled)

| # | Where | What disagrees | Fix |
|---|---|---|---|
| D1 | All SEs, SE profile | "No activity for 4 days" while checked in daily, with 48 visits this month | Corrected inactivity rule (the other session's patch) |
| D2 | SE profile | Brand mix Partnr **₹91,923** (last 30 days, from the order list) vs Targets Partnr **₹23,854** (month to date, from SE totals) | Every block on the page follows **one period** (the page switcher) and **one source** |
| D3 | SE profile | Visits & calls tab: **0 visits** in 7 days; My Team: **48 of 101** visits this month | Same: one source for visits |
| D4 | SE profile | Orders: **33 orders** in 7 days; month-to-date totals say 53 orders | Same |
| D5 | Last call | "Missed the 10-orders-a-day target on **29 of 29** days" for an SE at 22% of target | Section removed (you asked) |
| D6 | Field discipline | Uses its own green / blue / red, not our tokens; absent shown as a red dot | Redesign (§3.3) |

---

## 3. Verdict on every point you raised

### 3.1 My Team (new)

| Point | L | S | V | U | D | Decision |
|---|---|---|---|---|---|---|
| All SEs: a table inside a white card | ✅ | ❌ | ✅ | ⚠️ | ✅ | **Drop the outer card.** Title, search and filters sit on the page; the table keeps its own frame. |
| Name underlines on row hover | ✅ | ❌ | ✅ | ✅ | ✅ | **No underline.** The whole row highlights on hover. |
| Quick filters Critical / High / Medium | ⚠️ | ❌ | ❌ | ❌ | ❌ | **Remove**, with the Priority column (see §1). |
| "3 SEs", "4 SEs", "+2 more" counts in the table | ⚠️ | ❌ | ❌ | ⚠️ | ⚠️ | **Remove.** One reason per row. |
| AI "16 open cases, 3 critical" | ❌ | ❌ | ❌ | ✅ | ✅ | **Replace:** "Act on these 3 now: <name> · why · Call". |
| Cohort pop-up (quick filters, "doing well" section) | ⚠️ | ❌ | ⚠️ | ⚠️ | ✅ | **A plain list of the cohort's SEs** with a "Behind" tag where it applies. The AI names the 3 who need help and why. The "doing well" section goes. |
| Needs you today second line ("7% of scheduled · Check-ins close at 10:30 · …") | ✅ | ❌ | ⚠️ | ✅ | ✅ | **One short evidence line** ("37 planned visits waiting"). Drop what the CM already knows. |
| KPI second lines | ⚠️ | ❌ | ✅ | ⚠️ | ✅ | **One pattern for all four:** the urgent part of the number, in red when it's bad.<br>• Checked in: "3 not checked in"<br>• Behind pace: "5 far behind"<br>• Needs attention: "in 3 reasons below"<br>• Total SEs stays neutral |
| Live Team Availability title vs status bar misaligned | ✅ | ✅ | ✅ | ✅ | ✅ | **Align** the title, bar and legend on one left edge. |
| Thick stroke on a selected availability segment | ✅ | ❌ | ✅ | ✅ | ✅ | **Replace with a subtle state:** other segments fade to 40%. |
| AI lines on Team GMV / Effectiveness / Sales vs target (long, number-heavy) | ✅ | ❌ | ✅ | ❌ | ✅ | **One line per card: "Why:" + the cause + one action.** No restated numbers. |
| Team GMV: Partnr tab with no expected line | ✅ | ✅ | ✅ | ⚠️ | ❌ | **Add the expected line** (§1). |
| Team GMV: 23% and 18.3% side by side | ✅ | ❌ | ✅ | ❌ | ✅ | **Keep pace against target**; week-on-week moves to the tooltip. |
| Team effectiveness card | ✅ | ❌ | ✅ | ❌ | ⚠️ | **Rebuild as "Why the team is behind"** (§1). |
| Attendance & availability tab | ✅ | ✅ | ✅ | ✅ | ✅ | **Keep as is** (you agreed). |

### 3.2 SE detail page (new)

| Point | L | S | V | U | D | Decision |
|---|---|---|---|---|---|---|
| Period tabs (Today / Yesterday / Week) styled off-system | ✅ | ✅ | ✅ | ✅ | ✅ | **Use the design-system segmented control.** It drives **every** block on the page. |
| Performance Intelligence card: big empty space, small insight | ✅ | ❌ | ✅ | ⚠️ | ❌ (D1) | **One AI line at the top of the page:** a verdict ("Behind: not visiting") + the reason + one action. The figure that matters ("8 follow-ups overdue") is shown large. |
| Health score with a 7-row list | ✅ | ❌ | ✅ | ⚠️ | ✅ | **Ring only.** Click opens a centred pop-up with the 7 parts. |
| GMV vs target pace: stretched, 30 bars | ✅ | ❌ | ✅ | ⚠️ | ✅ | **Same row as the health ring.** 6 bars (the last 6 days / weeks / months, following the period); not stretched. |
| Targets table (today / week / month columns) | ✅ | ❌ | ✅ | ⚠️ | ⚠️ | **One column set for the selected period:** value, target, a progress bar with an expected marker. Uses the global table style. AI verdict: "On track" / "Not on track", with the reason. |
| Gate info in the table footer, cut off | ✅ | ❌ | ⚠️ | ❌ | ✅ | **Gate status as a tag in the SE header**; detail in a pop-up. |
| Brand mix: "Partnr" written twice | ✅ | ❌ | ✅ | ⚠️ | ❌ (D2) | **Top brands only**, no duplicate label. Follows the page period. Team tick removed. |
| Category mix | ✅ | ⚠️ | ✅ | ⚠️ | ❌ (D2) | **Follows the page period.** Shows each category's share and change, so a weak category stands out. |
| Field discipline chart | ⚠️ | ❌ | ✅ | ❌ | ❌ (D6) | **Rebuild as a day strip:** one cell per working day, coloured by the day's outcome (on target / below / absent in grey / off in light grey) with design tokens. Plus 2 large figures: "late starts" and "days under the orders target". |
| Last call & next steps | ⚠️ | ⚠️ | ❌ | ✅ | ❌ (D5) | **Remove** (you asked). |
| Today: tags instead of words; a live-tracking CTA | ✅ | ✅ | ✅ | ✅ | ✅ | **Status words become tags.** Add a "Track live" button. |
| Visits & calls: objective and outcome as text; "View details" on every row | ✅ | ❌ | ✅ | ⚠️ | ❌ (D3) | **Objective and outcome as labels.** The whole row is clickable and opens a **centred pop-up** (no separate page). Date shows "Today" with the time below in grey. "Came with" CTA text removed. |
| Visit detail page (AI summary, AI review, products / offers / objections) | ✅ | ❌ | ✅ | ❌ | ⚠️ | **One pop-up:**<br>• Header: customer, time, duration, outcome tag<br>• **What happened**: a 2-line AI summary<br>• **Flags**: only if any<br>• Products pitched; the linked order<br>Duplicated sections removed. |
| Orders tab and order detail | ✅ | ⚠️ | ✅ | ❌ | ⚠️ | **Order detail becomes a centred pop-up** (items, timeline) in the design system. **New block: SE-placed vs self-ordered**, with the AI flag. |
| Attendance tab: thick "today" stroke; too much text | ✅ | ❌ | ✅ | ❌ | ✅ | **Today shown with a subtle tinted cell.** One line per day.<br>**Cases handled:**<br>• On time: nothing extra<br>• Late: time + "late N times this month" if 3 or more<br>• Not checked in: red tag<br>• Absent 3+ days: escalation tag<br>• Leave / weekly off: grey |
| Customer Book: "Repeat orders due" block, inconsistent CTAs | ⚠️ | ❌ | ⚠️ | ⚠️ | ✅ | **Remove "Repeat orders due".** One CTA style everywhere (Nudge SE). "Ask Ankit…" style buttons go. |

---

## 4. How it will be built

1. **Batch 1, My Team (new):** everything in §3.1. Built as changes on top of the original page that apply only on `#/team?nv=1`, plus a small change to Team GMV that also applies only when that flag is on.
2. **Batch 2, SE detail (new):** §3.2 and the D1–D4 data fixes. Built as a new SE page (`#/se/<id>?nv=1`). Every SE link on My Team (new) opens it; the original SE page is untouched.
3. **After each batch:** check every number on the page against every other number on it (the "D" column), at desktop and phone width; smoke-test; publish.

**Not doing, and why:**
- **A second health score with 13 parameters:** there are 7; one score is enough.
- **Keeping both comparisons on Team GMV:** one basis per number.

---

## 5. What was built, and where I changed the plan (18 Nov, V527–V531)

- **The GMV chart is 6 periods, not 6 days.** The bars are Yesterday, Today, Last week, This week, Last month and This month, each as **% of target**. The data has no reliable day-by-day series: per-day figures exist only in the sample order list, which disagrees with the SE totals (D2). Bars built from it would contradict the KPIs. One scale (% of target) also keeps the bars from stretching.
- **Field discipline is based on attendance only.** Each cell is a working day: on time, late start, no check-in, or off/leave. Orders are not used, for the same reason as above. The two large figures are late starts and days without a check-in.
- **Mixes are hidden when the period has ₹0 sales.** Brand and category shares come from the order list, so for a period where the SE's totals are ₹0, the block says "No sales in this period" instead of showing shares that contradict the targets.
- **Visits & calls (D3):** the sample visit records cover only the last 3 days, so a "Last 7 days" list can be empty while the month totals show visits. This is a data limitation, not a design one; it needs real visit records.
- **Still open:**
  - **D1, the inactivity rule:** "No activity for N days" in the All SEs table still comes from the original rule. The fix is the other session's patch, not applied yet.
  - **Attendance:** the "late 3+ times this month" flag case (today's cell is restyled; the per-case labels aren't).
  - **Today:** the "Needs your attention" items as tags.

---

## 6. My Team (new): second full review (18 Nov), scored the same way

### Global rules (apply on every page)

| Point | Verdict | Decision |
|---|---|---|
| Gap between date switcher and quick filters | S ❌ | **8px**, always smaller than the gap between sections (24–32). |
| Tables in a white box; header and filters on separate lines; different header sizes | S ❌ U ⚠️ | **One table pattern:**<br>• No frame around a table section; the table carries its own hairline frame (the Team composition style).<br>• **Title, search and filters on one line.**<br>• Header labels 11.5px uppercase, one line (scroll sideways if needed). |
| Where the AI line goes on a table section | open | **Under the title/filter row, above the table.** You get the context (what list this is), then the insight, then the data. Same everywhere. |
| Alignment | S ❌ | **Every cell and header left-aligned**, on every table (your call; this replaces the right-aligned-numbers rule). |
| "x / total" figures | U ⚠️ | **Total in grey and one size smaller everywhere.** The main number keeps its size. |
| Progress bars | D ⚠️ | **Red when behind** (under 90% of pace), the same rule as red numbers. |
| Pop-ups with Close + Cancel / × | S ❌ | **No footer Close.** The × (or Cancel) is enough. |

### KPIs

The rule is **one second line per card, same shape: number + word.**

| Card | Second line |
|---|---|
| Total SEs | "45 working" |
| Checked in today | "3 not checked in" |
| Behind expected pace | "10 far behind" |
| Needs attention | "**3 critical**" |

**"Critical"** = not checked in after 10:30, or absent 3+ days in a row. These are the client's escalation cases.

"On field" was rejected: the 3 not-checked-in SEs are working but not on field, so "45 on field" would be wrong.

### Team composition
- **Unique customers: the number only.** Customers assigned to a cohort isn't a target, so "/ 1,225" adds nothing (L ❌).
- **No second line.** Each value carries a small inline pace figure:
  - grey when on pace (90% or more);
  - **red only when behind** (under 90%).

  That gives two visible states instead of a column of red. This is the usual pattern (Stripe, Linear-style analytics): value first, a small inline delta, colour only on the problem.

### Reach out today and pop-ups
- **Remove "9 of 45 SEs".**
- **Each reason's second line says what to do,** not numbers. E.g. "Call to check they're working today".
- **"Act on these 3 first" on All SEs:** remove. It repeats Reach out today.
- **Group pop-up:** a wider table with SE (cohort under the name), Detail on one line, and an "Action" column with a header.
- **Cohort pop-up:**
  - the AI "need help" block becomes **3 cards with photo, name and the reason with its value vs target**;
  - the table shows **GMV and Partnr GMV as value / target** (target grey), not just pace;
  - "Partnr pace" is renamed **"Partnr GMV"**.

### All SEs (rebuilt as our own table on the new page)
- **Columns:** SE (name + cohort under it) · Dark store · GMV · Partnr GMV · Unique customers · Visits · Calls · Needs attention · Action.
  - GMV and Partnr GMV: "₹59,788 / ₹4.20 L", main number red if behind, total grey and smaller.
  - Unique customers: "26 / 53".
  - Visits and Calls are numbers only; the word isn't repeated in each cell.
  - Needs attention: **short tags**, several allowed, no "since <date>" line.
- **Spacing:** roomier cells, even spacing between all columns, sideways scroll if needed.
- **Cohort** goes under the name (so it's always readable); **dark store** becomes its own column.

### Territory summary
- **Same table pattern;** total grey; progress bars red when behind.
- **AI line:** one **secondary** button ("Take action") instead of two text links.
- **Card view:**
  - no white frame behind, at most **3 cards per row**, clearer hierarchy;
  - "1 of 3 SEs need attention" becomes **clickable and opens a pop-up** saying what needs attention and which target it hurts (shown in red);
  - the card itself still opens the dark store.

### Performance insights
- **Too much data, no single answer** (U ❌):
  - **one of the four cards becomes an AI summary** of the whole period (what's wrong, why, what to do);
  - the charts lose their inner borders;
  - **numbers are bigger than titles;**
  - nonsense tags ("Below half the team") go.
- **"Why the team is behind":** keep the idea, redesign it as 4 compact rows with a clear verdict per row and no empty space underneath.
- **Leaderboard:**
  - **rank by 3 metrics only:** new customers, Partnr sales, total sales;
  - **4 separate filters:** cohort, cluster, city, dark store;
  - **shorter AI wording, no subtext;**
  - green only for the realistic top few (above 100%).
  - The data shows too many SEs above 100%; the sample data generator, not the design, is the cause → **cap the highlight to the top 5.**

### Visit tracking
- **Home** placed near the first stop, so the map zooms in.
- **Even padding** in the planned-visits panel.
- **Statuses as tags.**
- **No "View profile" button:** the name links to the profile.

## 7. Beat Plans & Field: review of 18 Nov, before any change

Rule for this round: no change until the KPIs and the open points below are agreed. Nothing is built yet.

### 7.1 What the page is for (the CM's questions, in order)
1. Has every SE started today's beat, and on time? Who hasn't?
2. Is the field work producing the three things the beat exists for: new customers, more transacting customers, bigger orders?
3. Where do I need to step in right now (priority visits overdue, SEs not started)?
4. How do clusters, cities and dark stores compare?
5. What is planned for the coming days, and where can I set a focus (campaign, priority, product)?

### 7.2 Why the current KPIs mislead (agreed with your point)
- "Visit progress 258 / 526" mixes SEs: 258 may come from 10 SEs while 13 haven't started. It also ignores calls. A CM can't act on a pooled count.
- "SEs behind schedule" overlaps with "started", so one KPI should cover both.
- Subtexts mix formats (counts, %, two values). Rule from My Team: one subtext per KPI, same format on every card.

### 7.3 Proposed KPIs (to agree before building). All SE-based, "x / total" with the total grey and smaller, one subtext each
| # | KPI | Value | Subtext | Click opens |
|---|---|---|---|---|
| 1 | SEs on schedule | 26 / 45 | 7 not started yet | List: SE, check-in time with an On time / Late tag, visits done / planned, calls |
| 2 | Priority visits done | 87 / 130 | 43 overdue | The overdue priority visits, by SE |
| 3 | New customers won | 6 / 11 planned | from first-order visits | The new customers, with SE and order value |
| 4 | Orders from beats | 102 | avg ₹2,340 an order | Orders by SE, with value |
"Transacting customers" (unique ordering) can replace KPI 4 if you prefer it. Then avg order value becomes its subtext.

### 7.4 Proposed structure
- Tabs in Title Case: **Today's Beats** (Today's Execution and Beat Plans merged) · **Territory Summary** · **Coverage Opportunities** (parked, see 7.6).
- Today's Beats, top to bottom:
  1. Two small cards: **45 / 45 plans generated today** · **1 changed by AI today**. **View All Beat Plans** (Title Case tertiary CTA) on the right of the row.
  2. **Priority Visits Overdue** (was "Needs Your Intervention"). One AI sentence as body text above the people cards, not a card inside a card. Cards: two lines (name, reason), CTA on the right, no third line, no nested AI card. "View All" becomes Title Case.
  3. **Today's Beat Execution**: one table (the old Beat Plan Directory and Field Activity merged); Map view kept.
     - No outer frame, title + search + filters on one line, no secondary heading line (global table rule).
     - Columns: SE (cohort under the name) · Dark store · Visits done / planned · Calls done / planned · Priority done / due · Orders · Status · Action (sticky right).
     - Removed: Plan source, "3 past planned time" (repeats the status).
     - "Why this plan" becomes AI that opens on a row (see question 3).
     - Urgent rows tinted like Territory Summary, not a red dot on the photo.
     - Status, one scale with no two labels meaning the same: **Not started** (red, after their check-in window) · **Behind** (amber, done below the expected by now) · **On schedule** (green) · **Done** (grey) · **Off today** (leave / week off).
- Territory Summary: same pattern as My Team's. Rows by cluster by default; filters for city and dark store. Columns: plans, visits planned / done, calls planned / done, priority due / done, orders.
  - **Conflict:** the client confirmed on 12 Nov there is no "area" level. The drill stops at dark store.

### 7.5 View All Beat Plans and the plan page
- Calendar: the status ("Planned") on the right of each SE. A clear affordance that a day opens its plan (chevron + hover). Day / week / month switch, the usual calendar filter. Past plans can be opened (read only).
- Fix the column spacing: SE, Visits, Calls, Key target evenly spaced.
- Week plan page: Back at the top left, beside the SE's name and the week; date not repeated in the header.
- Day plan: one vertical timeline with the green progress line, and the distance between stops shown on the line.
  - **Visits:** time · place · goal tag · target order (e.g. reactivation ₹ amount) · last visited.
  - **Calls:** time · purpose tag · place · last called · typical order.
  - Explanations removed ("used to order 2×/month", "part of rolling 14-day AI plan").
- Plans not yet rolled out: a **Set Focus** CTA on every such plan:
  - priority mix (e.g. more reactivation or new orders), a campaign, or a product / offer;
  - **To confirm:** the client said the CM sets a focus day directly (no approval, a day ahead or that morning, never mid-day), while a product / offer is a local incentive the CM designs and SEP / VP approves. So priority and campaign go straight to the plan; an offer goes to approval.

### 7.6 Coverage Opportunities: parked until the client answers
- What it shows today is coverage gaps, which is not what you want.
- An opportunity must belong to a customer that already has an SE. "Somebody cancelled an order nearby" goes to that customer's SE, so no reassignment.
- Open question for the client: is the nudge for an opportunity sent automatically to the SE, or by the CM? If automatic, the CM only needs a count in Territory Summary; if the CM sends it, it gets its own tab.

### 7.7 Decisions (user, 18 Nov)
- KPIs: **Field + goals**:
  1. SEs on schedule (click opens check-in times with On time / Late);
  2. Priority visits done;
  3. New customers won;
  4. Orders from beats (avg order value as the subtext).
- Build **in place** on the existing Beat Plans & Field page (no "(new)" copy).
- "Why this plan" opens on **hover** over the SE's row.
- Set Focus offers **Campaign** (straight to the plan) and **Product / offer** (approval request to SEP / VP). No priority-mix option.
- Still open: Coverage Opportunities (parked, client question in 7.6).

## 8. Campaigns: what the page should have (18 Nov, decided)

### 8.1 What a campaign is for the CM (client + user, 18 Nov)
- **Global** campaigns come from management (Category team, Sales ops). The CM can't change them, only push their SEs.
- **Local** campaigns are drafted by the CM for a few SEs, a dark store or a cohort. They go up for approval (CM → National Distribution Head → VP). Any incentive is CM-designed and SEP / VP-approved.
- Every campaign moves one of the CM's accountable numbers, so each card says which:

  | Campaign KPI | CM number it moves |
  |---|---|
  | Partnr GMV | Partnr GMV |
  | Category GMV | Retail GMV |
  | Reactivated or Repeat | Unique ordering customers |
  | First-time | New customers |

- Measured by scope + dates + baseline: customers in the campaign's list who ordered in its window. No SE-attribution rule is needed, because that rule isn't settled.

### 8.2 The CM's questions, in order of how often they're asked
1. Are my live campaigns on track? Which one is slipping, why, and how many days are left?
2. Which of my SEs are dragging a campaign, and do I call or nudge them?
3. Where is it working and where not (dark stores)?
4. What starts soon, so I can brief the SEs at stand-up?
5. Where are my requests (approved, waiting, changes asked)?
6. What did past campaigns deliver, and should I run one again?
7. What should I request next?

Everything on the page answers one of these. Anything that doesn't is cut.

### 8.3 Verdicts on today's pieces
| Piece | Verdict | Why |
|---|---|---|
| Campaign GMV KPI (old) | Cut | Rests on SE attribution, which isn't settled. "92% SE-influenced" can't be explained in one line. |
| Customers converted (old) | **Keep, as the 4th KPI** | It is the result the user asks for ("what has been the result"), explainable in one line, needs no attribution. |
| Live campaigns on pace | Keep | Question 1. |
| SEs behind on a campaign | Keep, one subtext | Question 2. Today's 41 / 48 is not believable sample data: tune it to about 10–14. |
| Your requests | Keep | Question 5. |
| "As of Tue 10 Nov…" and the period switcher | Cut | A campaign has its own dates, so the page is "campaign to date" everywhere. |
| Campaigns by status (old) / the Live · Scheduled pills | Replace | A segmented switch on the right of "All Campaigns", in the house style. |
| Campaign table | Replace with cards | At most 6–10 run at once, and cards carry an image, the result and the dates far better. |
| SEs on live campaigns, Dark stores on live campaigns (new) | Cut | Almost every SE and store is on a live campaign, so the list says nothing. |
| SE contribution, Dark store contribution (old) | Keep, the old look | The user's choice. Show who is on pace as well as who is behind. No Needs help / Top performers switcher. |
| Customers in live campaigns (old) | Keep, without its table | Targeted → contacted → converted with progress bars, so it isn't plain. |
| Remaining opportunity, Past campaigns section | Cut | Already cut by the user before; past campaigns live in the switch. |
| Request a campaign: new layout and questions | Go back to the old layout | Steps on the left, form on the right. The questions are the client's five inputs (8.6). |

### 8.4 Decided page, top to bottom
1. **Header:** "Campaigns", with **Request a Campaign** (primary) on the right. No date text, no period switcher.
2. **Four KPIs.** Same card as every page: "x / total" with the total grey and smaller, one subtext, ✦ AI on click with the page blurred.

   | # | KPI | Example | Subtext | Click opens |
   |---|---|---|---|---|
   | 1 | Live campaigns on pace | 3 / 5 | 2 behind | All Campaigns › Live |
   | 2 | Customers converted | 600 / 2,510 targeted | 1,224 contacted so far | Customers in live campaigns |
   | 3 | SEs behind on a campaign | 12 / 48 | 7 haven't worked their list | SE contribution, behind first |
   | 4 | Your requests | 3 | 1 needs changes | All Campaigns › Requested |

3. **What To Do Now** (AI section, AI gradient, three cards at most). Each card says what is happening (a number), why, and one action:
   - a live campaign slipping, e.g. "Win-back November 25% behind with 12 days left"; why: "9 SEs in Okhla and Ballabgarh haven't visited their lapsed lists"; action: **Nudge 9 SEs**;
   - one ending soon at risk; action: **Call 3 SEs**;
   - one starting soon; action: **Brief SEs**, a nudge with the SKUs and the offer;
   - when a gap has no campaign covering it, a suggested request, e.g. "Unique ordering at 76% of pace → a reactivation campaign for Ballabgarh + Okhla"; action: **Request**, with the form filled in.
4. **All Campaigns:**
   - Title, with the switch on the right: **Live · Starting Soon · Requested · Past**. No outer frame.
   - Cards, three a row. Each card shows:
     - a visual at the top: the product image for product campaigns, a city illustration or monument for area campaigns, an icon for goal-only ones;
     - a **Global** (by Category team / Sales ops) or **Local** (yours) tag, the name and one objective line;
     - the result: the value / target (target grey), a progress bar with an expected-by-now mark (red when behind), and a status tag (On pace / Behind);
     - who it applies to: "48 SEs · NC1 + NC2";
     - dates: "1–30 Nov · 12 days left".
   - A **✦ Who's behind** button on the card opens, on click with the page blurred, the SEs dragging it with Nudge.
   - The other tabs:
     - Requested cards show where the request is ("Waiting for Rakesh", "Changes requested", with Edit Request).
     - Past cards show the final result vs target and a **Run Again** button, which opens the form filled in.
     - Starting Soon cards show the start date and Brief SEs.
   - A card opens the campaign's own page.
5. **Customers in Live Campaigns** (old layout, no table): per live campaign, targeted → contacted → converted as progress bars.
6. **SE Contribution** (old layout, house table): SE with cohort under the name, campaigns as tags, progress x / y, a gap tag (Execution = hasn't worked the list; Conversion = visits but no orders), Action sticky on the right. Mixed order: behind first, then on pace.
7. **Dark Store Contribution** (old layout): every store, on pace and behind both shown, with a red bar when behind.

### 8.5 The campaign's own page (a card opens it)
- **Header:** Back at the top left beside the name, a Global / Local tag, the dates and days left.
- **Result:** value / target, with a daily line against the expected line, and the AI on click.
- **Who's behind:** SEs, with the gap tag and Call / Nudge.
- **By dark store:** the same pattern as Territory Summary.
- **What the SE pitches:** the SKUs (with images) and the offer.
- **For a local one:** the request trail (who approved, when).

### 8.6 Request a Campaign (old layout, the client's five inputs)
1. **Goal and target:** which number it moves (the four accountable numbers, or a category), and the target.
2. **Who:** cohort, city, dark store or chosen SEs, with the reach it implies (SEs, customers).
3. **Products and offer:** SKUs (with images) and the offer. An offer or incentive follows the approval rule.
4. **Dates:** start and end. A local campaign is set at least a day ahead.
5. **Review and send:** the approval chain is shown (CM → National Distribution Head → VP) with the expected time.

### 8.7 Below "All Campaigns": rethought (18 Nov, the user: "does not feel relevant")
**Why the three sections fail:** each pools every live campaign into one number, though each campaign measures something different (₹ Partnr, ₹ category, reactivated customers, first orders).
- "51% contacted" across campaigns, or "an SE at 47%" across three campaigns, has no meaning a CM can act on.
- All three repeat what the KPIs and the cards' "Who's behind" already say.
- The Dark Store table's "Focus day" belongs to Beat Plans.

**Decision:**
- **Move** the per-SE and per-dark-store breakdowns to each campaign's own page, where the unit is one campaign's target.
- **Replace** the three sections on the main page with two that answer questions only the main page can:
  1. **Campaign Calendar.** This month as a timeline: one bar per live, starting-soon and requested campaign. Each bar spans its dates and is filled to its progress (red when behind), with a "today" line and the days left.
     - It answers "what is running, what starts when, what ends soon", and helps the stand-up briefing.
     - It also shows overlaps: "Ballabgarh SEs are on 3 campaigns this week".
  2. **Impact on Your Numbers.** Four rows, the CM's accountable numbers: new customers, Partnr GMV, unique ordering customers, retail GMV. For each:
     - the month-to-date total;
     - the part that came from campaign customers, counted on the agreed rule (8.8);
     - the lift: the campaign customers' rate against their own rate before the campaign.

     It answers "are campaigns actually moving my numbers, and which are worth running again". That is the question behind "how do I know they came from the campaign".
- **Customers converted (KPI 2) gets a stricter rule (8.8)**, and "ordered on their own" is shown separately.

### 8.8 Counting rule for "converted" (to state under the KPI, pending the client's attribution rule)
A customer in the campaign's audience who ordered inside the campaign's dates (goal met, not cancelled), **after** an SE visited or called them for the campaign, or whose order the SE placed. Customers who ordered without campaign contact are shown as "ordered on their own", not counted. Once orders carry the campaign's offer code, offer redemption becomes the rule.

**8.8 addendum: overlapping campaigns** (agreed 18 Nov, "this works")
- Dates are only the first filter. Each campaign counts only what its own condition covers:
  - product campaigns count their own SKU **order lines**;
  - Win-back counts customers lapsed (60+ days) at the start;
  - First Orders counts never-ordered customers;
  - Reorder counts regulars due for a reorder.
- When an order still matches two campaigns:
  1. the applied offer decides;
  2. otherwise the campaign the SE pitched on the visit or call before the order;
  3. otherwise it is shown as "matched to 2 campaigns", counted in both but once in team totals.
- No proof means "ordered on their own", not credited.
- To confirm with the client: do orders record the offer or campaign code, and does the SE app record which campaign a visit or call was for?

### 8.9 Final structure (user, 18 Nov)
**Main page:**
1. Header + Request a Campaign.
2. Four KPIs, with AI on click.
3. What To Do Now (AI).
4. **All Campaigns:** one card per campaign (about 10 today) with the Live · Starting Soon · Requested · Past switch.
5. **Suggested Campaigns (AI).** Built from how past and running campaigns performed: which type, offer, audience and dark store converted best, plus where a CM number has a gap no campaign covers. Each suggestion names:
   - who it's for (specific SEs, a dark store, a cohort);
   - the goal and a target;
   - why: the evidence, e.g. "Win-back converted 3× the usual rate in Rohini; Ballabgarh has 113 lapsed customers and no win-back running";
   - **Request**, which opens the form filled in.

   Cut from the main page: Customers in Live Campaigns, SE Contribution, Dark Store Contribution (8.7). The Campaign Calendar is not adopted.

**Campaign page (a card opens it):** per campaign, where the numbers mean something:
- **How it's doing:** value / target, the daily line against the expected line, days left.
- **What's working / what isn't (AI):** e.g. which offer, dark store, cohort or SE converts best and where it stalls, each with one action.
- **SEs on this campaign**, with filters for cluster, city, dark store and SE (no area level, client 12 Nov). Per SE: list reached, converted, gap tag (Execution / Conversion), Call / Nudge, mixed order.
- **Customers converted during the campaign**, by the 8.8 rule. Shows the proof for each (offer applied / SE pitched / matched to 2), with "ordered on their own" separate.
- **Impact on your numbers:** this campaign's contribution to the CM number it moves, and the lift against the same customers' rate before the campaign.
- Back at the top left beside the name; the request trail for local ones.

### 8.10 Final Campaigns design spec (18 Nov, final revision; My Team is the reference)
**Module:** Campaigns, `#/campaigns` (`js/mod-campaigns.js`). "Campaigns (old)" is untouched. The final pass is applied by the main session.

**System (same as My Team / Beat Plans):**
- Sections 24px apart, cards with 20px padding and a 16px gap.
- Title + filters / switches on one line, controls on the right.
- Segmented switch: white track, grey selected.
- No frame around table-only sections; tables keep the hairline frame and a white fill, left-aligned, one-line headers.
- "x / total" with the total grey and smaller; numbers black.
- Red only for status tags and a behind bar.
- AI surfaces use the AI gradient with **white cards inside**, short text (a bold headline plus one line of why).
- AI on KPI and graph cards opens on click, with the page blurred.

**Main page:**
1. Header: "Campaigns", with Request a Campaign on the right. Dark store / city / cluster filters on the right of the filter row.
2. KPIs, with labels that say what they count:

   | Label | Example | Subtext |
   |---|---|---|
   | Live campaigns on pace | 3 / 5 | 2 behind |
   | Campaign customers who ordered | 540 / 2,307 | in the target lists · 62 ordered on their own |
   | SEs behind on a campaign | 7 / 48 | 4 haven't worked their list |
   | Your campaign requests | 3 | 1 needs changes |

3. **What To Do Now:** AI card with up to 3 white cards. Each has a headline of 8 words or fewer, one line of why, and one action on the right.
4. **All Campaigns:** switch on the right (Live · Starting Soon · Requested · Past). Cards three a row: white, minimal, roomy. Each card has:
   - a visual band (product image, or a city illustration);
   - tags: Global / Local and the goal;
   - the name, and the objective on one line;
   - the metric label in words ("Partnr GMV", "Lapsed customers won back"), value / target, a bar with the expected mark, and a status tag;
   - the people and dates on one line;
   - ✦ Who's behind, only when it is behind.
5. **Suggested Campaigns:** AI card with up to 3 white cards. Each says who it's for, the goal + target, one line of evidence, and Request.

**Campaign page (mirrors My Team):**
- **Header:** Back + name + tags + dates and days left.
- **4 KPIs:**
  - result / target;
  - target customers reached / targeted;
  - customers who ordered (credited);
  - SEs behind.
- **Row:** What's Working (AI card with white cards) beside Progress vs Expected (graph); equal heights.
- **Row:** Impact on Your Numbers beside By Dark Store; equal heights.
- **SEs on This Campaign:** house table, filters on the right (cluster · city · dark store · search), mixed order, gap tags, sticky actions.
- **Customers Who Ordered:** house table with a proof tag (Offer applied / SE pitched / Matched to 2), plus "ordered on their own" as a separate count.
- **Request Trail:** local campaigns only.

## 9. Beat Plans › Territory Summary: comparing territories (19 Nov, proposal, not built)

**The ask:** keep today's list, and add a way to compare cities and dark stores: which is doing best against targets and visits, and which has been the most consistent.

### 9.1 What the CM actually needs to decide
- **Where to spend tomorrow's focus day and today's nudges.** He can't move SEs, approve leave or edit plans. His levers are a nudge, a call, a focus day for chosen stores or cohorts, and a local campaign or incentive.
- **Is a territory's problem effort or conversion?** Low visits mean nudge the SEs or set a focus day. Visits done but few orders mean coaching, an offer or a campaign. Without this split, a ranking alone doesn't tell him what to do.
- **Is it a bad day or a pattern?** One bad day isn't worth acting on. A store behind on 10 of 16 days is.
- **Who's doing well**, so he can copy what works (the best store's SE gets asked "what works").

What doesn't help: ranking by raw GMV (Delhi always wins because it is biggest), or a chart per KPI (16 charts for one decision).

### 9.2 Fairness rule
Every comparison is **% of the territory's own target pace** (result ÷ what it should have by today), never raw totals. A dark store's target is the sum of its SEs' targets. That makes a 3-SE store and a 13-SE city comparable.

### 9.3 Proposed structure (Territory Summary tab)
A switch at the top: **Today** (the current table, unchanged) · **Compare** (period: This month by default, Last 7 days, Last month). City / Dark store switch stays and applies to both.

**Compare view, top to bottom:**
1. **AI insight** (one line, AI strip): the one territory that needs action and why, e.g. "Faridabad is behind on all four targets and finished its beat on only 6 of 16 days: an effort problem." Actions: Set focus day · Nudge its SEs.
2. **Scorecard table** (one row per city or dark store, worst first):
   | Column | What it shows |
   |---|---|
   | City / Dark store | name, SEs count |
   | New customers · Partnr GMV · Unique ordering customers · Retail GMV | each as % of expected by today, with a small status tag only when under 90% |
   | Overall pace | average of the four, the sort key |
   | Beat completion | average % of planned visits done per working day |
   | Consistency | days the beat was ≥ 90% done ÷ working days, e.g. "12 / 16 days" |
   | Orders per visit | conversion, compared with the cluster average |
   | Vs last month | overall pace change, ▲/▼ |
   Row click → the territory's SEs (My Team filtered).
3. **Chart 1: "Target pace by territory"** — horizontal bars, one per territory, sorted, one KPI at a time (picker: Overall · New customers · Partnr GMV · Unique customers · Retail GMV). A vertical line at 100% = "on pace". Blue bars, with a red label only for the value when under 90%. *Why this form:* the job is comparing one magnitude across 7–18 categories → horizontal bars read fastest and fit long store names; one KPI at a time avoids a 4-colour grouped bar.
4. **Chart 2: "Consistency"** — heatmap, rows = territories, columns = working days this month, cell = % of the beat done that day (one blue ramp, light → dark; leave / holidays grey). Row total on the right = the consistency count. *Why this form:* it answers "pattern or bad day" at a glance; a line chart of 7–18 territories over 16 days would be spaghetti.
5. **Chart 3: "Effort vs conversion"** — scatter: x = beat completion %, y = orders per visit, one dot per territory (size = SEs), dashed lines at the cluster averages make four quadrants labelled in words: "Working hard, converting" · "Working hard, not converting → coaching / offer" · "Not working the beat → nudge / focus day" · "Both low → call the SEs". *Why this form:* it is the only view that turns a ranking into an action.

Each chart's AI explains it on click (same rule as My Team › Performance insights). No dual axes, no pie charts, single blue for bars (the user's 19 Nov rule), status colour only in tags.

### 9.4 Data honesty
- Past days' beat completion in the prototype is sample data (seeded); the real feed is the beat-plan history.
- Targets for cities and dark stores are rolled up from SE targets (client: targets flow cluster → dark store → SE).
- Orders per visit counts orders placed on or within the visit; it is not the attribution rule for campaigns.

### 9.5 Open questions for the user
- Should Compare default to **This month** (business targets) or **Last 7 days** (recent field effort)?
- Is the scatter (chart 3) worth its space, or is the scorecard's "Orders per visit" column enough?

### 9.6 User feedback, 19 Nov
- Chart 1 (target pace bars) **rejected**: the scorecard already shows each KPI per territory. Needs to be a real comparison instead. Proposed replacement: **head-to-head trend** — pick two territories (default: best vs worst on overall pace), cumulative % of the month's target by day for both, with the "expected pace" line; four KPI deltas beside it. It shows *when* one pulled ahead, which the table can't.
- Chart 2 (consistency heatmap) **approved**.
- Chart 3 (effort vs conversion scatter): user asked for more explanation before deciding.

### 9.7 Rethink after user feedback (19 Nov): "nobody goes in minus"; the stage matrix "doesn't make sense"
**How good dashboards compare many items against a goal** (Few's bullet graph, Salesforce / Tableau / Power BI sales templates):
- Progress against a goal = **bullet bar**: bar from zero = achieved, a tick = where it should be by now, a light track = the full goal. Same side for everyone; "behind" is a short bar that stops before its tick, not a negative bar.
- Why something is behind = **one stacked bar per item** splitting the work by what happened to it (done / still on time / not started / overdue). Part-to-whole that anyone reads; the largest bad segment is the reason.
- Pattern over time = a small strip or heatmap per row, never a multi-line chart.
- Every chart is sorted worst-first or best-first, labelled with real counts ("30 / 83"), and one status tag only where action is needed.
- Avoid: diverging bars for progress (implies negative work), matrices whose cells mean different things per column, charts that repeat the table.

**Territory Summary, proposed order:** 1) "How far along is each city today" — bullet bars; 2) "Where today's visits are stuck" — stacked bar per territory (Done · Later today, on time · SE not started · Overdue) + the reason in words; 3) the existing table; 4) 7-day consistency heatmap. Grey (not started) maps to a call before 10:30; red (overdue) maps to a nudge / focus day.

### 9.8 Wireframe v2 (19 Nov, after "aren't consistency and how far along the same thing?")
Same measure (beat completion), two time spans, so merged into one section. Page order:
A · Highlights (this month): Best on targets · Best on visits · Most consistent · Needs help (+ Focus day / Nudge).
B · Beat completion: one row per territory = today's bullet bar (done vs due now) + last 7 days strip + "days on beat" with "slide" / "bad day" label; worst first.
C · Where today's visits are stuck: stacked bar (done · later, on time · SE not started · overdue) + reason; row click → those SEs.
D · Scorecard: Today (the existing table) / This month (4 targets as % of expected, beat done, orders per visit, rank vs last week).
Optional: effort vs conversion quadrant, only if B + C don't make the reason clear.

### 9.9 Reframe (19 Nov): "Is the beat plan working?" — outcome first
User: graphs show who does best / worst (territories, mainly SEs) and whether daily beat plans raise sales and orders; the *why* goes in AI insights, not charts. Superseded 9.3–9.8.
"Working" = beat visits turn into orders and sales, rising over time, and following the plan pays off.
Page: KPI strip (orders from beats, sales from beats, visit→order %, plan followed; vs last week) · AI insight (why) · 1 "Does following the plan pay off?" (avg sales per SE by plan-followed band <70 / 70–90 / ≥90) · 2 "Improving week on week?" (orders from beat visits, last 6 weeks, columns) · 3 Territories ranked by sales from beats vs target (bullet, same side) with a "follows plan %" tag; City / Dark store; metric Sales · Orders · New customers · 4 SEs: top 5 (with "Follows plan" badge) and "Needs a push" (bottom, with plan %; Call / Nudge).
Caveat: "from beats" = orders placed on a planned visit or within the attribution window, which the client hasn't agreed; label it as such.

## 10. Visits & Calls: user review of 19 Nov, decisions
Base: live mod-visits.js (17–19 Nov build). Pasted review covers main page, Needs action, Visits / Calls tabs, visit and call detail pages.
- **AI strip:** below the KPI row (same order as My Team, Beat Plans, Campaigns: numbers → what it means → what to do). One line, what needs attention and why, few numbers. Detail goes in the KPI AI and the Goals pop-up.
- **KPIs, made consistent (x / total + coloured subtext, design-system §1.5b):** Visits that got an order · Calls that got an order · Beat adherence (planned visits done) · Follow-ups planned (count; "12 due today" subtext; click → centre pop-up table by mechanic). KPI AI names the lowest SEs, why (from recordings) and the action.
- **"Orders not placed" → "Goals not met":** every planned visit/call has a goal (first order, reactivation, reorder, KYC, relationship / complaint). A goal not met is the flag, not "no order"; the AI says what happened from the recording. Click → centre pop-up: SE, mechanic, goal, what happened, Call / Nudge.
- **Needs action tiles:** 4 only — Goals not met · Mechanic complaints · Follow-ups & promises · Suspicious visits. Pitch gaps fold into Goals not met; Visit & call quality removed. No sub-text in tiles (inconsistent, little value).
- **Needs action table:** columns Activity (Visit / Call) · SE · Mechanic · Issue (tag) · What happened · When (date, time under it) · actions; filters next to search: Issue, Activity; first page mixes issue types; no red numbers; whole row opens the detail; no Inspect.
- **Visits tab:** row 1 Visit checklist (with the coaching tip as an AI section inside) + Products pitched; row 2 Promises & follow-ups + Conversion (renamed for meaning); row 3 visit list, filters right: search, Outcome, Flag (drop-down). Products pitched: bar on top with % inside, legend under, no extra lines, no "By category" header, list scrolls (no View all). Conversion: no header line, no team line, scrolls. Calls tab: same.
- **Detail pages (visit and call):** profile-style header (SE label, mechanic, shop), meta line (duration · place · when), tag in the header; AI summary = discussed · outcome · objections + one "What went wrong" row; next steps kept; photo: "Verified" badge on the image, green circled tick, no "taken N min after check-in"; products: one row per product with image, name, Partnr tag and stages Recommended → Pitched → Ordered / Not ordered, an insight line instead of "3 of 3 pitched"; no transcript preview — recording player + Download transcript; "Promise made" → "Follow-up created: date · objective" when there is one; equal card heights per row.
- **Open (user asked for options):** how to show "said they would order later".

---

## 9. Orders & Service: review of V634 (23 Nov), scored L / S / V / U / D

**What the CM needs from Orders:** are visits and calls turning into orders, where orders come from, and which orders are in trouble. GMV and pace live in Sales Analytics.

| Point | L | S | V | U | D | Decision |
|---|---|---|---|---|---|---|
| Retail GMV as an Orders KPI | ⚠️ | ❌ | ❌ | ✅ | ✅ | **Remove.** GMV is Sales Analytics; Orders counts orders. |
| "Needs your action" KPI | ⚠️ | ❌ | ❌ | ✅ | ✅ | **Remove.** Needs Your Attention right below says the same. |
| Counts and one % KPI in one row | ✅ | ⚠️ | ✅ | ⚠️ | ✅ | Mixing units is fine when each card names its unit, but here every KPI can be a **count**; the share goes on the second line. **All six are counts.** |
| KPIs inside the Overview tab | ✅ | ❌ | ✅ | ✅ | ✅ | **KPIs and Needs Your Attention sit above the tabs**; they follow the filters for every tab. |
| Overview / Order Log / Analysis (content repeated between Overview and Analysis) | ✅ | ❌ | ✅ | ⚠️ | ✅ | **Two tabs: Order Log and Analysis.** Each section appears once. |
| "6 need your action · 4 with other teams", "Your Actions · 1 Open", "Urgent" tags, two CTAs per case | ⚠️ | ❌ | ⚠️ | ⚠️ | ✅ | **Remove the counts, the link and the tag** (order already says priority; a small dot is enough). **One CTA per case**; the row opens the details. |
| Where Orders Come From: three bars | ✅ | ❌ | ✅ | ❌ | ✅ | **One question, one answer: "How Orders Came In".** Every order sits in one path: SE placed during a visit · SE placed later · SE placed, no visit or call · self-placed after an SE visit or call · self-placed, no SE contact. Answers "influenced but self-placed / placed later". |
| Dark Stores / SEs snapshots (headers say nothing) | ⚠️ | ❌ | ✅ | ❌ | ⚠️ | **Rebuilt as questions:** "Which Dark Stores Turn Visits into Orders", "Which SEs Turn Visits into Orders". Ranked worst first, one action each. |
| Order Log quick-filter pills | ✅ | ❌ | ✅ | ✅ | ✅ | **One "View" dropdown** next to the other filters. |
| Analysis KPI strips (Orders, GMV, Avg order…) | ❌ | ❌ | ❌ | ✅ | ✅ | **Remove.** The global KPIs are above. |
| "What Happened to Those Orders" stacked bars | ⚠️ | ❌ | ⚠️ | ❌ | ✅ | **Remove.** Status problems are counted in Delivery and Returns. |
| Order Trend (two lines, 28 days) | ⚠️ | ⚠️ | ❌ | ⚠️ | ✅ | **Remove.** Trends belong to Sales Analytics. |
| "AOV" | ✅ | ✅ | ✅ | ❌ | ✅ | **"Average order".** No acronyms. |
| Number strip + chart of the same thing | ⚠️ | ❌ | ✅ | ⚠️ | ✅ | **One form per fact:** a table with an inline bar, never both. |
| SE visit or call before the order (no highlight, no action) | ✅ | ❌ | ✅ | ❌ | ✅ | **Conversion first:** "Orders per 10 visits" in large, planned vs unplanned, incoming vs outgoing calls, then the one action. |
| SE Effectiveness scatter | ⚠️ | ❌ | ✅ | ❌ | ⚠️ | **Remove.** A ranked SE table (orders per 10 visits vs the team) says it plainly. |
| No AI insights | ✅ | – | ✅ | – | ✅ | **One AI line per Analysis section** (what it means + one action), and one at the top. |
| Opportunities and Risks section | ⚠️ | ❌ | ❌ | ✅ | ✅ | **Remove.** Needs Your Attention and the section AI lines cover it. |

## 10. Orders & Service › Analysis: in-depth review (23 Nov, before any change)

### 10.1 What the CM needs from order analysis (client sources)
- Accountable for 4 business KPIs: retail GMV (orders ≤ ₹50k), Partnr GMV, unique ordering customers, new customers. Visits, calls and orders per day are hygiene.
- Incentive targets count **qualifying orders (₹1,500+)** and **first-time orders (₹1,500+)**, and new or reactivated customers at ₹1,200+ (reference prototype, Weekly payout).
- Client escalations: repeated cancellations; fraud-like bursts (10–20 orders in 5 minutes); far behind pace by the 15th.
- Levers: nudge, call the SE or the mechanic, focus day, local incentive (with approval), escalate to Store Ops.
- Attribution (an order within 24 h of a visit) is **not agreed** with the client; it must not read as a settled fact.
- The reference prototype shows three placement channels: SE's phone (assisted), the mechanic's app with the SE (assisted), and mechanic self-order.

### 10.2 What makes sense today
| Piece | Why it stays |
|---|---|
| SE Ranking (orders per 10 visits, worst first, Nudge) | Names the SE and gives the lever |
| Dark Store Conversion | Where to set a focus day |
| Cancellation Reasons, split by who fixes it | Separates SE problems from Store Ops problems; win-back calls |
| Delivery Problems by Dark Store | Escalation target for Store Ops |

### 10.3 What does not make sense
| Piece | Problem |
|---|---|
| How Orders Came In (donut and bars) | Repeats the KPIs above it, drives no action, and leans on the unagreed 24 h attribution |
| SE Contact by Dark Store | The same question as Dark Store Conversion, asked a second way |
| Average Order Value by SE Contact | No decision follows from it |
| Orders That Went Wrong, by Day | A trend with no owner and no action |
| 4 donuts (planned, unplanned, outgoing, incoming) | Four charts for one sentence |
| Fixed "last 14 days" in Order Health while the page period is Today | Numbers disagree with the KPIs above |
| Conversion here and on My Team ("Visits aren't converting") and on Visits & Calls | Three places answer the same question with different numbers |

### 10.4 What is missing
1. **Order value against what the CM is paid on:** Partnr share of order value and retail GMV by SE and dark store. Nothing on the tab shows Partnr.
2. **Qualifying orders (₹1,500+):** small orders don't count toward the SE's incentive. SEs with many sub-₹1,500 orders need a "build the basket" nudge.
3. **First orders from new customers** (₹1,500+), a target KPI. Not shown.
4. **Unique ordering customers:** how many of each SE's customers ordered in the period. Not shown.
5. **Repeated cancellations by SE** (a client escalation). Today it is grouped by mechanic only.
6. **Suspicious order bursts** (10–20 orders in 5 minutes, a client escalation). Not detected anywhere.
7. **Placement channel** as the client defines it (SE's phone · mechanic's app with the SE · self-order). We only have assisted versus self.

### 10.5 Proposed tab (4 sections; each a question, one AI line with one action, one visual; follows the page period)
1. **Are orders worth enough?** Per SE: Partnr share of order value and qualifying orders (₹1,500+) share, lowest first. Action: nudge to pitch Partnr or build the basket.
2. **Are visits and calls turning into orders?** SE ranking (orders per 10 visits) with dark store as a filter. Action: nudge or focus day. Planned versus unplanned becomes one line.
3. **Are new and existing customers ordering?** Per SE: unique ordering customers out of assigned, and first orders from new customers. Action: nudge or a reactivation focus day.
4. **What needs a check?** Lost and risky orders: cancellation reasons by who fixes them, SEs with repeated cancellations, suspicious bursts, delivery failures by store. Actions: win-back calls, call the SE, escalate to Store Ops.
- Removed: the donut, daily bars, SE contact by store, average order value, the 4 donuts and the daily problem trend.
- Conversion is defined once here and reused by My Team and Visits & Calls, so the numbers match.

## 11. Orders module: what the CM needs, checked against the other modules (23 Nov)

### 11.1 How the other modules are built (the pattern Orders should follow)
- Header KPIs: 4 cards, each "value / target or vs before", with pace or change coloured (My Team, Products & Brands, Sales Analytics, Visits & Calls, Campaigns, Incentives).
- An action block next ("Reach out today", "What To Do Now", "Needs your attention"), then tabs.
- Analysis tabs read top-down as: what's happening (AI line) → trend over time (line) → mix (part-to-whole) → by location → by SE. Products & Brands › Overview is the clearest example: What's Happening · Daily Sales · Category Mix · Brand Mix · Sales by Location · Partnr Share · Partnr by Dark Store · Sales by SE.

### 11.2 What other modules already answer (Orders links to them and does not repeat them)
| Question | Where it lives |
|---|---|
| GMV against target, pace, what drove the change | Sales Analytics |
| Category, brand and SKU mix | Products & Brands |
| Visits and calls that got an order against goal, who turns visits into orders | Visits & Calls |
| Beat execution today, beat plan results | Beat Plans & Field |
| Customer recovery, first-order conversion, coverage | Customers & Opportunities |
| SE pace, attendance, who to reach out to | My Team |

### 11.3 What only Orders can answer (the CM's questions about orders)
1. **Are orders rising or slowing?** Day-wise orders, GMV and average order, against the previous period, with a 7-day average so the direction is clear.
2. **How are orders placed?** SE-assisted vs self-placed and the trend; what came before the order (during a visit, after a visit, after a call, no SE contact).
3. **Are orders worth enough?** Average order value, the share of orders of ₹1,500 or more (they count for incentives), and the Partnr share of order value.
4. **Who is ordering?** Unique ordering customers, first orders from new customers, repeat orders, orders per customer.
5. **Is field work turning into orders?** One compact view (visit to order, call to order, planned vs unplanned), linking to Visits & Calls and Beat Plans for detail.
6. **Do orders reach the customer?** Delivered, delayed, not delivered, time to deliver, by dark store (Store Ops owns it).
7. **What is lost and won back?** Cancellations and returns by reason and owner, and the win-back funnel.
8. **Where and who?** The same order measures by dark store and by SE.

### 11.4 Proposed Analysis tab (top-down, like Products & Brands › Overview)
| # | Section | Visual |
|---|---|---|
| 1 | Order Trend | Line: orders / GMV / avg order switch, this period vs previous period, 7-day average; AI line says rising or slowing and since when |
| 2 | How Orders Are Placed | 100% bar + 14-day trend for assisted vs self-placed, beside SE contact before the order |
| 3 | Order Value | Avg order trend (small line) + share of orders ₹1,500+ + Partnr share of order value |
| 4 | Ordering Customers | Part-to-whole bar: repeat · new (first order) · reactivated · didn't order, + orders per customer |
| 5 | Field Conversion | Compact: three funnels (planned visits, unplanned visits, calls) with links to Visits & Calls |
| 6 | Delivery and Service | Delivered / delayed / not delivered per day + delay by dark store |
| 7 | Cancellations and Win-back | Reasons by owner + recovery funnel |
| 8 | By Dark Store and SE | One table with a switch, the same order columns for both |
