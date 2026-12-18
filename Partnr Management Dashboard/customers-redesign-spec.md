Partnr Sales Manager — Complete Customers & Opportunities Module Redesign
1. Objective and context
Redesign the existing Mechanics & Opportunities module in the current Partnr Sales Manager application.
IMPORTANT: Modify the existing application and its current components. Do not create a separate application, duplicate modules, or redesign unrelated pages.
Refer to:

* The current Partnr Sales Manager application and existing Mechanics module.
* The earlier Partnr Sales Command prototype and its customer-management functionality.
* The Partnr Sales Management Complete Context document.
* Existing client systems and Sales Executive app references, wherever available.

The Manager persona is the combined ASM + Cluster Head, overseeing potentially hundreds of Sales Executives (SPOCs/SEs) and thousands of mechanics across multiple dark stores, cities and clusters.
Primary design goal
The Manager should be able to:

1. Immediately identify mechanics or customer-related issues requiring their direct intervention.
2. Understand the overall health of their mechanic portfolio.
3. Visually understand where mechanics are distributed geographically and which geographies are performing well or poorly.
4. Drill down from cluster → city → dark store → area → SPOC → mechanic, where the underlying geography data supports it.
5. Understand why mechanics are inactive, not ordering, losing interest or being neglected.
6. Identify customer opportunities already covered by beat plans versus those needing additional intervention.
7. Assign, reassign, investigate or initiate relevant actions without navigating through multiple unrelated modules.
8. Access complete mechanic information, including purchases, activity, issues, ownership and follow-ups.
9. Track whether interventions have actually resulted in activity, orders or problem resolution.

The central philosophy: Don't just show the Manager data. Help them identify a problem, understand why it exists, find the responsible SPOC or mechanics, and take an appropriate action.
Reduce redundant analytics, repeated metrics, excessive tabs and unnecessary screens.
Every major section should answer a specific management question.
2. Update the overall module architecture
The current module contains:

* Portfolio
* Mechanic Directory
* Opportunities
* Reassignment & Open Pool
* Separate Mechanic Detail page

Replace this with three primary tabs:

1. Overview
2. All Mechanics
3. Open Pool

Also retain a separate Mechanic Detail page, accessible from all relevant customer lists and interactions.
Remove these standalone tabs
Opportunities: Remove the standalone Opportunities page. Integrate its useful functionality into the All Mechanics directory through contextual opportunity filters and recommendations.
Reassignment & Open Pool: Remove this combined tab. Open Pool becomes its own dedicated tab. Reassignment becomes a contextual workflow available wherever appropriate.
Do not delete useful underlying capabilities simply because their standalone pages are being removed.
Proposed navigation
Customers & Opportunities

* Overview
* All Mechanics
* Open Pool

Contextual screens and workflows:

* Mechanic Detail
* Assign SPOC
* Reassign/Transfer Mechanic
* Bulk Action Preview
* Review Customer Exception
* View Geography / SPOC Breakdown
* Transfer Requests & History, accessed contextually rather than as a primary tab

Use the existing routing, shared components, data structures, filtering system and interaction patterns wherever possible.
3. Global module controls
Above the three tabs, keep a clean page header.
Title: Customers & Opportunities
Subtitle: Manage mechanic activity, ownership and growth opportunities across your territory.
Provide existing application-consistent geography and reporting-period controls.
Required controls

* Reporting period/date range
* Cluster selector
* City selector
* Dark Store selector
* Area selector, where actual operational-area data exists
* SPOC selector, when relevant
* Search for a geography where appropriate
* Clear/reset filters

Geographic filters must support searching and selecting multiple permitted values where useful.
They must be cascading and consistent with the user's reporting scope.
Do not assume that State or Area is a compulsory organisational hierarchy level. A cluster may contain several cities, dark stores and operational areas, and there may be overlapping coverage.
A geography may have multiple SPOCs.
Very important: Filters should remain applied as the Manager moves from Overview → All Mechanics → Mechanic Detail and returns.
For example:
A Manager selects Maharashtra → Pune → Wakad, then clicks Inactive Mechanics.
The directory should display inactive mechanics within Wakad, not reset to the entire organisation.
Back navigation should preserve selected filters, sorting and preferably scroll position.
4. TAB 1 — OVERVIEW
The Overview should contain only three major sections, in this order:

1. Needs Attention
2. Customer Portfolio KPIs
3. Customer Performance by Geography

Do not add a separate lifecycle funnel, large AI insights panel, standalone win-back list, repeated opportunity cards, or additional charts without a clear management purpose.
SECTION 1 — NEEDS ATTENTION
This should be the first and most important section on the page.
Purpose
Show only customer-related exceptions requiring a Manager's decision, verification or intervention.
Do not show every inactive mechanic, reorder opportunity, first-order customer or routine follow-up here.
Those are normal SPOC execution responsibilities and should ordinarily be managed through beat plans, customer activity and automated sales workflows.
Needs Attention should be relatively small and selective.
Typically display the top 3–5 important open cases or grouped exceptions, with an option to review more.
Types of cases to support
A. Mechanics requiring reassignment
Examples:

* SPOC has left the organisation.
* SPOC ownership is invalid.
* Mechanic is mapped to an unsuitable territory.
* A reassignment request needs a Manager decision.

Display:

* Number of mechanics affected
* Previous/current SPOC
* Relevant geography
* Reason for reassignment
* Whether the affected mechanics were recently transacting

CTA: Review Reassignments
Opens a filtered reassignment review or Open Pool assignment workflow as appropriate.
B. Mechanics reported as closed
Examples:

* Shop marked permanently closed by an SPOC.
* Shop reported temporarily closed.
* Shop reported relocated.
* Conflicting shop status reports.

Display:

* Mechanic/shop name
* Reporting SPOC
* Date and reason reported
* Evidence available
* Current verification status

CTA: Review Report
Open a review drawer containing submitted evidence, previous customer activity and status history.
Available actions, subject to permissions:

* Confirm reported status
* Reject report
* Request verification
* Mark for follow-up
* Open mechanic profile

Do not permanently delete mechanics through this workflow.
C. New mechanics added by SPOCs requiring review
Show only newly added mechanics that actually require Manager verification, approval, duplicate resolution or data correction.
Do not assume every new mechanic requires Manager approval.
Display:

* Mechanic/shop name
* Submitted by
* Date added
* Geography
* KYC status
* Reason review is required

CTA: Review Mechanic
Actions:

* View submitted details
* Review duplicate warnings
* Approve or reject, where authority is confirmed
* Request correction
* Open full profile

If verification is automatic and no review is necessary, this category should not generate Manager attention.
D. Mechanics unassigned for too long
Show mechanics without an active SPOC beyond the applicable ownership SLA or defined review threshold.
Display:

* Number of affected mechanics
* How long they have remained unassigned
* Geography
* Previously assigned or never assigned
* Recently transacting/high-value subset

CTA: Assign SPOCs
Opens Open Pool with relevant filters applied.
E. Repeated calls or visits without orders
Identify significant cases where a mechanic has received repeated selling attempts without ordering.
This should be an exception, not a blanket flag for every mechanic who declined a purchase.
Prioritise cases where:

* There is meaningful historical purchase value or expected customer importance.
* Multiple relevant interactions have failed to convert.
* The issue remains unresolved.
* The mechanic was expected to have an order opportunity.

Display:

* Mechanic name or grouped mechanic count
* Responsible SPOC(s)
* Number of calls/visits
* Last order
* Known objections or blockers
* Reason this case warrants review

CTA: Investigate
Open evidence and interaction history.
Actions:

* Review calls/visits
* View reported objections
* Assign follow-up
* Contact SPOC
* Revise beat priority
* Escalate operational blocker
* Dismiss/close with reason

Do not automatically blame the SPOC. Pricing, product availability, delivery and competition may explain non-conversion.
F. Severe customer-related behavioural or relationship issues
Examples:

* Repeated serious customer complaints.
* Reported abusive or threatening incidents.
* Significant dispute between a mechanic and SPOC.
* Customer repeatedly refusing engagement.
* Serious unresolved relationship or service issue.

Display:

* Mechanic/customer identity
* Nature of reported incident
* Evidence/source
* Reporting SPOC
* Severity
* Current status

CTA: Review Issue
Actions:

* Review available evidence
* Contact relevant SPOC
* Assign resolution
* Escalate appropriately
* Mark resolved or dismiss with reason

AI-detected issues must be labelled as potential until verified. Do not classify a mechanic as abusive, fraudulent or problematic based solely on unverified AI inference.
G. Priority mechanics repeatedly missing from beat plans
Examples:

* Important mechanic consistently excluded from planned coverage.
* Multiple planned visits missed.
* Critical follow-up not scheduled.
* Relevant mechanic repeatedly omitted despite an expected coverage requirement.

Display:

* Individual mechanic or grouped count
* Responsible SPOC(s)
* Last completed visit
* Expected coverage
* Missed or omitted planned actions

CTA: Review Coverage
Actions:

* View beat plan
* Add mechanic to beat
* Edit priorities
* Assign task
* Contact SPOC
* Review coverage history

Do not flag a mechanic simply because they are absent from today's beat. Consider the applicable coverage cycle and already scheduled future visits.
Needs Attention card design
Support both:
Individual cases
Example:
"Sharma Auto Works reported permanently closed"
Supporting information:
"Reported by Rahul Patil · Verification pending"
CTA: Review Report
Grouped cases
Example:
"12 priority mechanics repeatedly missed across 3 SPOCs"
Supporting information:
"7 remain outside planned coverage."
CTA: Review Coverage
Grouped cases should open a filtered list of affected mechanics.
Each case should support

* Priority/severity
* Case title
* Short evidence-based explanation
* Relevant mechanic(s)
* Relevant SPOC(s)
* Date/age
* Current status
* Primary CTA
* Secondary actions through overflow where appropriate

Needs Attention interactions

* Click card title → open case details.
* Click mechanic name → Mechanic Detail.
* Click SPOC → SPOC Profile.
* Primary CTA → specific resolution workflow.
* View All → complete filtered customer exception list/drawer.
* Mark resolved/dismiss → require applicable reason and update shared state.
* Successfully resolved cases disappear from open attention counts.
* Empty state → "No mechanic issues require your attention right now."

If a case is already resolved or being handled, avoid displaying it as a new urgent exception.
The number displayed in Needs Attention must represent open cases, not automatically the number of individual mechanics.
Do not introduce another giant standalone attention dashboard.
SECTION 2 — CUSTOMER PORTFOLIO KPIs
Purpose
Give the Manager a quick understanding of the size and health of their mechanic portfolio.
Show six KPIs:

1. Total Mechanics
2. Transacting Mechanics
3. Inactive Mechanics
4. Never Ordered
5. New Mechanics
6. Reactivated Mechanics

Reuse confirmed client labels where available. If the source distinguishes Active and Transacting, do not silently treat them as identical.
KPI behaviour
Each card should show:

* Label
* Count
* Relevant change versus the previous comparable period, where meaningful
* Compact supporting detail if useful
* Clear clickable interaction

Avoid excessive descriptions or multiple charts within cards.
KPI click destinations
Total Mechanics

* Opens All Mechanics.
* No lifecycle restriction.
* Preserve geography/date scope.

Transacting Mechanics

* Opens All Mechanics filtered to mechanics with qualifying orders in the selected period.

Inactive Mechanics

* Opens All Mechanics filtered to the agreed inactivity definition.

Never Ordered

* Opens All Mechanics filtered to mechanics who have never placed the qualifying first order.

New Mechanics

* Opens All Mechanics filtered by customer acquisition/registration during the selected period.

Reactivated Mechanics

* Opens All Mechanics filtered to mechanics who resumed transacting after inactivity within the selected period.

All KPI counts must match their destination lists.
Do not duplicate these six KPIs as a second row of permanent quick filters in All Mechanics.
KPI data rules

* Avoid double counting individual mechanics.
* Differentiate current lifecycle status from events occurring during the selected period.
* New and reactivated may overlap with transacting, so do not assume all cards form a mutually exclusive distribution.
* Clearly distinguish mapped/assigned mechanics from the entire customer base.
* Include unassigned mechanics in Total Mechanics if they belong to the Manager's authorised scope.
* Use consistent reporting periods and actual client business rules.

Do not add a separate lifecycle distribution chart or acquisition funnel to the Overview unless an identified Manager decision genuinely requires it.
SECTION 3 — CUSTOMER PERFORMANCE BY GEOGRAPHY
This should be the largest and most interactive analytical section of the Overview.
Primary purpose
Allow the Manager to visually understand:

* Where mechanics are concentrated.
* Which areas have the most transacting mechanics.
* Which areas have high or low transacting penetration.
* Which areas have the most inactive or never-ordered mechanics.
* Where customer activity is increasing or declining.
* What products are most frequently ordered in particular geographies.
* Which SPOCs are responsible for the customers in a selected geography.
* Which specific mechanics explain a geographic pattern.
* What actions the Manager can take based on those findings.

Design approach
Use an interactive map as the primary visual, paired with an area detail panel and sortable comparison table.
Do not design this as a static heatmap image.
The section must be functional and navigable.
Layout
Header:
Customer Performance by Geography
Supporting description:
"Explore mechanic distribution, purchasing activity and opportunities across your territory."
Header controls:

* Geography level
* Metric selector
* Reporting-period selection inherited from global controls
* Search geography
* Reset map / fit to view
* Map/table view options, if beneficial

Main area:
Left: Large interactive map
Right: Selected geography detail panel
Below: Sortable geography comparison table
The map should occupy sufficient space to remain usable, with zoom controls and clear geographic boundaries.
On smaller screens, stack the map, selected-area summary and comparison list.
Geography selector
Support the available business geography levels:

* Cluster
* City
* Dark Store
* Area

The selector must not imply that every level always has a valid polygon boundary.
For example:

* Clusters and cities can use actual geographic boundaries, if available.
* Dark stores can use location markers and confirmed catchment boundaries.
* Operational areas can use actual polygons when supplied.
* When a boundary is unavailable, show geographically located mechanic concentrations or store markers rather than inventing shapes.

Map metric modes
Support six selectable modes:

1. Total Mechanics
2. Transacting Mechanics
3. Inactive Mechanics
4. Never Ordered
5. Transacting Penetration %
6. Change vs Previous Period

Only one metric should control the map colour encoding at a time.
Total Mechanics mode
Show customer concentration.
Use a neutral sequential colour scale or appropriately sized clusters.
Transacting Mechanics mode
Highlight areas with higher numbers of transacting mechanics.
Use a green sequential scale.
Inactive Mechanics mode
Highlight areas with higher numbers of inactive mechanics.
Use a red sequential scale.
Never Ordered mode
Highlight areas with a large never-ordered customer base.
Use a distinct consistent scale.
Transacting Penetration mode
Show:
Transacting Mechanics / Total Mapped Mechanics × 100
Use lower-to-higher performance colouring with a visible legend and clear denominator.
Change vs Previous Period
Show areas improving versus declining.
Use a diverging scale:

* Green for positive change
* Neutral for little/no change
* Red for negative change

Specify whether change represents mechanic count, penetration percentage points or another metric.
Do not mix those definitions.
Map interactions

* Hover over geography → tooltip with area name and selected metric.
* Click geography → select and highlight it.
* Click another geography → update the detail panel.
* Zoom in/out.
* Pan.
* Fit/reset view.
* Search and focus on a geography.
* Change metric → update map colouring and legend.
* Change geography level → update available boundaries/markers.
* Clear selection.
* Navigate deeper where valid geographic relationships exist.

Use real geographic boundaries or credible geo data where available.
Do not use decorative random polygons or falsely imply boundaries are accurate.
If the prototype lacks backend geometry, clearly use labelled illustrative geometry while keeping the data and selected-area interactions functional.
Mechanic markers and density
At broad map levels, use aggregated mechanic density or area metrics.
At sufficiently close zoom, allow mechanic location clusters or individual markers, where accurate coordinates are available.
Do not display thousands of overlapping markers.
Clicking a marker/cluster should show an appropriate mechanic group or customer preview.
Selected geography detail panel
When the Manager selects an area, show:
Header

* Geography name
* Parent geography
* Number of responsible SPOCs
* Selected-period context

Key metrics

* Total mechanics
* Transacting
* Inactive
* Never ordered
* Transacting penetration
* Change vs previous comparable period

Keep these compact; don't reproduce the full top-level dashboard.
Activity breakdown

* Simple visual breakdown of mechanic statuses.
* Counts clickable where relevant.

Product intelligence

* Top ordered product/category in the selected period.
* Other leading categories or brands if useful.
* Relevant Partnr-brand contribution, if supported.

Do not display products as permanent labels across the geographic map.
SPOC coverage

* Responsible SPOC names/count.
* Mapped mechanics per SPOC.
* Transacting mechanics per SPOC.
* Portfolio penetration/health.
* Link to individual SPOC profiles.

Support multiple SPOCs per geography.
Contextual insight
Show one meaningful observation when supported by evidence, such as:
"Transacting penetration declined while the mapped mechanic base increased."
Or:
"14 previously transacting mechanics have not ordered this period."
Avoid generic AI statements.
Selected geography CTAs

* View All Mechanics
* View Transacting Mechanics
* View Inactive Mechanics
* View Never Ordered
* View SPOCs
* Review Coverage, where beat-plan coverage concerns are supported

These can be secondary links or a compact action menu rather than six equal-width buttons.
Actions must preserve the selected geography.
Geography comparison table
Below the map, include a sortable table.
Default columns:

* Geography
* Total Mechanics
* Transacting Mechanics
* Transacting Penetration %
* Inactive Mechanics
* Never Ordered
* Change vs Previous Period
* SPOCs

Optional/expandable:

* Top ordered product/category
* New mechanics
* Reactivated mechanics

Avoid displaying all optional metrics simultaneously.
Interactions:

* Click geography → select/highlight it on the map and open area details.
* Click a count → open filtered mechanics.
* Click SPOC count → show SPOC breakdown.
* Sort by total mechanics, transacting, penetration, inactive, change, etc.
* Search geography.
* Expand/navigate to a deeper geographic level where supported.

Geography → SPOC → Mechanic journey
A Manager should be able to:

1. See a geographic area with declining penetration.
2. Select it on the map.
3. Understand transacting, inactive and never-ordered mechanics.
4. View responsible SPOCs.
5. Compare their mechanic portfolios.
6. Identify affected mechanics.
7. Open a mechanic detail or select multiple relevant mechanics.
8. Check whether they are covered by beat plans.
9. Assign relevant action or request a beat-plan change.
10. Return without losing map/filter context.

Do not automatically classify SPOCs as underperforming merely because they have a lower transacting percentage. Consider customer mix, acquisition age and operational blockers.
5. TAB 2 — ALL MECHANICS
This should be the main searchable, filterable and actionable customer directory.
Purpose
Allow Managers to find any relevant mechanic within their authorised portfolio, inspect their status and purchase behaviour, and take contextual actions.
The directory must work for thousands of records.
A. Top area
Title: All Mechanics
Show:

* Total results matching current filters
* Search input
* Primary filters
* Opportunity filters
* Advanced Filters button
* Columns control, if useful
* Export action
* Clear Filters, when filters are active

Search placeholder:
"Search mechanic, shop, phone or ID"
Search should support:

* Mechanic/shop name
* Customer ID
* Registered phone
* Available alternate contact details

Use debounced or efficient filtering as appropriate.
B. Opportunity filters
Do not repeat the six Overview KPIs as quick-filter chips.
Instead, include actionable customer opportunity filters.
Primary opportunity filters

* Reorder Due
* First Order Follow-up
* Declining Purchases
* Not Covered
* Partnr Opportunity
* Pending Follow-up

Display the most-used 3–4 filters visibly and place the remainder under an Opportunity filter/dropdown if necessary.
Keep the filter bar compact and scannable.
Definitions
Reorder Due
Mechanics whose current purchasing gap exceeds their observed buying pattern and applicable confidence criteria.
First Order Follow-up
Mechanics who have never placed a qualifying order and need a specific follow-up action.
Declining Purchases
Mechanics showing meaningful decline in ordering frequency or GMV compared with relevant historical behaviour.
Not Covered
Mechanics missing their expected coverage or repeatedly excluded from relevant beat plans.
Partnr Opportunity
Mechanics with evidence-backed opportunities for Partnr own-brand adoption or relevant product/category expansion.
Pending Follow-up
Mechanics with unresolved tasks, commitments or scheduled customer actions.
These are filters, not additional lifecycle statuses.
Filter interactions

* Select filter → table updates.
* Allow combining with geography, SPOC and relevant advanced filters.
* Display active filter chips above the table.
* Allow removing individual chips.
* Provide Clear Filters.
* Reflect matching result count.
* Preserve filters in the page URL/state and on back navigation.
* Show appropriate empty states.

When arriving from an Overview KPI, display that selected KPI filter as an active chip but do not duplicate it in the permanent shortcut row.
Contextual AI insights
Do not add a standalone AI insights section.
When the Manager selects an opportunity filter, show a compact relevant insight above the results only when useful evidence exists.
Example for Reorder Due:
"21 mechanics have exceeded their usual reorder cycle. 15 are already included in upcoming beat plans; 6 currently have no planned follow-up."
Suggested CTA:
Review 6 Unplanned
Example for Declining Purchases:
"8 previously high-purchasing mechanics have reduced order frequency despite recent visits."
CTA:
View Affected Mechanics
The insight should respond to the selected filter, not display generic sales advice.
C. Advanced Filters drawer
Include logically grouped controls.
Geography

* Cluster
* City
* Dark Store
* Area

Ownership

* Assigned SPOC
* Assigned / Unassigned
* Previously assigned SPOC
* Assignment changes, where relevant

Lifecycle and onboarding

* Lifecycle
* Activity status
* KYC status
* Registration date
* Acquisition source
* First-order status

Purchasing

* Last order
* Orders in selected period
* GMV range
* Average order value
* Order frequency
* Purchase trend
* Lifetime value, if available

Sales opportunity

* Reorder due
* First-order follow-up
* Reactivation
* Declining purchases
* Partnr/category opportunity
* Customer coverage gap

Engagement

* Last call
* Last visit
* Visit frequency
* Beat-plan coverage
* Pending/overdue follow-ups

Products

* Purchased category
* Purchased brand
* Partnr buyer/non-buyer
* Product category opportunity

Service

* Open complaint
* Delivery issue
* Return/cancellation
* Service recovery pending

Only show fields actually supported by the data. Where the prototype uses illustrative data, distinguish that from confirmed business rules.
Drawer CTAs

* Apply Filters
* Reset
* Cancel/Close

Show matching result count where feasible.
D. Mechanic Directory table
The default table must remain compact.
Default columns

1. Mechanic
   * Shop/mechanic name
   * Mechanic ID in secondary text
2. Area / Dark Store
   * Location
   * Mapped store
3. Assigned SPOC
   * Current owner
   * Unassigned label when applicable
4. Status
   * Main lifecycle/activity label
5. Last Order
   * Date or days since last order
   * "Never ordered" where applicable
6. GMV
   * Value for the selected reporting period
