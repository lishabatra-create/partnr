# Design-system audit · 2026-12-01

Every page and tab the sidebar reaches (36), checked at 1440 × 900 against the design system (block IDs in brackets; sheet #/system and the Figma file). 35 of them break at least one rule, 475 hits in all.

What the checker cannot see is listed under "From review" (from your feedback and my own pass). Pop-ups and drawers are not crawled yet.

## Rules broken most

| Rule | Hits |
|---|---|
| Controls not 32px (C1) | 172 |
| Uppercase outside KPI labels and table headers (A6) | 88 |
| Subtext led by numbers (I1) | 69 |
| Old tinted pills (D3) | 56 |
| Header filters below the title, not on one row (B3) | 33 |
| AI text with no reason (F) | 14 |
| Table framed inside a card (D11) | 13 |
| Title Case (A6) | 11 |
| ID under a name (D2) | 10 |
| Filter on the left of its row (C2) | 6 |
| Subtext on two lines (I1) | 2 |
| AI text over 3 lines (F) | 1 |

## Overview

1 page checked · 12 hits

### Main page · `#/overview`

- **Uppercase outside KPI labels and table headers (A6)** · 4 · e.g. Field activity: Visits · Field activity: Calls · Field activity: Orders
- **Subtext led by numbers (I1)** · 4 · e.g. cc5: 36% of target2.6% · cc5: 34% of target3.6% · cc5: 36% of target2.1%
- **Controls not 32px (C1)** · 3 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Good afternoon, Amit Joshi"

### From review

- Header: "Good afternoon, Amit Joshi" and the filters are not on one row; the City / Dark store filters drop below (B3).
- Field activity: the gauge mixes light and mid blue ticks; filled ticks should all be the primary blue (A3, E11).
- Field activity stat tiles (Visits, Calls, Orders) and the Conversion row are not the system stat tile (D10).
- Team health, Customer base and Live campaigns bars use different blues and heights; they should be the split bar with key (E12) and progress bar (E1).
- KPI subtexts lead with numbers ("68% of target ↗ +1.0%") (I1).

## Nudges

2 pages checked · 8 hits

### Main page · `#/nudges`

- **Controls not 32px (C1)** · 4 · e.g. fbtn is 36px (rule 32px) · Nudge log: fbtn is 36px (rule 32px)
- **Subtext on two lines (I1)** · 2 · e.g. New scheme price live: New scheme price is live from today. Confirm it with every shop on your beat before the · Display kit drive today: Drive today: pitch the new display kit at every Gold shop you visit. Show the sample,
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Nudges"
- **Subtext led by numbers (I1)** · 1 · e.g. cc5: 10 still waiting · 7 critical

### Tab: rules · `#/nudges?tab=rules`

- Passes every automatic rule.

### From review

- Rules & parameters: the table sits inside a white card; a table is never framed inside a card (D11).
- Nudge outcomes today: the bar blue differs from other progress bars (A3).

## My Team

5 pages checked · 117 hits

### Main page · `#/team`

- **Controls not 32px (C1)** · 6 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · All SEs: search is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 5 · e.g. Team composition: Cohort · Team composition: Partnr GMV · Team composition: New customers
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 45 working · cc5: 8 far behind · cc5: 7 critical
- **Table framed inside a card (D11)** · 1 · e.g. All SEs: All SEs
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "My Team"

### Tab: all · `#/team?nv=1&view=all`

- **Controls not 32px (C1)** · 6 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · All SEs: search is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 5 · e.g. Team composition: Cohort · Team composition: Partnr GMV · Team composition: New customers
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 45 working · cc5: 8 far behind · cc5: 7 critical
- **Table framed inside a card (D11)** · 1 · e.g. All SEs: All SEs
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "My Team"

### Tab: summary · `#/team?nv=1&view=summary`

- **Controls not 32px (C1)** · 5 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Territory performance: pseg is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 5 · e.g. Team composition: Cohort · Team composition: Partnr GMV · Team composition: New customers
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 45 working · cc5: 8 far behind · cc5: 7 critical
- **Filter on the left of its row (C2)** · 1 · e.g. Territory performance: PerformanceAll
- **Table framed inside a card (D11)** · 1 · e.g. Territory performance: Territory performance
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "My Team"

### Tab: compare · `#/team?nv=1&view=compare`

- **Uppercase outside KPI labels and table headers (A6)** · 21 · e.g. Team composition: Cohort · Team composition: Partnr GMV · Team composition: New customers
- **ID under a name (D2)** · 10 · e.g. Leaderboard: SE-0372 · 1.9 yr · 46 customers · Leaderboard: SE-0239 · 1 mo · 61 customers · Leaderboard: SE-0310 · 1.8 yr · 71 customers
- **Old tinted pills (D3)** · 10 · e.g. Leaderboard: On track · tinted pill · Leaderboard: New · tinted pill
- **Controls not 32px (C1)** · 8 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Leaderboard: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 45 working · cc5: 8 far behind · cc5: 7 critical
- **Table framed inside a card (D11)** · 2 · e.g. Leaderboard: Leaderboard · Coaching list: Coaching list
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "My Team"
- **AI text with no reason (F)** · 1 · e.g. What the numbers say: The biggest cause is that most SEs are not winning back lapsed customers.

### Tab: attendance · `#/team?nv=1&view=attendance`

- **Uppercase outside KPI labels and table headers (A6)** · 5 · e.g. Team composition: Cohort · Team composition: Partnr GMV · Team composition: New customers
- **Controls not 32px (C1)** · 4 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Live team availability: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 45 working · cc5: 8 far behind · cc5: 7 critical
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "My Team"

## Beat Plans & Field

3 pages checked · 35 hits

### Main page · `#/beat`

- **Controls not 32px (C1)** · 7 · e.g. fbtn is 36px (rule 32px) · Today’s beat execution: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 25 behind · 3 not started · cc5: 22 overdue (30+ min late) · cc5: 10 of 29 visited shops ordered
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Beat Plans & Field"

### Tab: execution · `#/beat?tab=execution`

- **Controls not 32px (C1)** · 7 · e.g. fbtn is 36px (rule 32px) · Today’s beat execution: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 25 behind · 3 not started · cc5: 22 overdue (30+ min late) · cc5: 10 of 29 visited shops ordered
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Beat Plans & Field"

### Tab: coverage · `#/beat?tab=coverage`

- **Controls not 32px (C1)** · 5 · e.g. fbtn is 36px (rule 32px) · Top SEs on beats: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 4 · e.g. cc5: 98% of target · cc5: 102% of target · cc5: 1,160 orders from 2,299 visits
- **Title Case (A6)** · 2 · e.g. b6-ai: Take Action · Today by territory: Take Action
- **Table framed inside a card (D11)** · 1 · e.g. Today by territory: Today by territory
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Beat Plans & Field"

## Visits & Calls

3 pages checked · 54 hits

### Main page · `#/interactions`

- **Controls not 32px (C1)** · 8 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Needs your attention: search is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 4 · e.g. cc5: 37% · goal 40% · cc5: 24% · goal 30% · cc5: 77% · goal 90%
- **Filter on the left of its row (C2)** · 1 · e.g. Needs your attention: Performance bandAll
- **Table framed inside a card (D11)** · 1 · e.g. Needs your attention: Needs your attention
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Visits & Calls"

### Tab: visits · `#/interactions?tab=visits`

- **Controls not 32px (C1)** · 6 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · All visits: search is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 5 · e.g. cc5: 37% · goal 40% · cc5: 24% · goal 30% · cc5: 77% · goal 90%
- **Uppercase outside KPI labels and table headers (A6)** · 3 · e.g. Products pitched: Category · Products pitched: Pitched · Products pitched: Ordered
- **AI text with no reason (F)** · 3 · e.g. Weakest visit step is pitched recommended partnr at 69% this month; 31 SEs are under 80%. 16 visit promises ar · Visit checklist: Weakest step: pitched recommended partnr. Coach Karan Verma, Vikas Kapoor and Himanshu Mehta  · Promises & follow-ups: 87% of visit promises that fell due were kept; 16 missed. Nudge those SEs to close them
- **Table framed inside a card (D11)** · 1 · e.g. All visits: All visits
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Visits & Calls"
- **AI text over 3 lines (F)** · 1 · e.g. Visit checklist: Weakest step: pitched recommended partnr. Coach Karan Verma, Vikas Kapoor and Himanshu Mehta 

### Tab: calls · `#/interactions?tab=calls`

- **Controls not 32px (C1)** · 6 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · All calls: search is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 5 · e.g. cc5: 37% · goal 40% · cc5: 24% · goal 30% · cc5: 77% · goal 90%
- **Uppercase outside KPI labels and table headers (A6)** · 3 · e.g. Products pitched: Category · Products pitched: Pitched · Products pitched: Ordered
- **AI text with no reason (F)** · 3 · e.g. Weakest call step is clear next step at 77% this month; 24 SEs are under 80%. 11 call promises are overdue.Nud · Call checklist: Weakest step: clear next step. Coach Gurpreet Kumar, Varun Bansal and Mukesh Qureshi first.Nud · Promises & follow-ups: 82% of call promises that fell due were kept; 11 missed. Nudge those SEs to close them 
- **Table framed inside a card (D11)** · 1 · e.g. All calls: All calls
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Visits & Calls"

## Customers & Opportunities

2 pages checked · 31 hits

### Main page · `#/mechanics`

- **Controls not 32px (C1)** · 3 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 1 · e.g. Customer coverage: Customers
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Customers & Opportunities"

### Tab: pool · `#/mechanics?tab=pool`

- **Old tinted pills (D3)** · 20 · e.g. Needs reassignment · tinted pill · High · tinted pill · New · sales ops assigns · tinted pill
- **Controls not 32px (C1)** · 4 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · search is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Customers & Opportunities"
- **AI text with no reason (F)** · 1 · e.g. Deepak Rawal's 3 customers have waited 41 days. Reassign to Aakash Jain: same dark store, has room. 7 more SEs

## Communications

2 pages checked · 13 hits

### Main page · `#/comms`

- **Controls not 32px (C1)** · 3 · e.g. fbtn is 36px (rule 32px) · cm-l: cm-chips is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Communications"

### Tab: calls · `#/comms?tab=calls`

- **Controls not 32px (C1)** · 4 · e.g. fbtn is 36px (rule 32px) · Call history: search is 21px (rule 32px) · Call history: fbtn is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 4 · e.g. Call history: Today · Call history: Yesterday · Call history: Sun, 8 Nov
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Communications"

## Sales Analytics

1 page checked · 14 hits

### Main page · `#/analytics2`

- **Subtext led by numbers (I1)** · 7 · e.g. cc5: 36% of target 2.6% · cc5: 34% of target 3.6% · cc5: 34% of target 0.9%
- **Controls not 32px (C1)** · 5 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Month outlook: fbtn is 36px (rule 32px)
- **Table framed inside a card (D11)** · 1 · e.g. Sales by territory: Sales by territory
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Sales Analytics"

## Reports & MIS

1 page checked · 5 hits

### Main page · `#/reports`

- **Controls not 32px (C1)** · 2 · e.g. fbtn is 36px (rule 32px)
- **Title Case (A6)** · 2 · e.g. 3 dark stores drove 34% of the weekly decline: View Territory Report · 3 dark stores drove 34% of the weekly decline: View Customer Report
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Reports & MIS"

## Products & Brands

2 pages checked · 41 hits

### Main page · `#/products2`

- **Controls not 32px (C1)** · 7 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Daily sales: pseg is 36px (rule 32px)
- **Title Case (A6)** · 5 · e.g. Product insights: Request Campaign · Sales by SE: Partnr Share ⇅ · Sales by SE: Top Category ⇅
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 95% of target ↘ 1% · cc5: ₹23.4 K lost at 3 stores · cc5: 33% of buyers ↘ 2%
- **Table framed inside a card (D11)** · 2 · e.g. Sales by location: Sales by location · Sales by SE: Sales by SE
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Products & Brands"

### Tab: all · `#/products2?tab=all`

- **Uppercase outside KPI labels and table headers (A6)** · 10 · e.g. cc5: TWHPRCR033 · cc5: TWSRVPRO032 · cc5: TWMOT3000031
- **Controls not 32px (C1)** · 6 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · cc5: search is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 95% of target ↘ 1% · cc5: ₹23.4 K lost at 3 stores · cc5: 33% of buyers ↘ 2%
- **Title Case (A6)** · 2 · e.g. Product insights: Request Campaign
- **Table framed inside a card (D11)** · 1 · e.g. cc5: table
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Products & Brands"

## Campaigns

1 page checked · 8 hits

### Main page · `#/campaigns`

- **Controls not 32px (C1)** · 5 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 2 · e.g. cc5: 1 behind · cc5: 1 needs changes
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 4 control(s) sit under "Campaigns"

## Targets & Allocation

3 pages checked · 17 hits

### Main page · `#/targets`

- **Controls not 32px (C1)** · 4 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Progress by city: fbtn is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Targets & Allocation"
- **AI text with no reason (F)** · 1 · e.g. cx-aid: Nudge 17 SEs short on visits+₹17.8 LBelow their visit plan, which holds GMV back.Nudge 17

### Tab: overview · `#/targets?tab=overview`

- **Controls not 32px (C1)** · 4 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Progress by city: fbtn is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Targets & Allocation"
- **AI text with no reason (F)** · 1 · e.g. cx-aid: Nudge 17 SEs short on visits+₹17.8 LBelow their visit plan, which holds GMV back.Nudge 17

### Tab: allocation · `#/targets?tab=allocation`

- **Controls not 32px (C1)** · 4 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Allocated targets: fbtn is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Targets & Allocation"

### From review

- Fixed 1 Dec: a white column showed behind the KPI AI note.
- KPI AI note text is 6 lines of numbers; it should be 2 lines (max 3) saying what is happening and why (F6).
- Header: Week / Month is the period control; for targets the month is the unit, so the control should be Month with the current week shown inside it (to decide).
- KPI subtexts "Expected finish 90% of target": replace with pace for today ("On pace for today" / "32% done, should be 35%") in words (I1). Data should not show every KPI green; add realistic variation (some behind).
- Ways to close the gap: title should say by when ("Ways to close the gap by 30 Nov"); the AI card fill is lighter than the system AI fill (F1).
- Nudge cards ("Nudge 11 SEs"): the ₹4.84 L figure is hard to read and the layout wastes space; both cards need the same one-line subtext.
- Sales target by week: show the 4 weeks of the month; the weekly target is the month target ÷ 4, so the grey target bars are equal height; vary the achieved bars (some behind) (E4).
- Progress by city: the View by City filter is not the system dropdown (C2); column spacing is uneven (tight on Total / Partnr / Orders / Unique customers, wide on New / Reactivated / Status) (A8 table); sort order is unclear (should be most behind first, and say so); add search like other tables (C3).
- Progress by dark store and by SE need the same treatment as by city.
- Section titles: Sales target by week has its title inside the card, Progress by city outside. One rule: the title is always inside the white container; a table section is a table card (D11).
- Allocation gaps: AI card not responsive (empty space on the right); tags are too long ("Room to take more", "Target heavy for its potential"); subtext one line; CTA always on the right (F1).
- Allocated targets: the table sits inside a card (D11).

## Incentives & Payouts

4 pages checked · 28 hits

### Main page · `#/incentives`

- **Controls not 32px (C1)** · 3 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px)
- **AI text with no reason (F)** · 2 · e.g. cx-aid: 18 SEs have this week’s earnings on holdTheir weekly gate is not open yet.Review and nudge · cx-aid: Faridabad First-Order Drive may run out of budgetAt this rate its ₹6 K budget is spent by 20 Nov, befo
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Incentives & Payouts"

