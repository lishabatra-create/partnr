Update the EXISTING Partnr Sales Manager Command Centre implementation using the attached screenshots as references to the current state.
Do not rebuild the application or create a separate dashboard. Modify the current sections, retain the existing design system, navigation, components, filters, styling and working functionality unless a specific section change is requested below.
The current implementation relies too heavily on large KPI cards, long text and isolated AI suggestions. We need to change how information is represented so the Manager can understand overall business performance, team progress, important problems and improvement opportunities quickly.
The objective is not to display more data. It is to make the available data easier to interpret and act upon.
1. Morning Briefing — Incorporate Today's Agenda
Keep the existing Morning Briefing and its four content categories:

* What Changed
* Needs You
* Achieved
* Pending

Do not replace the briefing with a new format.
However, incorporate Today's Agenda directly within the Morning Briefing section instead of displaying it as a separate full-width section below.
Today's Agenda should be a concise stand-up companion, containing:

* Up to three key priorities for the SPOC team.
* Editable priorities suggested from actual business context.
* Review/edit and publish functionality.
* A compact published status and acknowledgement count.
* Access to SPOCs who have not acknowledged the agenda.

Do not create another KPI section inside the agenda. Overall sales and customer performance are already available in Business Performance.
If an agenda priority has a valid, approved target, include it briefly within the priority.
Preserve existing agenda editing, publishing, audience selection and acknowledgement functionality.
The Morning Briefing should remain the Manager's business summary, while the integrated agenda communicates what the team should focus on.
Remove the separate Today's Agenda section after integrating its functionality.
2. Business Performance — Retain KPIs, Improve Performance Visualisation
Retain the six existing KPI cards:

* Retail GMV
* Partnr GMV
* Total Orders
* Buying Customers
* New Customers
* Reactivated Customers

Keep their existing values, definitions and drilldowns.
Enhance their supporting visualisations where meaningful:
Retail GMV

* Show actual GMV and progress against the applicable sales target.
* Include a compact progress indicator.
* Distinguish daily/monthly target achievement from expected pace.
* Preserve previous-period comparison.

Partnr GMV

* Show target progress and contribution to Retail GMV.
* Use a small progress indicator rather than an additional KPI card.

Total Orders

* Show total orders, qualifying orders and comparative change.
* Use a compact trend or progress visual if a valid comparison/target exists.

Buying, New and Reactivated Customers

* Show the corresponding value and period-over-period movement.
* Use small trends where historical data is available.
* Do not fabricate customer targets.

Do not add more primary KPI cards or restore Extended KPIs.
All metrics must respond to the global period and geographic filters.
3. Needs Attention — Completely Change the Current Representation
The current long-table representation and the existing categorisation are unsuitable for the Command Centre.
Replace the current Command Centre Needs Attention presentation with a horizontal card-based carousel of prioritised issue categories.
The carousel should represent categories of attention, not individual alerts.
Examples of categories:
SPOCs & Field

* Not checked in / attendance exceptions.
* Extended inactivity or no field activity.
* Missed priority visits.
* Beat plan issues or approval requirements.
* Important unacknowledged nudges or overdue tasks.

Customers & Mechanics

* Unresolved customer complaints.
* Mechanic reassignment or ownership issues.
* Critical customer follow-ups.
* Customer verification or important coverage issues.

Orders & Service

* Important unresolved cancellations.
* Delivery and fulfilment escalations.
* Pricing or credit blockers requiring follow-up.

Approvals & Requests

* Beat-plan approvals.
* SPOC requests.
* Mechanic transfers.
* Leave/check-in exception requests where Manager approval applies.
* Other formal decisions requiring the Manager.

These are example groupings. Use existing case types and workflows wherever available.
Each carousel card should contain:

1. Issue-category name.
2. Total open cases in the selected scope.
3. Number of critical/high-priority cases.
4. A short explanation of why attention is needed.
5. The Manager's expected role, such as Review, Approve, Contact, Assign, Replan or Escalate.
6. A direct CTA to view the corresponding filtered cases.

Example:
Attendance & Check-in
24 SPOCs affected · 6 high priority
Some SPOCs have not reported for duty, potentially affecting planned customer coverage.
CTA: Review SPOCs
Another example:
Customer Complaints
38 open · 11 overdue
Customer issues are awaiting resolution or escalation.
CTA: Review Complaints
These are illustrative examples, not actual counts.
Carousel behaviour

* Prioritise categories by urgency, business impact, due time and Manager responsibility.
* Show the most important categories first.
* Allow horizontal browsing of additional categories.
* Avoid generating hundreds of cards for individual cases.
* Show a compact total number requiring attention and a clear View All action.
* Clicking a card should open the dedicated Needs Attention page with the relevant category and filters already selected.
* Preserve all underlying individual cases and their workflows.

