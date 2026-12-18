# Pop-ups and drawers review, and Targets & Incentives check (1 Dec 2026)

Nothing in this review has been changed yet. The one exception is a bug in my own work from yesterday, fixed and published as v751: on the SE page, visits and calls still opened the old small pop-up instead of the new shared one.

## How I checked

- **What I opened:** every page and tab the CM can reach (70 page states). I fired every button on each and recorded each pop-up or side drawer it opened. Then I did the same inside each pop-up, for pop-ups that open from other pop-ups.
- **Result:** 68 pop-ups and drawers the CM can actually open. Another ~160 exist in the code but no button opens them (section 5).
- **For each one, I:**
  - opened it at 1440 px and looked at it;
  - measured it: width, button sizes, title and label casing, overlapping text, clipped text, sideways scroll, internal notes, dashes, fonts, card corners;
  - matched it to the client feature list (PM sheet, 16 Nov, 88 CM items).
- **The standard I compared against** is the pop-ups you already approved:
  - Visit or call detail (30 Nov)
  - Send a nudge
  - Reassign customers (25 Nov)
  - Products to pitch (25 Nov)
  - Nudge SEs from Customers (25 Nov)
  - The new request pop-up on Campaigns (30 Nov)

  What they share:
  - Sentence-case title at 18/500, and at most one short subtitle.
  - 8 px corners, no shadows.
  - 32 px buttons, with one dark primary bottom-right.
  - AI in one of the three AI shapes.
  - No uppercase section labels.
  - Table cells with at most two items.

**Short answer:** most pop-ups are useful and match a feature, but they're built 5 different ways.
- 14 have real problems (wrong content, duplicates, internal notes, broken or empty states).
- About 30 more only need the system rules applied (widths, casing, uppercase labels, button height).

---

## 1. Problems that repeat across pop-ups (fix once, in one place)

| # | Problem | Where | Fix |
|---|---|---|---|
| S1 | **Eight different sizes.** Pop-ups are 549, 804, 960, 1019, 1058 and 1156 px wide; drawers are 640, 880 and 1040 px. Pop-ups that do the same job have different sizes. | All | Three pop-up sizes: small 560 (a question or short form), medium 800 (a form with a list), large 1040 (a table or a detail page). Two drawer sizes: 640 and 880. |
| S2 | **Buttons are 31 px**, not 32 px, in 40 of the 68. | All pop-up footers | One rule for `.modal .btn` and `.drawer .btn`. |
| S3 | **Uppercase section labels** ("WHY YOU'RE SEEING THIS", "TODAY SO FAR", "FINANCIAL IMPACT PREVIEW", "AFFECTED SEs", "ELIGIBLE SEs", "WHAT IS HAPPENING"). The system says labels inside cards are sentence case. | 17 drawers and pop-ups | Sentence case, 14/600, like the approved pop-ups. |
| S4 | **Title Case** in titles and buttons: "Fixed Nudges", "Add a Parameter", "New Message", "Flag to Store Ops", "Set a Partnr Focus Day", "Partnr Customers", "View AI Summary", "Not Ordering", "Switch Candidate". | 9 pop-ups | Sentence case. |
| S5 | **The same job, built twice or three times.** | | |
| | – Nudge composer: "Send a nudge" (approved), "Send a nudge" on Nudges (a second build) and "Compose nudge" (the old Action Centre, still opened from Overview). | | Keep the approved one only. |
| | – Order detail: the rich order pop-up on Orders, and a small one on the SE page. | | Keep the Orders one everywhere. |
| | – Focus day: "Set a focus day" (Campaigns) and "Set a Partnr Focus Day" (Products), with different fields. | | One focus-day pop-up. |
| | – One SE's incentives: "SE incentive" drawer and "SE payout" drawer, both opened for the same SE on Incentives. | | One drawer with two sections. |
| | – Call detail on Communications looks nothing like the approved visit/call pop-up. | | Same structure as the approved one. |
| S6 | **Internal notes shown to the CM:** | | Remove. |
| | – "PDF prepared": "Prototype: no file was created because there is no export service here…" | | |
| | – "Scheme change request": "Based on this week's sample data…" | | |
| | – "Audit history": "No edits recorded this session" | | |
| S7 | **Table cells with three or more items** (your 30 Nov rule): | | Max two items per cell, "N days ago" only. |
| | – Goals not met: "When" = type · N days ago · time | | |
| | – Store SEs needing attention: four tags in one cell | | |
| | – Monthly gate drawer: "₹2.2 K of ₹4 K Partnr · pace 47% · ₹1.8 K to go" | | |
| | – Payout dispute: "7 d ago" | | |
| S8 | **Names that don't match the page:** | | Match the page names. |
| | – "Log a dispute" opens "Log incentive discrepancy" (the page says "Payout disputes"). | | |
| | – "Request budget change" opens "Scheme change request". | | |
| | – "Needs attention · 19 SEs" (the card is "Needs your attention"). | | |
| | – "Achieved below previous 7 days · Wed 4". | | |
| S9 | **Sideways scroll inside a pop-up:** | | Fewer or narrower columns, or the large size. |
| | – Follow-ups planned (the "When" column is cut off). | | |
| | – Store SEs needing attention (the "New customers" column is cut off). | | |

