# Targets & Allocation and Incentives & Payouts: in-depth review (30 Nov 2026)

## How I checked

- **Where:** the local prototype at 1440px, every tab, both periods (Week and Month), the Allocation "Show" views and the change request pop-up.
- **Rules used:**
  - Client facts of 12 Nov:
    - the four target KPIs;
    - weekly and monthly gates per cohort;
    - CM designs local incentives and SEP or VP approves;
    - beat plans are autonomous;
    - the CM doesn't map customers.
  - design-system.md §6.67 to §6.69.
  - The 25 Nov analysis. Items still open from it are marked **(still open)**.

Priority: **P0** = wrong numbers or a broken element · **P1** = a CM decision missing, the wrong action, or a rule broken · **P2** = polish.

---

## A. Targets & Allocation

### What the CM needs from this page

1. Am I on pace on my four target KPIs (plus Reactivated)?
2. Which cities, stores and SEs are behind, and why?
3. Is the split of my target fair? If not, request a change.

The page today answers question 1 three times, but questions 2 and 3 only weakly.

### A1. Numbers and logic

| # | Finding | P |
|---|---|---|
| 1 | **Two different team totals on the same page.** The Week KPI row shows Total GMV ₹41.5 L, but the SE targets table total shows ₹47.8 L ("incl. 15% buffer"). Incentives › Schemes uses ₹47.8 L and ₹8.61 L (Partnr) for the same week. A CM sees three numbers for one target. | P0 |
| 2 | **The buffer is applied unevenly.** In the SE table the 15% buffer is added to GMV, Partnr and Orders, but Buyers (1,431) equals the KPI with no buffer. | P0 |
| 3 | **Week projection is very jumpy.** On day 2 of the week, "Expected finish" reads 123% to 143%; the month reads 88% to 103%. A 2-day extrapolation isn't a usable signal. Show "expected by now", not a finish %, until about mid-week. | P1 |
| 4 | **Allocation basis contradicts the client rule.** The client rule is "store = last month + 10 to 15%", split to SEs by opportunity. The page says "110% of best recent month (28 SEs); 15 use floor (last month)". "Floor" is jargon, and 28 + 15 leaves 5 SEs unexplained. | P1 |
| 5 | **Orders is shown as a target KPI.** It isn't one of the client's targets (hygiene only). It takes a KPI slot and a row in every table. **(still open)** | P1 |
| 6 | **"Buyers" / "New cust."** in the Allocated targets table, but "Unique customers" / "New customers" on the KPIs. **(still open, partly)** | P2 |

### A2. Wrong actions for a CM

| # | Finding | P |
|---|---|---|
| 7 | **"Fix beat plans for 17 SEs … Review beat plans" (+₹17.8 L).** Beat plans are autonomous; the CM can't fix them. The CM's lever is a nudge, a call or a focus day. The ₹17.8 L estimate (about ₹1.92 K a visit) is also bigger than the remaining gap on a KPI already projected at 103%. | P1 |
| 8 | **"Customer book too small · Assign customers".** Mapping customers isn't the CM's job. It should be "Request change" (lower that SE's target), the same as the store cards. **(still open)** | P1 |
| 9 | **"Ways to close the gap" is all about GMV.** GMV is the KPI that's ahead (103%). The KPIs that are behind (Reactivated 88%, Unique 90%, Partnr 98%) get one card. AI should lead with the furthest-behind KPI. | P1 |

### A3. Structure and repetition

| # | Finding | P |
|---|---|---|
| 10 | **"By target type" repeats the six KPI cards** word for word (value, target, %, projection). **(still open)** | P1 |
| 11 | **Week / Month exists twice.** It's in the page header and again inside "Sales target" (Weekly / Monthly). | P1 |
| 12 | **The Progress breakdown shows one KPI at a time** (a Target dropdown, GMV by default). Sales Analytics › Sales by territory now shows all six KPIs with status for the same rows. One of them should go, or Targets should show the same six-KPI table. | P1 |
| 13 | **The Allocation tab's "Allocated targets" shows progress ("36% done"), not allocation.** It's missing what a split review needs: last month, growth %, share of target vs share of potential. Progress belongs on the Progress tab. | P1 |
| 14 | **The SE targets view is sorted by target size, not by risk.** Prateek Jain (2% done) sits among SEs at 26 to 36% with no status. The rule is exception first. | P1 |
| 15 | **"110% of best recent month" is repeated on almost every SE row.** It's noise; show it only when the basis differs (new SE ramp, leave adjusted). | P2 |
| 16 | **Daily progression shows GMV only**, with no KPI choice. Sales Analytics › Month outlook already has this chart. | P2 |
| 17 | **Sales target chart (weekly bars):** there are three blues for target / past / this week, and no colour for over or under target (W45 beat its target, nothing shows it). | P2 |

### A4. UI vs the design system

| # | Finding | P |
|---|---|---|
| 18 | **Status pills show two dots** (●● On pace). The badge has both a `::before` dot and a `.d` dot. This happens on every `.badge` in these tables and in change requests. | P1 |
| 19 | **A subtitle line under the header** ("NC1 (North) cluster · November targets · 48 SEs across 18 dark stores"). Rule §6.67: no subtitles except Overview. | P2 |
| 20 | **"i" icon beside "Allocated targets".** Rule §6.69: no "i" icons. | P2 |
| 21 | **Allocation gaps:** four tiles in month mode, three in week mode. Week mode leaves an empty slot. The rule is 2 to 3 tiles. | P2 |
| 22 | **Change request pop-up:** two-line subtitle; the raw amount "128261" with "Press Enter or Tab to update the preview"; a Cancel button (you removed Cancel in the other pop-ups). | P2 |
| 23 | **"Ways to close the gap":** four different CTA styles and an "estimate" tag on every row. **(still open)** | P2 |

---

## B. Incentives & Payouts

### What the CM needs from this page

1. Who will miss a weekly or monthly gate, and how much money is at stake?
2. Which SEs are one push away from a gate or a slab (nudge or call)?
3. How are my local drives doing against their budget, and what should I propose?
4. What must I settle before payout (disputes, requests)?

### B1. Numbers and logic

| # | Finding | P |
|---|---|---|
| 24 | **At-risk counts and amounts disagree across the page.** **(still open)** | P0 |
|    | – Overview AI: "24 SEs have earnings at risk"; KPI "Earnings at risk ₹1.17 L". | |
|    | – Overview tiles: 17 may lose eligibility (₹53 K) + 12 near a weekly gate (₹39 K). | |
|    | – Gate chart: At risk 17, Behind pace 18. | |
|    | – SE earnings: "14 have ₹48.5 K … exposed by the monthly gate". | |
|    | – Payouts: "₹53 K may be held". | |
| 25 | **Per-SE "at risk" differs between tabs.** For example, Ankit Rawat is ₹6.77 K at risk on SE earnings but ₹5.58 K on Payouts. Mukesh Singh is ₹9.25 K vs ₹4.1 K. "At risk" is also larger than "earned" for some SEs, which reads as a bug. | P0 |
| 26 | **Today shows more SEs earning than MTD** (44 / 48 today vs 31 / 48 month to date). That's impossible. | P0 |
| 27 | **The New customer bonus can't be reached:** ₹3,500 at 49 first-time customers per SE per month, and the whole team has 44, so "0 of 48 SEs at 49". The monthly new-customer target is about 11 per SE. It also counts 44 first-time customers while Targets shows 188 new customers. **(still open)** | P0 |
| 28 | **Monthly gate "19 cust. to go"** for most SEs, while their monthly new-customer target is about 11. Gate thresholds don't match Targets. | P0 |
| 29 | **Drive dates are off by 2 days.** Today is 10 Nov, but drives count from 8 Nov ("Delhi … to 15 Nov · 7 days left" should be 5). **(still open)** | P1 |
| 30 | **Weekly scheme progress uses buffered SE totals** (₹12.3 L of ₹47.8 L), while Targets' week KPI says ₹41.5 L. Same root cause as A1. | P1 |
| 31 | **Drive payouts don't add up.** "Noida First-Order: 21 first orders at ₹150 each, ₹0 MTD payout". October drives show "MTD payout" on a November page. **(still open)** | P1 |
| 32 | **"Order incentive · 25% · 326 of 1,286 qualifying orders"** has no meaning for a CM. Show earners and ₹ earned instead. | P2 |

### B2. Scope and CM role

| # | Finding | P |
|---|---|---|
| 33 | **"Create new scheme" (black primary on Schemes).** A CM can't create schemes; they propose a performance drive for approval. Use one action name everywhere. Today there are four: "Propose performance drive", "Propose a drive", "Explore performance drive", "Create new scheme". | P1 |
| 34 | **"Product campaign" schemes** (Synthetic Oil Push, Chain Kit, Brake Pad Booster) duplicate the Campaigns module. A draft ("Brake Pad Booster · Draft · Track proposal") is shown, though you cut drafts in Campaigns. | P1 |
| 35 | **Gates aren't explained where the CM looks for them.** The client model is: each cohort has its own KPI and weekly + monthly gate, and missing the monthly gate forfeits the month. Schemes says "all cohorts" everywhere; the gate rule only appears in a footnote on SE earnings. A small "Gates this month" card (cohort · KPI · weekly gate · monthly gate) would answer it. | P1 |
| 36 | **Period control (Today … MTD) doesn't fit.** Gates are weekly and monthly, and Schemes and Payouts ignore the period. Like Targets, this page should use Week / Month. | P1 |
| 37 | **"Pan-India", "NC1 · Delhi & West UP", "area at 66%".** The CM sees one cluster; "area" isn't a level (12 Nov). | P2 |

### B3. Structure and exception-first

| # | Finding | P |
|---|---|---|
| 38 | **SE earnings is sorted by most earned.** The AI says "Review priority SEs", but the list opens on top earners. Default to gate risk, then ₹ at stake. | P1 |
| 39 | **Payouts › "Needs your attention" (discrepancies due today) is at the bottom** of the tab, below a 48-row table. It should come first. | P1 |
| 40 | **Too much AI on Overview:** four AI blocks (the Earnings at risk card, a gate AI line that's cut off at "Green is…", a "Drives are only 6%" box inside Earnings composition, and the drives strip). The rule is one AI block per section, in one of the three shapes. | P1 |
| 41 | **SE earnings has two filter rows.** One has All SEs · scheme category · "November (month)" (a second period control); the other has band · cohort · gate. | P2 |
| 42 | **Earnings composition** has a large empty area, and the legend has no values or shares. | P2 |

### B4. UI vs the design system

| # | Finding | P |
|---|---|---|
| 43 | **Text-link CTAs with "›"** ("View drive ›", "View details ›", "Review SEs ›"). Rule: 32px secondary buttons; "View All" is the only link. | P2 |
| 44 | **"Payouts to act on" has four tiles** (rule 2 to 3), and two titles are cut off with "…". | P2 |
| 45 | **The same double-dot status pills** (At risk, Accruing, Pending). | P1 |
| 46 | **Abbreviations:** "cust. to go", "₹53k". | P2 |

---

## C. Cross-module root causes (fix once)

1. **One target per KPI, everywhere.** Decide whether the CM sees targets with or without the 15% SE buffer. Then use it in the Targets KPIs, the SE table, Incentives schemes and gates.
2. **One "at risk" definition** (₹ the SE loses if the period ended at today's pace), used on Overview, SE earnings and Payouts.
3. **One "today"** for drives, gates and charts (10 Nov).
4. **The `.badge` double dot** is one CSS fix for every table.

## D. Suggested order of work

1. **P0 numbers:**
   - targets with or without buffer (#1, #2, #30);
   - at-risk (#24, #25);
   - Today vs MTD earners (#26);
   - scheme and gate thresholds (#27, #28);
   - drive dates and payouts (#29, #31);
   - the badge double dot (#18, #45).
2. **Targets structure:**
   - drop "By target type";
   - one Week / Month;
   - Allocation tab shows the split basis;
   - SE view sorted by risk;
   - fix the beat plan and Assign customers actions.
3. **Incentives structure:**
   - Week / Month period;
   - a gates card;
   - one AI block per section;
   - SE earnings sorted by risk;
   - Needs your attention first on Payouts;
   - one "Propose performance drive" action.
4. **P2 polish on both pages.**

**Not checked:** the 10 Nov client reference recordings. Their frames weren't extracted in this session.

**Decisions needed from you:**
- Show SE targets with or without the 15% buffer.
- Keep "Product campaign" schemes here, or only in Campaigns.