Dedicated Needs Attention page
Update the existing Needs Attention page to support the same category structure.
It should provide:

* Cross-category priority view.
* Business-area categories.
* Issue-type subcategories.
* Priority and status filters.
* Clear Manager responsibility.
* Individual and eligible bulk actions.
* Grouping, search and sorting.
* Evidence, ownership and case history.

The Manager must be able to understand 200–300 cases through logical groupings without reading every case individually.
Do not artificially delete or hide valid operational cases. Categorise and prioritise them.
The same case must not be counted multiple times merely because it qualifies under different filters.
4. Sales Execution Pulse — Replace Static KPI Cards with Progress Visualisations
The current Sales Execution Pulse is not useful enough.
It shows:

* SPOCs Active.
* Calls Completed.
* Visits Planned.
* Orders From Field.

These are isolated counts without explaining whether actual execution is meeting expectations.
Keep Sales Execution Pulse as a section, but replace the static four-card layout with visual progress toward today's measurable execution goals.
The section should answer:
Are our field activities progressing according to plan, and are they contributing to the expected sales outcomes?
A. Primary visual — Execution Progress Over Time
Use a line or area chart displaying actual versus expected cumulative execution progress through the working day.
The chart should support relevant activity modes where data is available:

* Visits.
* Calls.
* Field-related orders.

For example, when Visits is selected:

* X-axis: Time through the working day.
* Y-axis: Cumulative completed visits.
* Actual line: Visits completed.
* Expected line: Visits expected to be completed by each time, derived from scheduled visit times or approved operating targets.

This allows the Manager to understand whether execution is ahead, on track or behind.
Do not create an arbitrary straight-line expectation if visit schedules are not uniformly distributed.
B. Supporting visual — Activity Goal Progress
Use compact horizontal progress bars for:
Visits

* Completed.
* Due so far.
* Total planned.
* High-priority visit progress where relevant.

Calls

* Completed.
* Target, only if a valid assigned call target exists.

Field-related orders

* Orders attributed to field activity using existing source definitions.
* Progress against a target only where a valid target exists.

Do not treat all field-assisted orders as orders directly caused by logged calls or visits.
C. SPOC Readiness
Show a compact indicator of:

* SPOCs working/checked in.
* Total SPOCs rostered.
* Any significant readiness gap.

Do not recreate a full Workforce Snapshot.
If critical attendance issues require intervention, link to the appropriate Needs Attention category rather than reproducing all cases here.
D. Beat Plan Readiness
If relevant during the morning, show one concise message:
"Beat plans ready for X of Y SPOCs."
Provide a View Beat Plans link.
Do not create another large plans-published KPI group.
E. Embedded AI Insight
Below or alongside the visualisations, show ONE important contextual observation based on the actual execution data.
Examples:

* Visit completion is falling behind scheduled progress in two dark stores.
* Field activity is increasing, but order generation is not increasing proportionately.
* High-priority customer coverage is at risk because assigned SPOCs have not checked in.
* Visits are ahead of schedule and priority coverage is progressing well.

Each insight must explain:

* What is happening.
* What evidence supports it.
* Why it matters.
* What the Manager or SPOCs could do next.

Provide one relevant contextual CTA, such as View SPOCs, Review Beat Plans, Investigate Conversion or Review Coverage.
Do not automatically recommend replanning without first showing the affected plans and validating the problem.
Time-specific emphasis
Morning: Readiness, planned coverage and early execution progress.
Midday: Actual versus expected calls/visits, coverage, and field-order progress.
Evening: Completed versus planned activities, execution outcomes and unresolved coverage.
Keep the same section structure while adjusting which insight and metric receives emphasis.
5. Business Intelligence — Use Appropriate Graphs and Contextual AI
Business Intelligence should explain performance across the business, not recreate operational alerts or speculative opportunity cards.
It should cover the most important developments across:

* Sales and targets.
* Customers and mechanics.
* Products and brands.
* SPOC productivity.
* Calls and visits.
* Orders and service.
* Geographic performance.

Use relevant visualisations instead of showing only text-heavy AI cards.
A. Why GMV Changed
Do not display another four-card KPI grid repeating the Business Performance KPIs.
Use a compact, appropriate breakdown of the major drivers of GMV changes:

* Buying customers.
* Orders per customer.
* Average order value.