7. Next Action
   * Relevant opportunity
   * Outstanding commitment
   * Beat coverage concern
   * Or "No action pending"

Also include:

* Row selection checkbox
* Row overflow menu

Do not permanently display every customer metric in the default table.
Optional columns
Through the Columns control, allow:

* Orders in period
* AOV
* Lifetime GMV
* Last visit
* KYC status
* Partnr share
* Customer potential
* Open complaints
* Follow-up due
* First order date
* Acquisition date

Column selection should not change underlying data.
Table functionality

* Sort by relevant columns.
* Search.
* Filter.
* Pagination or virtualisation.
* Rows-per-page selection where appropriate.
* Select individual mechanics.
* Select page.
* Select all matching filtered mechanics, with proper confirmation.
* Group by SPOC, Dark Store, Area or Status where meaningful.
* Export filtered records.
* Preserve table state when opening/returning from details.
* Display total matching count.

Row click
Clicking the mechanic/shop name or row opens the full Mechanic Detail page.
Row overflow actions
Support relevant actions:

* View Mechanic
* View SPOC
* View Orders
* View Calls & Visits
* Add to Beat Plan
* Assign Follow-up
* Nudge SPOC
* Reassign SPOC
* Review Ownership

Show only relevant and authorised actions.
For unassigned mechanics, the action should be Assign SPOC, not Reassign SPOC.
Bulk actions
Once one or more mechanics are selected, display a contextual selection toolbar.
Actions:

* Add to Beat Plans
* Assign Follow-up
* Nudge SPOCs
* Assign/Reassign SPOC
* Export Selected

Only show actions relevant to the selected records.
Before execution:

1. Show selected mechanic count.
2. Identify affected SPOCs.
3. Check eligibility.
4. Check existing beat-plan or follow-up assignments.
5. Show duplicates and potential conflicts.
6. Preview the changes.
7. Require confirmation.

After execution:

* Update the underlying prototype data.
* Update related modules.
* Show succeeded/skipped/failed counts.
* Provide links to affected tasks, plans or records.

Do not rely only on success toasts while leaving the data unchanged.
E. Beat-plan coverage integration
This is important.
A mechanic appearing under Reorder Due, First Order Follow-up or Declining Purchases does not automatically require Manager intervention.
Show the status of relevant SPOC action:

* Planned
* Actioned
* Not Planned
* Overdue
* Blocked

Do not treat absence from today's beat as a coverage failure.
Where possible, show upcoming scheduled coverage and the applicable coverage-cycle context.
If already planned, CTA:
View Beat Plan
If not planned and eligible:
Add to Beat Plan
If repeatedly attempted without conversion:
Review Interactions
If blocked by service:
View Issue
Prevent duplicate beat stops and duplicate follow-up tasks.
6. TAB 3 — OPEN POOL
Purpose
Allow Managers to quickly identify, review and assign mechanics without an active SPOC owner.
This is a finalised new feature and needs a properly implemented operational experience.
Do not combine it with all reassignment recommendations.
A. Open Pool header
Title: Open Pool
Subtitle:
"Mechanics awaiting SPOC assignment."
Display:

* Total unassigned mechanics
* Long-unassigned mechanics
* Recently transacting/high-priority unassigned mechanics, where relevant

Do not create a large dashboard inside Open Pool.
B. Origin filters
Use one unified table with three filter options:

* All Unassigned
* New / Never Assigned
* Previously Assigned

These must be tags/filters, not separate pages or tabs.
New / Never Assigned
Mechanics added to the system without any previous SPOC ownership.
Previously Assigned
Mechanics who had an SPOC but are now without a valid active owner.
Examples:

* SPOC departure
* Invalid ownership mapping
* Territory restructuring
* Removed assignment

A mechanic still actively owned by an SPOC and merely recommended for transfer must not be included in Open Pool.
C. Open Pool table
Default columns:

1. Mechanic / ID
2. Area / Dark Store
3. Status
4. Previous SPOC / Origin
5. Last Order
6. Days Unassigned
7. Suggested SPOC
8. Action

Primary row CTA: Assign SPOC
Also support:

* View Mechanic
* Review previous ownership
* View historical orders
* Review pending follow-ups

Filters

* Origin
* Cluster
* City
* Dark Store
* Area
* Lifecycle
* KYC status
* Last order
* GMV/value
* Previous SPOC
* Days unassigned
* Suggested SPOC
* Assignment status

Assignment actions

* Assign individual mechanic
* Select multiple mechanics
* Bulk Assign
* Review recommended receiver
* View ownership history
* View pending requests, where relevant

D. Assign SPOC workflow
Open a drawer/modal when the Manager clicks Assign SPOC.
Step 1 — Selected mechanic(s)
Display:

* Names and IDs
* Geography
* Current ownership status
* Previous owner if any
* Current activity/customer importance
* Open customer commitments

Step 2 — Receiving SPOC
Display eligible SPOCs with:

* SPOC name
* Assigned store/area
* Current mechanic count
* Relevant workload
* Territory suitability
* Existing beat capacity, where supported

Allow searching/selecting a SPOC.
Suggested receiving SPOCs should use explainable criteria rather than arbitrary random recommendations.
Step 3 — Assignment preview
Show:

* Mechanics being assigned
* Receiving SPOC
* Territory/store consistency
* Workload change
* Pending tasks/follow-ups affected
* Approval requirement, if applicable
* Effective assignment details

Step 4 — Confirmation
CTA:

* Confirm Assignment, if permitted
* Submit for Approval, if required
* Cancel

Step 5 — Success/outcome
Update:

* Mechanic owner
* Receiving SPOC mechanic portfolio
* Open Pool count/list
* Ownership history
* Affected follow-ups/beat plans, according to defined rules

Show confirmation with:
View Mechanic and View SPOC
Edge cases

* Mechanics selected while another Manager assigns them.
* Selected mechanic already assigned.
* Receiving SPOC becomes inactive.
* Cross-store ownership restrictions.
* Insufficient receiving capacity.
* Duplicate selected records.
* Approval required.
* Partial bulk-assignment success.
* Existing overdue commitments.
* Conflicting owner/store data.

Do not automatically change a mechanic's registered dark store merely because their SPOC changes.
7. CONTEXTUAL REASSIGNMENT / TRANSFER WORKFLOW
Keep reassignment available, but do not create a standalone primary tab for it.
Entry points

* Mechanic Detail
* All Mechanics row action
* All Mechanics bulk action
* Needs Attention case
* SPOC mechanic portfolio
* Ownership exception/recommendation

Required flow

1. Select mechanic(s).
2. View current SPOC.
3. Select receiving SPOC.
4. Review geography and territory eligibility.
5. Compare SPOC workload.
6. Review existing beat plans and open commitments.
7. Enter/select transfer reason.
8. Set effective date, where relevant.
9. Preview impact.
10. Confirm or submit for approval.
11. Track status and ownership history.

Transfer reasons
Examples:

* SPOC departure
* Territory change
* Workload balancing
* Mechanic relocation
* Customer request
* Relationship/service issue
* Manager-initiated reassignment
* Other, with explanation

Approval status
Support:

* Pending
* Approved
* Rejected
* Completed
* Cancelled, where applicable

A submitted transfer must not immediately change ownership if approval is still pending.
Do not hardcode National Head approval for every cross-store transfer unless confirmed by Partnr.
Ownership safeguards

* Preserve mechanic order history.
* Preserve historic call/visit records.
* Preserve historic SPOC attribution.
* Preserve transfer audit.
* Ensure open tasks and follow-ups are not silently dropped.
* Distinguish permanent owner transfer from temporary beat coverage.
* Do not automatically transfer incentive credit without a confirmed policy.

Provide contextual View Transfer Requests / History access without adding a fourth main module tab.
8. MECHANIC DETAIL PAGE
Retain the existing Mechanic Detail route, but restructure its long, dense content.
It should become the main customer-level workspace.
Global mechanic header
Display:

* Shop/mechanic name
* Mechanic ID
* Phone/contact
* Current lifecycle/activity status
* KYC status
* Area, city and dark store
* Assigned SPOC
* Last order
* Customer since
* Current important issue/opportunity, if any

Header CTAs
Primary CTA should be contextual.
Available actions:

* Add to Beat Plan / View Beat Plan
* Assign Follow-up
* Nudge SPOC
* Call SPOC
* WhatsApp SPOC
* Assign SPOC / Reassign SPOC
* View Ownership History

Do not give every action equal visual priority.
For example:

* Unassigned mechanic → Assign SPOC primary.
* Mechanic with overdue unresolved blocker → Review Issue primary.
* Mechanic already scheduled → View Beat Plan rather than Add Again.

Mechanic Detail tabs
Use exactly four main tabs:

1. Overview
2. Orders & Purchases
3. Activity & Follow-ups
4. Profile & Ownership

Do not create standalone Opportunities, Complaints, AI Insights or Transfer tabs inside the mechanic profile.
TAB A — OVERVIEW
Purpose
Understand the mechanic's current business relationship with Partnr and what action is appropriate.
Sections:
A. Customer summary

* Core profile
* Status
* Assigned SPOC
* Last order
* Current issue/opportunity

B. Performance

* GMV in selected period
* Previous-period comparison
* Order count
* Average order value
* Last order
* Order frequency
* Partnr purchase share, if supported

Avoid showing twelve KPIs in equal-sized cards.
C. Purchase behaviour

* Compact purchasing trend
* Typical ordering cycle, if supported
* Change in purchasing activity
* Relevant customer category/brand mix

D. Next action / opportunity

* Primary recommended action
* Reason
* Evidence
* Responsible SPOC
* Current beat/follow-up status
* CTA to act

E. Recent activity

* Latest calls/visits
* Last follow-up
* Recent order
* Latest unresolved issue

Each item links to its detailed section.
TAB B — ORDERS & PURCHASES
Purpose
Understand what this mechanic buys and how purchasing has changed.
Sections:
A. Purchase KPIs

* Orders
* GMV
* AOV
* Last order
* Purchase frequency

B. Purchase trend

* Orders or GMV over time
* Appropriate date-period selection
* Previous-period comparison

C. Order history table
Columns:

* Order ID
* Date
* Amount
* Order status
* Qualifying status, where applicable
* Order placement source
* Relevant issue

Click order → existing Order Detail.
Filters:

* Date
* Status
* Order source
* Category/brand, if supported

D. Purchase mix

* Categories
* Brands
* Partnr own-brand contribution
* Frequently purchased products

E. Product opportunities
Preserve useful existing "What to sell next" logic.
Include:

* Reorder candidates
* Relevant Partnr alternatives
* Complementary products
* Category purchase gaps
* Active offers/campaign opportunities

Each recommendation should explain why it is relevant.
Product CTA:
View Product
Manager action:
Share with SPOC or Assign Follow-up, where appropriate.
Do not invent product recommendations without supporting purchase/category/store data.
TAB C — ACTIVITY & FOLLOW-UPS
Purpose
Understand what has already been attempted with the mechanic, which issues remain unresolved, and what needs to happen next.
Sections:
A. Recent interactions

* Calls
* Visits
* Date/time
* SPOC
* Objective
* Outcome
* Related order, if any
* Review/recording availability

CTA: View Interaction
B. Beat-plan and coverage

* Last planned visit
* Last completed visit
* Upcoming planned activity
* Missed visits
* Relevant coverage gaps

CTA: View Beat Plan
C. Follow-ups and commitments

* Open
* In progress
* Completed
* Overdue

For each:

* Task
* Owner
* Due date
* Status
* Source
* Outcome

Actions:

* Assign Follow-up
* View Task
* Review Outcome

D. Complaints and customer issues

* Complaint type
* Related order
* Reported by/source
* Severity
* Open/resolved status
* Responsible owner
* Next action