---

## 2. The 14 with real problems (wrong, duplicated or broken)

| # | Pop-up | Opened from | Problem | Recommendation |
|---|---|---|---|---|
| 1 | **Compose nudge** (old Action Centre) | Overview, inside a pop-up | A third nudge composer, with raw placeholders in the message ("{spoc}, you are at {pace}…") and 7 buttons. | Remove; open "Send a nudge". |
| 2 | **Send a nudge** (Nudges page) | Nudges › Send a nudge | A second build of the approved pop-up; the SE list overlaps the "What is the nudge about?" field. | Use the approved "Send a nudge". |
| 3 | **Nudge 0 SEs** | Nudges › Nudge all | Opens with 0 SEs and an empty "Sending to" when the group has no SEs left. | Hide "Nudge all" when the group is empty. |
| 4 | **Order (SE page)** | SE page › Orders row | A second, smaller order pop-up. | Use the Orders pop-up. |
| 5 | **Set a Partnr Focus Day** (Products) | Products › Set Focus Day | Duplicate of the Campaigns focus day with different fields; hints under every field; Title Case. | One focus-day pop-up. |
| 6 | **Call detail** (Communications › Calls) | A call row | Different from the approved visit/call pop-up; buttons "View AI Summary" / "Recording" / "Transcript" instead of showing them. | Same structure as the approved pop-up. |
| 7 | **PDF prepared** (Reports) | Download PDF | Shows an internal prototype note. | Plain "Downloaded" toast; no pop-up. |
| 8 | **Audit history** (Customer page) | Audit history | Almost empty ("No edits recorded this session", "None"); not in the feature list. | Remove the button and the drawer. |
| 9 | **Beat plans · Sunday** (past day) | Beat calendar › a Sunday | An empty table with only its header. | Say "Sunday, no beats". |
| 10 | **Needs your intervention** (Beat Plans) | View All | 29 rows, each with red text cut off with "…" and three icon buttons; reads as a wall. | Two lines per row (issue + count), one action. |
| 11 | **Follow-ups planned · 257** (Visits & Calls) | KPI card | All 257 in one pop-up, with a sideways scroll; not exception first. | Overdue first, show 20, "View All" to the table. |
| 12 | **Log incentive discrepancy** | Payouts › Log a dispute | Name doesn't match "Payout disputes". | Rename "Log a payout dispute". |
| 13 | **Scheme change request** | Incentives › Request budget change | Title doesn't match the button; "sample data" note; 20 px corners; uppercase label. | "Request a budget change", system styles. |
| 14 | **Add a Parameter** (Nudges › Rules) | Add parameter | Lets the CM add a rule, while Settings says rules are set centrally (open since 24 Nov). | Decide: central only (remove) or CM can add (keep). |

---

## 3. Every pop-up and drawer the CM can open (68)

**Feature** = the client feature list (CM-xx); "Not in list" means it isn't a listed feature.
**Fits system?** = how it compares with the approved pop-ups: Yes / Minor (section 1 items only) / No (needs a rework).