A small contribution chart or driver comparison is preferred, but only if the underlying values can be reconciled correctly.
The chart must make it immediately clear which factor is contributing positively or negatively.
Include a concise interpretation.
For example:
"Sales increased primarily alongside growth in buying customers, while average order value declined."
Do not claim exact percentage-point contributions unless the calculation is valid and implemented correctly.
B. Customer Trends
Where customer trends are among the most significant developments, use:

* A compact line trend for buying-customer movement.
* A small comparison of new versus reactivated customers.
* A clear observation about the direction of change.

Link to Customers & Opportunities.
C. Product and Brand Performance
Where product performance is significant, use:

* A small horizontal diverging bar chart showing the largest category GMV gains and declines.
* Clear category labels and actual change values.
* A contextual observation about the most significant movement.

Link to Products & Brands or Sales Analytics.
D. Geographic Performance
Where a geographic deviation is significant, use:

* A compact ranked comparison of the most relevant territories.
* Target pace or performance change as the comparison measure.
* A short explanation of which geography is contributing to the movement.

Do not restore the full Territory Performance table.
Link to detailed geographic analysis.
E. Orders and Operational Blockers
Where order issues materially affect sales, show:

* A compact comparison or breakdown of relevant cancellations, returns or service exceptions.
* The verified business impact where known.
* A clear link to Orders & Service.

Do not fabricate potential revenue recovery or "value at stake."
Dynamic content rules
Do not display every category every time.
Select the most meaningful two or three business developments for the selected reporting scope.
Choose the visualisation based on the type of information:

* Trends → Line chart.
* Target progress → Progress bar / actual-versus-expected line.
* Category comparison → Horizontal bar chart.
* Positive versus negative contributions → Diverging bar chart.
* Proportions → Segmented bar where appropriate.
* Operational exceptions → Prioritised grouped cases.

Avoid decorative graphs that do not answer a meaningful business question.
6. AI Insights — Integrate Throughout the Overview
AI must not be limited to Morning Briefing or Business Intelligence.
Use contextual AI interpretation within major sections, without creating duplicate AI cards everywhere.
Business Performance
Explain important changes in sales, targets, orders or customer behaviour.
Sales Execution Pulse
Explain whether execution is on pace, where gaps are emerging, and how field activity relates to sales outcomes.
Business Intelligence
Explain significant trends, potential contributing factors and meaningful opportunities.
Needs Attention
Use priority and grouping to help the Manager understand what requires attention first and which cases can be handled together.
Today's Agenda
Suggest relevant team focus points from verified business conditions. The Manager must review them before publishing.
AI content requirements
Each meaningful insight should answer:

1. What is happening?
2. Why does it matter?
3. What evidence supports the observation?
4. What can the Manager do, or what should the SPOCs focus on?

Keep the text concise.
Prefer one factual insight per major section over multiple generic suggestions.
Do not repeat the same insight in multiple sections unless the later occurrence adds new context or supports a different action.
Do not generate speculative values such as "₹2.92 Cr potential" or "₹21 L at stake."
Clearly distinguish measured facts, associations, possible explanations and verified causes.
The Manager should always be able to investigate the underlying data before executing consequential actions.
7. Final Command Centre Structure
The final Command Centre should contain:

1. Morning Briefing + Today's Agenda — Combined section.
2. Business Performance — Existing six KPIs, with concise progress visuals.
3. Needs Attention — Prioritised category-card carousel with View All.
4. Sales Execution Pulse — Execution target charts, activity progress and contextual AI interpretation.
5. Business Intelligence — Significant cross-business performance trends and relevant visual analysis.

Do not add separate Workforce Snapshot, Extended KPIs, Territory Performance table, standalone Today's Agenda, standalone AI Insights or large operational opportunity sections.
Implementation Requirements

* Modify the current working prototype directly.
* Preserve its overall design language and existing reusable components.
* Keep existing routing and functional drilldowns.
* Change the layouts of Needs Attention and Sales Execution Pulse as explicitly requested.
* Merge Today's Agenda into the existing Morning Briefing without replacing the four briefing categories.
* Preserve and connect the existing underlying data and actions.
* Use supported business data and validated targets.
* Do not introduce fake opportunity values or assumptions to populate charts.
* If a metric lacks the necessary target or history, display an appropriate factual state rather than inventing data.
* Ensure all new visualisations and insights respond to the selected geography and reporting period.
* Test the category filters, carousel interactions, visualisations, action CTAs and affected page navigation.
* Do not create unrelated functionality or change other modules unnecessarily.

The result should help the Manager understand the business at a glance: performance, progress, issues, causes and available next steps. It must feel like an intelligent management overview, not a reporting dashboard filled with isolated KPI cards or generic AI recommendations.
