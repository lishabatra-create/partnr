Update the existing Partnr Sales Manager — Needs Attention page.
The current implementation is not working. It presents hundreds of individual cases in a long table without helping the Manager understand what needs attention, what is urgent, what their responsibility is, or which cases can be handled together.
We need to fundamentally improve the page's information architecture, categorisation, prioritisation and action workflows.
Do not rebuild the application or create a separate prototype. Modify the existing Needs Attention page directly. Retain the application's overall design system, navigation, styling, existing case data, functional CTAs and integrations wherever applicable.
1. Objective
The Manager may oversee 100+ SPOCs, thousands of mechanics and multiple dark stores. Having 200–300 operational issues is realistic.
Do not artificially reduce or hide these issues.
Instead, organise them so the Manager can immediately understand:

* What types of issues exist?
* Which are critical or urgent?
* Which require my action versus someone else's?
* What specifically am I expected to do?
* Which cases can be resolved together through bulk actions?
* Which issues are already being handled?

The page should follow this workflow:
Understand → Prioritise → Investigate → Act → Track Resolution.
2. Final Page Structure
Build the page in this order:
A. Header and Scope Filters
Retain the existing page header, global geography filters and reporting-period controls.
Show the applicable Manager scope and data freshness.
B. Attention Summary
At the top, show four concise indicators:

1. Open Issues — Total unresolved cases in the selected scope.
2. Critical — Open cases requiring immediate attention.
3. Needs My Action — Cases where the Manager is the current action owner or decision-maker.
4. Being Handled — Open cases assigned to someone else and currently being worked on.

These are different dimensions and may overlap. Do not add them together as if they were mutually exclusive.
All indicators should be clickable and filter the same underlying case worklist.
C. Two Ways to Explore Issues
Provide two clearly accessible views:
By Priority — What should I address first?
Show a prioritised worklist across all business areas, including:

* Critical issues.
* High-priority issues.
* Overdue cases.
* Time-sensitive approvals and decisions.
* Cases awaiting the Manager's response.

By Category — What type of work can I handle together?
Organise issues by business area and issue type.
Both views must reference the same underlying cases. Do not create duplicate records, counts or action histories.
Default to By Priority, with unresolved cases requiring the Manager's action ranked first.
D. Business-Area Categories
In By Category, provide these primary areas:
1. SPOCs & Field

* Attendance & Check-in
* Inactivity & Coverage
* Missed Visits
* Beat Plan Issues
* Performance & Productivity
* Nudge & Task Follow-ups

2. Customers & Mechanics

* Complaints & Escalations
* Ownership & Reassignment
* Customer Verification
* Critical Follow-ups
* Customer Coverage

3. Orders & Service

* Cancellations Needing Recovery
* Delivery & Fulfilment
* Pricing & Credit Issues
* Returns & Disputes
* Sales Attribution Issues

4. Approvals & Requests
Treat Approvals & Requests as a cross-category shortcut for formal decisions assigned to the Manager, such as:

* Beat-plan approvals or changes.
* Mechanic transfer requests.
* Attendance/check-in exceptions.
* Leave requests, where authorised.
* Target or incentive-related requests.
* Other supported approval workflows.

A mechanic transfer approval, for example, should remain one case that can be accessed through both Customers & Mechanics and Approvals & Requests.
Do not double-count it.
Use the existing prototype's actual supported issue types. Do not invent new operational triggers or approval permissions.
E. Issue Category Overview
When the Manager selects a business area, display its issue categories as compact, interactive cards or grouped rows.
Each category should show:

* Category name.
* Total open cases.
* Critical/high-priority count.
* Cases requiring the Manager's action.
* A short explanation of the issue type.
* The most relevant action, where applicable.

For example:
Attendance & Check-in
34 open · 8 high priority · 12 need your action
Contact affected SPOCs or review check-in exceptions.
CTA: Review Attendance
These are illustrative figures. Use actual case data.
Selecting a category should update the case worklist to show only the relevant records.
Do not create a separate page for every issue category.
F. Consolidated Case Worklist
Retain and improve the existing searchable, sortable worklist.
The list should respond to:

* Selected business area.
* Issue category.
* Priority.
* Manager responsibility.
* Workflow status.
* Geography.
* Search and sorting.

Default columns:

1. Issue / Affected Entity — What happened and who is affected.
2. Category — Type of issue.
3. Priority — Critical, High, Medium or Low.
4. Why It Needs Attention — Short explanation of the trigger or escalation.
5. Owner / My Role — Who is responsible and what the Manager must do.
6. Age / Due — How long it has been open or when action is due.
7. Status — Open, In Progress, Awaiting Response or Resolved.
8. Action — Relevant contextual CTA.

Avoid unnecessarily long row descriptions.
Provide additional evidence and case history through a detail drawer or expanded view.
Preserve existing search, grouping, sorting, column configuration, export and selection capabilities.
3. Priority and Responsibility Must Be Separate
Implement two independent classifications.
Priority
Critical: Immediate safety, customer or business impact.
High: Time-sensitive issue affecting sales execution, service or customer outcomes.
Medium: Requires follow-up within the applicable timeframe.
Low: Routine issue requiring monitoring or eventual resolution.
Use existing business rules and escalation thresholds wherever available. Do not assign severity arbitrarily.
Manager Responsibility
Needs My Action: Manager is the current decision-maker or action owner.
Assigned to Someone Else: Another SPOC, Operations or authorised team is handling the issue.
Awaiting Response: A previous instruction, approval or follow-up is waiting on someone.
System Suggested: Optional evidence-backed recommendation, not an outstanding obligation.
A critical case may already be assigned to Operations. It should remain visible, but should not appear as a new Manager task unless intervention is required.
Keep optional suggestions separate from mandatory Manager actions.
4. Prioritise the Worklist Intelligently
The page should not give all issues equal importance.
Prioritise based on:

* Severity.
* Due time or SLA.
* Business/customer impact.
* Whether operations are blocked.
* Manager responsibility.
* Whether an existing owner is already resolving the issue.

Examples:

* Field safety incidents requiring immediate response → Critical.
* Beat-plan approval blocking imminent customer visits → High.
* Important unresolved customer complaint past SLA → High.
* SPOC missing check-in beyond the applicable reporting deadline → Prioritise based on reason and coverage impact.
* Routine unacknowledged nudge → Keep in Nudges unless escalation criteria are met.
* Short period of SPOC inactivity → Monitor unless the approved escalation threshold is crossed.

Avoid treating every missed visit, check-in delay or customer complaint as equally urgent.
Do not invent AI-based severity scores.
5. Make the Manager's Role Explicit
Every case must answer:
