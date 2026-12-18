Update the existing Partnr Sales Manager Command Centre page. Do not redesign or rebuild the page. Retain the existing UI, design language, components, styling, navigation and interactions. Only modify the sections, content and functionality specified below.
The objective is to make the Command Centre a concise, comprehensive overview of the Manager's entire business, rather than displaying detailed KPIs from every module. It should help the Manager understand business performance, field execution, important developments and opportunities without overwhelming them.
1. Top Navigation & Filters

* Retain the existing navigation and filters.
* Make the oversized Week/Date selector consistent with the other filters.
* Retain geographic filters so Managers can view performance for their assigned clusters, cities and dark stores.
* All business figures and relevant insights should update according to the selected geography and reporting period.
* Remove unnecessary quick-filter options that duplicate existing filters or navigation.

2. Morning Briefing

* Retain the current Morning Briefing exactly as it is, including its existing format, layout and four sections: What Changed, Needs You, Achieved and Pending.
* Do not restructure, rewrite or redesign this section.
* Preserve its existing data and interactions.

3. Add Today's Agenda
Add a concise Today's Agenda section for the Manager to prepare and communicate priorities during the SPOC morning stand-up.

* Show up to three key focus areas for the day.
* Suggested priorities should relate to actual business requirements, such as customer reactivation, first-order conversion, repeat purchases, Partnr-brand growth or active campaigns.
* Allow the Manager to review, edit, add or remove priorities.
* Allow the Manager to select relevant SPOCs/teams and publish the agenda using the existing communication functionality.
* After publishing, show acknowledgement status and provide access to pending acknowledgements.
* Do not duplicate sales KPI cards or team targets here. Those are already available in Business Performance.
* Where a priority has a defined measurable objective, it may be shown alongside that priority.
* If no agenda exists, provide an option to create one.

4. Business Performance KPIs
Retain the existing KPI card section with these six metrics:

1. Retail GMV — Sales value, target progress and change against the comparable period.
2. Partnr GMV — Own-brand GMV, target progress and share of Retail GMV.
3. Total Orders — Total orders, qualifying orders and period comparison.
4. Buying Customers — Unique customers who ordered in the selected period.
5. New Customers — Customers acquired during the period.
6. Reactivated Customers — Previously inactive customers who resumed ordering.

Keep the existing KPI card design and interaction patterns.
Ensure all six respond to the global date and geography filters. When Today is selected, show today's figures and an appropriate same-time comparison.
Clearly distinguish target achievement from expected target pace wherever relevant.
Remove the separate Extended KPIs section entirely from the Command Centre. These metrics should remain available in their relevant detailed modules.
5. Needs Attention
Keep a compact Needs Attention section on the Command Centre.
It should only summarise important items requiring managerial intervention, such as:

* Pending approvals or requests.
* Critical SPOC-related exceptions.
* Mechanic/customer escalations.
* Beat-plan issues requiring review.
* Unresolved order or service issues.

Show only the most important categories/counts and provide View All to access the complete Needs Attention page.
Do not display a long list of individual SPOCs, mechanics, alerts or tasks on the overview.
The detailed Needs Attention page should consolidate relevant cases currently spread across Command Centre, Action Centre and Stand-up, including unacknowledged escalated nudges, missed check-ins, beat-plan changes/approvals, unresolved complaints, important cancellations without follow-up, missed commitments and other managerial decisions.
Organise these by business context (SPOCs/Team, Customers/Mechanics, Beat Plans, Orders/Service, etc.) and distinguish mandatory Manager actions from optional system suggestions.
Remove Action Centre as a separate sidebar destination. Preserve existing underlying actions, nudge workflows, approvals and follow-up functionality.
6. Replace Workforce Snapshot, Team Performance & Beat Execution with Sales Execution Pulse
Remove these three existing standalone sections and consolidate their important overview information into one Sales Execution Pulse section.
It should answer:
Are SPOCs executing today's sales activities, and are those activities translating into orders?
Include a concise overview of:

* SPOCs working/active today.
* Calls completed.
* Visits completed versus planned/due.
* Orders generated or attributed to field activity, where supported.
* Overall field execution progress.

Include one significant contextual observation where available, such as high visit activity with low conversion, weak priority customer coverage or improvement in field productivity.
Avoid showing all individual SPOC performance statistics, attendance breakdowns or beat-plan KPIs.
Provide relevant drilldowns to Team Performance, Calls & Visits and Beat Plans & Field Tracking.
If beat plans are ready for the day, a compact status/message with a View Beat Plans action is sufficient. Do not retain the large Plans Published section.
The information should adapt to the working day:

* Morning: Field readiness and upcoming coverage.
* Midday: Calls, visits, order progress and emerging execution gaps.
* Evening: Completed activities, outcomes and overall execution.

7. Replace Customer & Product Opportunities and AI Insights with Business Intelligence
Remove the existing standalone Customer & Product Opportunities and AI Insights sections.
Replace them with a consolidated Business Intelligence section explaining:
Why is business performance changing, and where are the most meaningful opportunities?
Include a compact Why GMV Changed analysis using:

* Buying Customers.
* Orders per Customer.
* Average Order Value.

Show how changes in these factors relate to overall GMV movement, using consistent reporting periods and eligible data.
Alongside this, surface only two or three significant contextual business insights selected dynamically from:

* Customer acquisition, inactivity, reactivation or repeat ordering.
* Product/category/brand performance and Partnr-brand adoption.
* Geographic sales growth or decline.
* SPOC productivity and conversion patterns.
* Calls and visits influencing order activity.
* Order cancellations, service issues or other business blockers.
* Important recoverable sales or customer opportunities.

Do not always create one insight for every category. Prioritise only meaningful developments, including positive trends when relevant.
Each insight should communicate the observation concisely, include supporting figures where available, and provide a relevant drilldown or suggested action.
Embed AI recommendations within their relevant business context. Do not recreate a separate AI Insights feed or a large suggested-actions section.
8. Territory Performance
Remove the large standalone Territory Performance table from the Command Centre.
The global geography filters should allow Managers to view the main KPIs and relevant insights for a selected territory.
When a significant geographic deviation is detected, surface it contextually within Business Intelligence, with a link to detailed geographic analysis in Sales Analytics.
Retain the underlying territory comparison functionality in Sales Analytics rather than duplicating it here.
9. Stand-up Functionality
Do not retain Stand-up as a separate overview experience. Integrate only the relevant functionality:

* Today's Agenda → Today's Agenda section.
* Why GMV Moved → Business Intelligence.
* Important approvals, missed check-ins, cancellations without follow-up, evidence reviews, missed commitments and escalations → Needs Attention.
* Live Field Board → Beat Plans & Field Tracking.
* Detailed SPOC risk lists → Team & SPOC Performance.
* Nudge creation, delivery, escalations and acknowledgement tracking → Existing Nudges functionality and Needs Attention where relevant.

Remove Start Here SPOC prioritisation and Fair Workday Risk from the Command Centre.
Do not add separate cards for nudge escalation, plans published, yesterday's misses or data health.
10. Final Command Centre Sections
The Command Centre should contain only these primary sections, in this order:

1. Morning Briefing — Retain completely unchanged.
2. Today's Agenda — Stand-up priorities, editing, publishing and acknowledgement.
3. Business Performance — Existing six KPI cards.
4. Needs Attention — Compact overview with View All.
5. Sales Execution Pulse — Team activity, calls, visits, beat progress and field-linked order outcomes.
6. Business Intelligence — GMV drivers, customer/product/geographic trends, business blockers and meaningful opportunities.

Important Implementation Instructions

* Make changes to the existing prototype. Do not redesign the page or create an alternative version.
* Retain the existing design system, UI components, visual styling and interaction patterns.
* Do not modify the Morning Briefing.
* Preserve all existing backend/data relationships and working interactions wherever applicable.
* Relocate existing functionality rather than deleting useful underlying workflows.
* Avoid repeated information across sections.
* Do not introduce new standalone pages, tabs, KPI groups or AI panels beyond what is specified.
* Keep the Command Centre focused on overall business understanding, not individual SPOC monitoring.
* All relevant CTAs must lead to the appropriate existing modules with the selected context preserved.
* Use existing data definitions and supported calculations. Do not invent metrics, targets, AI conclusions or operational rules.
* Ensure the revised Command Centre covers business performance, customers, products, orders, SPOCs, calls, visits, targets and field execution without displaying every metric from those modules.

The final result should be a simplified version of the existing Command Centre that shows the Manager what matters across the entire business, why it matters, and where to investigate or take action.