### Top bar and shared
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 1 | Data freshness | Drawer 640 | Not in list | Yes (trust in numbers) | Yes | Fine. |
| 2 | Broadcast to SEs | Pop-up 804 | CM-13 | Yes | Minor | Phone preview is good; "Personalised nudge (templates)" button opens the old composer (#1 in section 2). |
| 3 | Communications inbox | Drawer 1040 | CM-11, CM-17 | Yes | Minor | Widest drawer (1040); 7 previews cut with "…". |
| 4 | Send a nudge | Pop-up 549 | CM-13 | Yes | **Approved** | Reference. |
| 5 | Before you call | Pop-up 549 | CM-43 | Yes | Yes | Empty state reads well. |
| 6 | New view (saved views) | Pop-up 549 | Not in list (team groups, 24 Nov) | Yes | Minor | A wall of 70 checkboxes; store names overlap SE names. Use the checkbox list from Request a campaign. |
| 7 | Compose nudge | Pop-up 804 | (old) | **No** | No | Section 2 #1. |

### Nudges
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 8 | Send a nudge (Nudges page) | Pop-up 549 | CM-13 | Duplicate | No | Section 2 #2. |
| 9 | Fixed nudges | Pop-up 804 | CM-15 | Yes | Minor | Title Case. |
| 10 | Nudge one SE | Drawer 640 | CM-12 | Yes | Minor | Uppercase labels; good structure. |
| 11 | Nudge all | Pop-up 549 | CM-14 | Yes | No | Section 2 #3. |
| 12 | Skip this nudge | Pop-up 549 | CM-12 | Yes | Yes | Fine. |
| 13 | Add a parameter | Pop-up 549 | CM-14 | Decide | Minor | Section 2 #14. |
| 14 | Edit a rule (central, read only) | Pop-up 549 | CM-14 | Yes | Yes | Fine. |

### My Team and SE page
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 15 | Needs attention list | Pop-up 1058 | CM-03, CM-61 | Yes | Minor | Title "Needs attention" (card is "Needs your attention"). |
| 16 | Cohort detail | Pop-up 1058 | CM-26, CM-46 | Yes | Yes | Fine. |
| 17 | Attention group (e.g. absent 3+ days) | Pop-up 1058 | CM-03 | Yes | Minor | "1 SEs"; one-row table in a 1058 px pop-up (use medium). |
| 18 | Store: SEs needing attention | Pop-up 1058 | CM-66 | Yes | Minor | Four tags in one cell; columns cut off. |
| 19 | Team health by parameter (one parameter) | Pop-up 1058 | CM-88 | Yes | Yes | Fine. |
| 20 | Territory drill-down (city) | Drawer 640 | CM-66 | Yes | Minor | Uppercase labels. |
| 21 | SE list behind an insight | Drawer 640 | CM-26 | Yes | Minor | Title "Achieved below previous 7 days · Wed 4" is unclear. |
| 22 | Health score breakdown | Pop-up 549 | CM-87, CM-88 | Yes | Yes | Fine. |
| 23 | Visit or call (SE page) | Pop-up 1019 | CM-31, CM-42 | Yes | **Approved** | Fixed today (v751): was the old small pop-up. |
| 24 | Order (SE page) | Pop-up 804 | CM-57 | Duplicate | No | Section 2 #4. |

### Beat Plans & Field
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 25 | Beat plans calendar | Pop-up 1156 | CM-21, CM-64 | Yes | Minor | Widest pop-up; four target tags per row ("0 reactivation · 1 first order…") clutter the rows. |
| 26 | Beat plans · past day | Pop-up 1156 | CM-24 | Yes | No | Section 2 #9. |
| 27 | Needs your intervention | Drawer 880 | CM-18 | Yes | No | Section 2 #10. |

### Visits & Calls
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 28 | Visit or call detail | Pop-up 1019 | CM-31, CM-32, CM-42, CM-71 | Yes | **Approved** | Reference. |
| 29 | Follow-ups planned | Pop-up 804 | CM-72 | Yes | No | Section 2 #11. |
| 30 | Goal group (e.g. goals not met) | Pop-up 1019 | CM-32 | Yes | Minor | "When" cell has three items. |
| 31 | Checklist step (e.g. greeted) | Pop-up 1019 | CM-32 | Yes | Yes | Good: AI strip, groups by band. |

### Customers & Opportunities and customer page
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 32 | Nudge SEs (customers) | Pop-up 804 | CM-68 | Yes | **Approved** | Reference. |
| 33 | Products to pitch | Pop-up 804 | CM-71 | Yes | **Approved** | Reference. |
| 34 | Reassign customers | Pop-up 549 | CM-39 | Yes | **Approved** | Reference. |
| 35 | Sales opportunities (customer) | Drawer 640 | CM-71 | Yes | Yes | Fine. |
| 36 | One opportunity | Drawer 640 | CM-71 | Yes | Minor | Uppercase label. |
| 37 | Audit history | Drawer 640 | Not in list | **No** | No | Section 2 #8. |

### Communications
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 38 | Asks from leadership and groups | Pop-up 549 | CM-17 | Yes | Yes | Fine. |
| 39 | New message | Pop-up 549 | CM-16 | Yes | Minor | Title Case; uppercase group labels. |
| 40 | Call detail (CM's own calls) | Pop-up 804 | CM-41, CM-42 | Yes | No | Section 2 #6. |

### Sales Analytics, Reports, Products
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 41 | Territory row (Diagnose) | Drawer 640 | CM-66 | Yes | Minor | Uppercase labels; five link buttons at the bottom feel like a menu. |
| 42 | Report ready | Pop-up 549 | Not in list (Reports) | Yes | Yes | Fine. |
| 43 | PDF prepared | Pop-up 549 | Not in list | **No** | No | Section 2 #7. |
| 44 | Flag to store ops | Pop-up 549 | CM-56 | Yes | Minor | Title Case. |
| 45 | Set a Partnr focus day | Pop-up 549 | CM-23 | Duplicate | No | Section 2 #5. |
| 46 | An SE's Partnr customers | Drawer 640 | CM-67 | Yes | Minor | Title Case title and tags. |
| 47 | Customer × product | Drawer 640 | CM-67 | Yes | Yes | Fine. |

### Campaigns
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 48 | Requested campaign | Pop-up 549 | CM-59 | Yes | **New (30 Nov)** | Reference. |
| 49 | Set a focus day | Pop-up 549 | CM-23 | Yes | Yes | Keep this one (see #45). |
| 50 | Campaign customer | Drawer 640 | CM-59 | Yes | Yes | Fine. |

### Targets & Allocation
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 51 | City / store / SE target detail | Drawer 640 | CM-44 | Yes | Minor | AI summary with three uppercase headings; good content. |
| 52 | Request a target change | Pop-up 804 | CM-45, CM-75 | Yes | Minor | "Review & submit"; raw amount "28304" (no ₹ or comma). |

### Incentives & Payouts
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 53 | Monthly / weekly gate risk (AI item) | Drawer 880 | CM-46, CM-76 | Yes | Minor | Three items per cell; "AI suggestion" tag; uppercase label. |
| 54 | Scheme change request | Pop-up 804 | CM-49 | Yes | No | Section 2 #13. |
| 55 | Propose a drive | Drawer 880 | CM-47, CM-48 | Yes | Minor | Five steps; the eligible list leaves half the drawer empty. |
| 56 | Scheme or drive detail | Drawer 880 | CM-46, CM-77 | Yes | Minor | Dense; uppercase labels; footnote paragraph. |
| 57 | SE incentive detail | Drawer 880 | CM-46 | Yes | No | Overlaps with #58 (section 1, S5). Most cluttered drawer: four tiles, two gate cards, a milestone line and a scheme list. |
| 58 | SE payout detail | Drawer 880 | CM-50 | Yes | Minor | Merge with #57. |
| 59 | Log incentive discrepancy | Pop-up 549 | CM-80 | Yes | Minor | Section 2 #12. |
| 60 | Payout dispute case | Drawer 640 | CM-80 | Yes | Minor | "7 d ago"; uppercase labels. |
| 61 | Incentive history | Drawer 880 | CM-50 | Yes | Minor | Timeline is long; fine. |

### Orders & Service
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 62 | Attention case (e.g. order burst) | Pop-up 1058 | CM-52 | Yes | Yes | Fine. |
| 63 | Order detail | Pop-up 804 | CM-57, CM-79 | Yes | Yes | Keep this one everywhere (see #24). |
| 64 | Visits that led to an order | Pop-up 1058 | CM-79, CM-82 | Yes | Yes | Fine. |
| 65 | Visited 3+ times, no order | Pop-up 1058 | CM-82 | Yes | Yes | Fine. |

### Settings
| # | Pop-up or drawer | Type · width | Feature | Needed? | Fits system? | Notes |
|---|---|---|---|---|---|---|
| 66 | Edit profile | Pop-up 549 | Not in list | Yes | Yes | Fine. |
| 67 | Your coverage (cities) | Pop-up 960 | Not in list | Yes | Minor | Odd width (960). |
| 68 | Delegate approvals | Pop-up 549 | CM-10 | Yes | Yes | Fine. |

**Count:**
- 6 are approved references.
- 24 fit the system.
- 24 need only the section 1 rules.
- 14 need real work (section 2).

**Feature list:** 58 of the 68 map to a CM feature. The other 10 are Settings, Reports, data freshness, saved views, and three that should go (Compose nudge, PDF prepared, Audit history).

---

## 4. Feature list items with no pop-up or screen yet

These are in the CM feature list and still have nothing in the dashboard. They were flagged before and you decided on some.

| Feature | Status |
|---|---|
| CM-62 WhatsApp template library | You chose "under each parameter in Nudges › Rules" on 24 Nov. The rule pop-up shows the message, but there's no template library. |
| CM-69 Drive-by detection | You said "covered by Suspicious visits" (24 Nov). |
| CM-73 Rule-based fallback for call summaries | Not built. |
| CM-85 Battery warranty claims queue | Removed from Needs your attention on your instruction (24 Nov). |
| CM-83 Weekly target reduction on SE leave | Not built. |
| CM-78 AI incentive-amount recommender | Marked "Later" by the client. |

---

## 5. Pop-ups in the code that the CM can never open (~160)

These are old versions (old Action Centre, old Customers, old My Team, old Command Centre and Home, old Orders and Admin), the VP view, and a few special cases. No button opens them, so you never see them.

They are a risk, though. That's how "Compose nudge" came back: one old button still pointed to it.

**Recommendation:** delete the old CM ones, so they can't reappear. The VP ones stay.

---

## 6. Targets & Allocation and Incentives & Payouts: where they stand

I did an in-depth review of both on 30 Nov (`targets-incentives-review-30nov.md`, 46 findings). Most of the P0 and P1 items were fixed in v737:
- One target number per KPI.
- "By target type" removed.
- One Week / Month switch.
- The progress table shows all six KPIs.
- Ways to close the gap became nudges only.
- "Request change" instead of "Assign customers".
- One "at risk" definition.
- One AI block.
- One action name ("Propose a drive").
- Disputes first on Payouts.
- Gate and bonus numbers fixed.
- Single dot on status pills.

Checked again today. The page numbers now agree (for example, ₹40.4 K at risk for 13 SEs on both Overview and Payouts).

**Still open from the 30 Nov list**

| # | Module | Finding |
|---|---|---|
| T1 | Targets | **Orders is still one of the six KPI cards** (#5). It isn't a client target (hygiene only). |
| T2 | Targets | **Every KPI subtext reads "Day 2 of 7, too early to project"** on all six cards in Week view. That's the same line six times, and it doesn't say anything per KPI (your "subtexts must make sense" rule). |
| T3 | Targets | **Progress by city and Allocated targets** show Performance band, Cohort and Incentive gate filters on a **city** table. SE filters belong only on SE lists (your 25 Nov rule). |
| T4 | Targets | The Sales target chart still has three blues and no colour for weeks over or under target (#17). |
| I1 | Incentives | **Product campaign schemes are still listed on Schemes** (Partnr Synthetic Oil Push, Chain Kit Fortnight, Sonipat Weekend), duplicating Campaigns (#34). |
| I2 | Incentives | **"Order incentive · 25% · 326 of 1,286 qualifying orders"** still has no meaning for a CM (#32). |
| I3 | Incentives | **Text links with "›"** ("View details ›", "View drive ›") on scheme and drive cards (#43). |
| I4 | Incentives | **Earnings composition** still has a large empty area under a three-line legend (#42). |
| I5 | Incentives | **SE earnings cards are dense:** earned, two gate rows, a "Next milestone" row, Call / Nudge and Details on every card. |
| I6 | Incentives | **Overview "Team incentives earned ₹11.3 K" (week) vs Payouts "Accrued this cycle ₹1.39 L"** use different periods, with nothing saying so. |
| I7 | Incentives | Drive dates (#29) and drive payout maths (#31) need a re-check against "today" (I didn't re-verify them today). |

**Does everything on these two modules belong there?** Yes, except Orders as a target (T1) and product campaigns on Schemes (I1). Everything else answers one of the CM's questions:
- Am I on pace?
- Where am I behind?
- Is the split fair?
- Who will miss a gate, and how much money is at stake?
- What do I settle before payout?