### Tab: overview · `#/incentives?tab=overview`

- **Controls not 32px (C1)** · 3 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px)
- **AI text with no reason (F)** · 2 · e.g. cx-aid: 18 SEs have this week’s earnings on holdTheir weekly gate is not open yet.Review and nudge · cx-aid: Faridabad First-Order Drive may run out of budgetAt this rate its ₹6 K budget is spent by 20 Nov, befo
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Incentives & Payouts"

### Tab: schemes · `#/incentives?tab=schemes`

- **Controls not 32px (C1)** · 5 · e.g. fbtn is 36px (rule 32px) · Your performance drives: in2-seg is 36px (rule 32px) · All schemes: search is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Incentives & Payouts"

### Tab: earnings · `#/incentives?tab=earnings`

- **Controls not 32px (C1)** · 8 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · search is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Incentives & Payouts"
- **Subtext led by numbers (I1)** · 1 · e.g. 1 to 12 of 48 SEs

### From review

- To review next (your notes pending).

## Orders & Service

3 pages checked · 86 hits

### Main page · `#/orders`

- **Old tinted pills (D3)** · 13 · e.g. Order log: Out for delivery · tinted pill · Order log: Placed · tinted pill · Order log: Delivered · tinted pill
- **Uppercase outside KPI labels and table headers (A6)** · 10 · e.g. Order log: ORD-618121 · Order log: ORD-590352 · Order log: ORD-597668
- **Controls not 32px (C1)** · 9 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Order log: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 81% of orders · cc5: 13% of orders · cc5: 6% of orders
- **Filter on the left of its row (C2)** · 2 · e.g. Order log: SEAll · Order log: StatusAll
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Orders & Service"