CTA: View Complaint
Where recording AI identifies a possible complaint, label it Potential complaint until verified.
E. Customer conversation intelligence
Where actual transcripts exist:

* Repeated objections
* Explicit purchase requirements
* Customer commitments
* Service concerns
* Potential retention blockers

Allow opening exact relevant recordings/transcript timestamps.
Do not fabricate transcript analysis where data is unavailable.
TAB D — PROFILE & OWNERSHIP
Purpose
Manage mechanic identity, shop information, verification and ownership.
Sections:
A. Shop and mechanic information

* Shop name
* Mechanic/contact name
* Mechanic ID
* Phone
* Address/location
* City
* Area
* Dark Store
* Registration date/source
* Other confirmed profile fields

B. KYC / verification

* Current KYC status
* Submitted details
* Pending requirements
* Rejected reasons, if any
* Verification history

CTA:
View KYC Details
Where permitted:
Request Correction / Review Submission
C. SPOC ownership

* Current assigned SPOC
* SPOC team/store
* Assignment date, if known
* Ownership status

CTA:
Assign SPOC or Reassign SPOC
D. Ownership history

* Previous SPOCs
* Transfer dates
* Reasons
* Requested/approved by
* Approval status
* Audit events

E. Customer record management
Support appropriate actions:

* Edit permitted details
* Report incorrect data
* Flag possible duplicate
* Review closed/relocated report
* View customer record audit history

All editing and approval permissions must follow the existing role model and be labelled as assumptions if not confirmed.
9. IMPORTANT — CONNECT CUSTOMER ACTIONS TO OTHER MODULES
Do not duplicate functionality already implemented elsewhere.
Beat Plans
From customer directory or detail:

* Add mechanic to a valid SPOC plan.
* View planned activity.
* Open plan for review/edit where allowed.
* Prevent duplicate stops.
* Display relevant rationale.
* Update shared beat state.

Team Performance

* Open assigned SPOC profile.
* Show the SPOC's customer portfolio in context.
* Preserve mechanic/geography filters.

Calls & Visits

* Open mechanic-specific interaction records.
* Preserve links to recordings, transcripts and objections.

Orders & Service

* Open actual orders and complaints.
* Do not create a duplicate independent order-management module.

Campaigns

* Show campaigns relevant to the mechanic.
* Allow eligible mechanic selections to feed existing campaign targeting workflows where supported.

Action Centre / Nudges
The global Action Centre already manages instructions, tasks, nudges, acknowledgements and follow-ups.
Do not duplicate it inside Customers.
Instead:

* Initiate a customer-specific task or nudge from the mechanic.
* Show the relevant action's status.
* Link to its existing tracking destination.
* Reflect completion and outcomes in the mechanic's activity.

Ask Partnr AI
If the global copilot is present, retain contextual entry points where appropriate.
Do not invent unconfirmed AI execution capabilities.
10. UI / UX PRINCIPLES
The entire module should feel like one connected management workspace.
Information hierarchy

* Prioritise Manager decisions over decorative analytics.
* Use short, scannable labels.
* Keep Needs Attention selective.
* Keep the KPIs compact.
* Make geographic exploration clear.
* Keep the directory focused.
* Avoid repeated status cards and duplicated charts.
* Put detailed customer information on the profile page.
* Provide contextual actions at the correct level.

Visual hierarchy
Follow the existing Partnr Sales Manager design system:

* Typography
* Colour palette
* Cards
* Buttons
* Filters
* Badges
* Tables
* Drawers
* Modals
* Navigation
* Spacing

Do not introduce a completely different visual language.
Use consistent semantic colours, with clear legends and sufficient contrast.
Avoid making every card equally prominent.
Mobile and smaller screens
Managers may use the application in the field.
Support:

* Usable three-tab navigation
* Customer search
* Compact KPI layout
* Responsive map
* Selected-area bottom sheet
* Mechanic listing cards where tables become impractical
* Quick assignment
* Review issue
* Follow-up actions
* Sticky modal/drawer action buttons

Do not simply shrink the desktop table until it becomes unreadable.
11. DATA AND FUNCTIONAL ACCURACY
The prototype currently contains mock data and illustrative business rules.
Reuse its existing data architecture, but make sure interactions are coherent.
Maintain a shared source of truth
Mechanic:

* Identity
* Geography
* Assigned SPOC
* Lifecycle
* KYC
* Order history
* Activity
* Opportunities
* Complaints
* Tasks
* Ownership history

If an SPOC is reassigned, the directory, profile, Open Pool, receiving SPOC portfolio and other dependent views must reflect the change.
KPI integrity
Ensure:

* KPI counts match filtered results.
* Geographic counts match the same mechanics.
* Open Pool counts change after assignment.
* Customer statuses use consistent definitions.
* Historical records are preserved after transfer.
* Time-period changes update relevant metrics.
* Every geographic breakdown uses the same selected reporting scope.
* Shared customers are not double-counted in roll-ups.

Explicitly avoid

* Hardcoded arbitrary return probabilities.
* Random AI explanations presented as verified.
* Arbitrary inactivity thresholds presented as client policy.
* Fake approval completion.
* Success toasts without state changes.
* Arbitrary assignment recommendations without workload/territory rationale.
* Decorative maps with inaccurate boundaries.
* Multiple sources of conflicting mechanic data.

Where mock values are necessary, label them as illustrative and keep them consistent across the application.
12. EMPTY STATES, ERRORS AND EDGE CASES
Provide appropriate states for:
Overview

* No customer issues needing attention.
* No mechanics under selected geography.
* No comparison-period data.
* Geography has no available map boundary.

All Mechanics

* No results.
* No matching opportunity.
* Conflicting filters.
* No selected rows.
* Bulk action partly succeeds.
* Mechanic no longer available in authorised scope.

Open Pool

* No unassigned mechanics.
* No mechanics in the selected origin group.
* No eligible receiving SPOCs.
* Pending approval.
* Concurrent assignment changes.

Mechanic Detail

* Never ordered.
* No recorded visits.
* No complaints.
* No tasks.
* No active opportunity.
* Unassigned owner.
* KYC missing/pending.
* Historical records unavailable.
* Recording access restricted.
* Mechanic reported permanently closed.

Map

* Missing coordinates.
* Missing area boundaries.
* No mechanics in an area.
* Very dense markers.
* Overlapping store catchments.
* Multiple SPOCs in one area.
* No data for the selected metric.

Do not invent data just to prevent an empty state.
13. REQUIRED FULLY WORKING USER JOURNEYS
Implement and verify these journeys.
Journey 1 — Needs Attention: Reassignment
Overview → Needs Attention → Mechanics requiring reassignment → Review → Select receiving SPOC → Preview → Confirm/Approval → Ownership updates → Open Pool/list updates.
Journey 2 — Mechanic reported closed
Overview → Needs Attention → Closed mechanic report → Review evidence → Confirm/Reject/Request verification → Mechanic status and case update.
Journey 3 — Geographic customer decline
Overview → Geographic Map → Select geography → Review activity/penetration → View responsible SPOCs → View affected mechanics → Open mechanic → Review purchase and activity history → Assign relevant action.
Journey 4 — KPI to directory
Overview → Click Inactive Mechanics → All Mechanics opens with inactive filter → Search/sort → Open mechanic → Return to same filtered listing.
Repeat for the other five KPIs.
Journey 5 — Reorder opportunity
All Mechanics → Reorder Due → Review mechanic list → Check existing beat-plan coverage → Open mechanic → Add follow-up only if necessary → Track action.
Journey 6 — No conversion after visits
Needs Attention → Repeated no-order case → Review interactions and objections → Identify potential cause → Assign task/beat revision or escalate → Record/track outcome.
Journey 7 — Open Pool assignment
Open Pool → Previously Assigned → Select mechanics → Compare eligible SPOCs → Preview impact → Assign/Submit approval → Verify correct ownership and history updates.
Journey 8 — Mechanic transfer
Mechanic Detail → Reassign SPOC → Select receiver → Review workload/territory → Preview → Confirm/Request approval → Verify updated records.
Journey 9 — Mechanic purchase intelligence
Mechanic Detail → Orders & Purchases → Inspect ordering trend and top products → Review relevant recommendation → Share with SPOC/assign follow-up.
Journey 10 — Customer follow-up
Mechanic Detail → Activity & Follow-ups → View open commitment → Assign/review task → Open Action Centre tracking → Return to updated mechanic activity.
All links, buttons, drawers, tabs, filters and major interactions must work in the prototype.
14. IMPLEMENTATION INSTRUCTIONS
The current implementation uses modular HTML, CSS and JavaScript.
The existing mechanic module is primarily in:
`js/mod-mechanics.js`
It also depends on shared files such as:

* `js/core.js`
* `js/data.js`
* Existing app CSS
* Existing action, beat, team, order and interaction modules

Modify these existing files where necessary.
Do not create a parallel mechanic data model that conflicts with the rest of the application.
Reuse:

* Existing mechanism for routing
* Shared cards and tables
* Existing overlays
* Existing modal/drawer patterns
* Shared geographic filters
* Existing SPOC records
* Shared orders/interaction records
* Current action handlers
* Existing application visual system

Preserve valid existing functionality from the current prototype, particularly:

* Mechanic search
* Sorting/grouping
* Existing orders and purchase history
* Product purchase mix
* Partnr share
* Product recommendations
* Visit/call history
* Complaints
* Follow-ups
* Beat integration
* Reassignment
* Ownership history
* Bulk operations

Refactor and relocate these features rather than removing them.
Important scope constraint
Only redesign Customers & Opportunities and the minimum shared components/data/actions required for its connected journeys.
Do not redesign Team, Beat Plans, Sales Analytics, Nudges, Campaigns or the rest of the application.
Do not change the product's organisational hierarchy or invent new approval authority.
15. FINAL EXPECTED RESULT
Deliver a fully functional, polished redesign of the existing Customers & Opportunities module containing:
Three primary tabs

1. Overview
2. All Mechanics
3. Open Pool

One detailed customer profile

* Overview
* Orders & Purchases
* Activity & Follow-ups
* Profile & Ownership

Contextual workflows

* Needs Attention review
* Mechanic verification/closed status review
* Geographic breakdown
* SPOC portfolio drilldown
* Assign SPOC
* Reassign/transfer mechanic
* Bulk action preview
* Follow-up and beat-plan actions
* Ownership history and approvals

Final quality checks
Before completing, verify:

1. Every tab is accessible and functional.
2. Every KPI links to the correct filtered mechanic list.
3. Geography filters, map and table use consistent customer counts.
4. Selecting any geography reveals relevant mechanic/SPOC information.
5. Map zoom, pan, hover, selection, metric switching and drilldowns work.
6. All Mechanics offers functional opportunity and advanced filters.
7. No redundant KPI quick-filter chips appear in the directory.
8. Open Pool correctly distinguishes never assigned from previously assigned.
9. Assignment and reassignment produce consistent changes throughout the prototype.
10. Every mechanic has a coherent detail page with four functional tabs.
11. Existing orders, visits, product intelligence, complaints and follow-ups remain available.
12. Contextual AI insights use evidence rather than arbitrary generated claims.
13. Actions already accounted for in beat plans are not duplicated.
14. All CTAs either perform their intended operation or clearly show a legitimate permission/data limitation.
15. Responsive layout remains usable.
16. Other application modules continue functioning as before.

The redesign should make a Manager's work faster, not make the application larger.
The result should be a cohesive mechanic-management experience where the Manager can understand the portfolio, identify exceptions, investigate geographic and SPOC performance, locate individual mechanics, and take the right action without unnecessary navigation.
Implement the changes directly in the existing application. Do not stop after creating documentation or static mockups.