### Tab: log · `#/orders?tab=log`

- **Old tinted pills (D3)** · 13 · e.g. Order log: Out for delivery · tinted pill · Order log: Placed · tinted pill · Order log: Delivered · tinted pill
- **Uppercase outside KPI labels and table headers (A6)** · 10 · e.g. Order log: ORD-618121 · Order log: ORD-590352 · Order log: ORD-597668
- **Controls not 32px (C1)** · 9 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Order log: fbtn is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 81% of orders · cc5: 13% of orders · cc5: 6% of orders
- **Filter on the left of its row (C2)** · 2 · e.g. Order log: SEAll · Order log: StatusAll
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Orders & Service"

### Tab: analysis · `#/orders?tab=analysis`

- **Controls not 32px (C1)** · 6 · e.g. pseg is 36px (rule 32px) · fbtn is 36px (rule 32px) · Order trend: pseg is 36px (rule 32px)
- **Subtext led by numbers (I1)** · 3 · e.g. cc5: 81% of orders · cc5: 13% of orders · cc5: 6% of orders
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 2 control(s) sit under "Orders & Service"

## Settings

3 pages checked · 6 hits

### Main page · `#/admin`

- **Controls not 32px (C1)** · 1 · e.g. Notifications: pseg is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 1 · e.g. cc5: MGR-014

### Tab: account · `#/admin?s=account`

- **Controls not 32px (C1)** · 1 · e.g. Notifications: pseg is 36px (rule 32px)
- **Uppercase outside KPI labels and table headers (A6)** · 1 · e.g. cc5: MGR-014

### Tab: log · `#/admin?s=log`

- **Controls not 32px (C1)** · 1 · e.g. Activity log: pseg is 36px (rule 32px)
- **Header filters below the title, not on one row (B3)** · 1 · e.g. 1 control(s) sit under "Settings"
