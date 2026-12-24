# Design change log

Every visual or content change to the prototype gets one line here: date, page, what changed, and **who asked**.
- **You** = you asked for it.
- **Claude** = my own call. These are the ones to check, because you never asked for them.

A Claude line always says why the change was made. Older changes (before 30 Nov) were never logged; the two found on 30 Nov are listed at the end.

## 24 Dec 2026 · Incentives & Payouts: Propose a drive form (CM)

- **You:** "Fix the UI for this form". Fields now fill the pop-up in two equal columns, labels stay on one line, nothing is cut, prompts are grey until something is picked, and the title is level with the close button. Same layout as Nudges · Set a new parameter.
- **Claude:** Mandatory fields have the red asterisk and Name is marked Optional. Reward and Cap are now needed before sending, so nobody submits an amount they never saw.
- **Claude:** "Selected SEs" was a squashed list and the form could be sent with 0 SEs. It now uses the SE picker from Send a nudge and needs at least one SE.
- **Claude:** The typed name was lost when another field was filled in. It is now kept.
- **Claude:** In every CM pop-up: dropdown prompts are grey where a choice is required, and a title without a second line is level with the close button.
- **Figma:** new "Pop-up content/Propose a drive" (Incentives & Payouts page) and a new type in the Pop-up set.

## 24 Dec 2026 · Beat Plans: Today's beat execution table (CM)

- **You:** More informational and understandable. New columns: Beat status, Visits done, Calls done, Priority visits, Orders placed, First orders, GMV, Partnr GMV, Target pace, Check-in. Every number reads done / planned, or so far / today's target. Every header is one line and explains itself on hover.
- **Claude:** A line under the title says how to read the numbers: "Done so far / planned or target".
- **Claude:** To make room, the dark store sits under the SE's name (the cohort is still the ring around the photo), and break time or check-out sits under the check-in time. The SE and the call / nudge buttons stay in place while the table scrolls, as in My Team.
- **Claude:** Orders placed is compared with a daily order target, worked out from the SE's month target in the same way as My Team. Target pace is the same number as Pace in My Team.
- **Figma:** Table "Beat execution" updated; it also changes on the Today's beats page.

## 24 Dec 2026 · Beat Plans & Field: always opens on Today, with progress bars (CM)

- **You:** "Beat plan KPIs should show progress bars". On the live site, Beat Plans opened an old month-history page (Visit progress, SEs below plan…) after any page was set to MTD or another longer period. That page is not the approved design and has no bars. Beat Plans now always opens on Today's beats, with the approved KPI cards: Visits done, Priority visits done and First orders won have a bar in their status colour. Orders from beats has no target, so no bar.

## 24 Dec 2026 · My Team: space after the first column (CM)

- **You:** In All SEs, GMV was touching the line after the SE column. It now starts 20 from the line, in the header and every row, and the GMV column is wider so it stays clear of Partnr GMV.
- **Claude:** A hovered row is one colour from edge to edge (the SE column was grey, the rest blue).
- **Claude:** Territory summary headers were cut off ("Qualifying ord"). They now read Qualifying and New, the same as All SEs, and show in full.

## 24 Dec 2026 · My Team: KPI cards count whole people and open the list of SEs (CM)

- **You:** "Why is it 1.8 not checked in". For periods longer than a day the cards showed a daily average with decimals. People are now always whole numbers, and Checked in + Not checked in always add up to the number scheduled.
- **You:** Each KPI card opens the list of SEs behind it, in every period. Longer periods show how many days, which days, and where the SE is today, with call and nudge on each row. This replaces the day-by-day table and the "Fewest days" list.
- **Claude:** Cards for longer periods say "Daily average" beside the status, because the list is longer than the card's number (2 a day on average, 11 different SEs over the month).
- **Claude:** Decimals also removed from New, Reactivated and Qualifying orders in All SEs, Territory summary and the SE page targets, for the same reason.
- **Figma:** Pop-up content/My Team · KPI detail now shows the list of SEs.

## 24 Dec 2026 · My Team: table pop-ups match Figma (CM)

- **You:** "My team table has a lot of problems" (Checked in · Month to date). The header row is one full band with no white gap at Checked in; the table starts right under the pop-up header; headers, cells and section titles share one left edge; numbers are SemiBold; rows are 56 tall. The "Fewest days checked in" list follows the Figma SE row: 75 tall, black names, "4 of 8 days" in the same place in every row, call and nudge on every row. The pop-up has one scroll, and the header row stays on top.
- **Claude:** The same rules cover the other My Team table pop-ups (each KPI, attention groups, attendance day, city) and the Beat Plans and Orders pop-ups built from the same table. The "today" KPI pop-ups lose the Dark store column, because the store is already under each name. On pace / Behind is plain text, as in Figma. The header row keeps the light blue of every other dashboard table; Figma has it white in this pop-up.
- **Claude:** Tables in pop-ups were about 2% too narrow (a white strip on the right, seen on Nudges · Fixed nudges), because they were measured while the pop-up was still opening. Fixed for all CM pop-ups.

## 23 Dec · Action Centre side sheets: copy pass

Checked every case side sheet against the ux-writing and design-ux-copy guides and rewrote the wording (dashboard and Figma "Final · Side sheets" + Action Centre pop-up variants).
- Title says who and what happened in a short sentence ("Lucky Auto Care cancelled ₹8,160"); the case code moved to the start of the grey line under it.
- Line under the title: code · Raised 2 days ago · due. "1 days" fixed; due reads "7 h overdue", "Due in 3 h", "Win-back call 1 day overdue". Your own requests and tasks say "You sent this" / "You assigned this".
- Sections: What happened, Who, Details, History. Rule names, "Evidence-backed suggestion" and internal notes removed from the text.
- Repeated rows removed (Waiting, Category, Details that repeated the title).
- History: "Flagged by Partnr" for system cases, "Partnr tried …" without rule codes.
- Buttons are verb + object: Call Aarti, Message on WhatsApp, Reject return, Count as present, Use new location, Mark shop closed, Start improvement plan. "Mark resolved" became "Already handled" (or Dismiss on AI suggestions, Mark as handled when it is the only action). Its pop-up is now "Mark as handled".
- Escalate to VP shows only on money decisions (returns, warranty, pay claims), safety and overdue decisions.
- Demo data fixed: pay claim at stake now matches the claim; GPS claims no longer show a pay reason; return-rate case no longer shows 9% and 14% together.

## 24 Dec 2026 · Page titles: no "Amit Joshi · CM" line (CM)

- **You:** The small "Amit Joshi · CM" line above page titles is removed on every CM page. Real breadcrumbs (for example My Team / Prateek Jain) still show. It had come back on 23 Dec when the breadcrumb styling forced every kicker visible.

## 23 Dec 2026 · Figma: pop-ups with real content, case side sheets

- **You:** Pop-up content was cut off in Figma. Swapped-in content kept the placeholder's 148 px height. Every Pop-up instance now grows with its content, and the global Pop-up no longer clips it.
- **You:** The Pop-up component has one variant per real pop-up, with its actual sections inside: Action Centre (8), general (5), Nudges (3), My Team (10), Visits & Calls (5), Beat (8), Customers (3). Title, subtitle and buttons are set per variant.
- **You:** "Final · Side sheets" has a side sheet body for each Action Centre case type (9, plus one general body), each ending in History with Add note. There are 10 finished case side sheet examples built on the Side sheet component.
- **Claude:** The module pop-ups that had no assembled example got their titles and buttons from the dashboard.
- **You:** The 8 old case pop-up examples on "Final · Overview" are deleted. The case content parts stay because the case side sheets use them, and their section heading now says so.

## 23 Dec 2026 · Action Centre: every case is one side sheet

- **You:** Every Action Centre case now opens as the same side sheet, built on the Figma "Side sheet" component (Final · Side sheets). This replaces the 22 Dec rule (pop-ups, Return the only sheet). Header: case ID | title, then "Raised … | due" (red when overdue). Body: titled cards. Footer: Escalate to VP on the left, the decision on the right.
- **You:** The old case sheet is gone: no "ORD-… · High · Needs action" tag row, no icon list, no "What happens next" box, and no second row of 5 action buttons repeating the footer.
- **Claude:** The case pop-ups had lost their styling in an earlier Nudges change (labels ran into values, the selfie box was missing). It's restored, and those cases show the same sections inside the side sheet.
- **Claude:** Cases without a dedicated layout get Issue details (amount and priority, then the reason), SE (with cohort), Evidence (details, customer, category, waiting) with "Open full record", and History with "Add note". "Escalate to VP" is left out where it doesn't apply: requests already with the VP, AI suggestions, and requests you forward to the VP.

## 23 Dec 2026 · Customer page: Category and Brand contribution (dashboard, CM)

- **You:** As in Figma, Category & brand contribution is two cards, "Category contribution" and "Brand contribution", side by side under Purchase trend, which is now full width.
- **Claude:** Each bar is sized against the top row, as in Figma. The percentage stays the share of the 45-day total.

## 23 Dec 2026 · Calling an SE who is off today (SE page)

- **You:** The call button in the SE page header is no longer greyed out with "Not working today". The CM can call any SE, working or not. It opens the usual "Before you call" pop-up.

## 23 Dec 2026 · Filter dropdowns inside an old label box

- **You:** "Promises & follow-ups" (Visits & Calls, both tabs) showed a "Show" box around the "Show promises: All" dropdown. The box is gone and the dropdown reads "Promises: All", like every other filter. The fix is in the shared dropdown, so any filter wrapped like this gets the same treatment.

## 23 Dec 2026 · Beat Plans on the approved Figma (Final · Beat Plans)

- **You:** Today's beats: the KPIs are Main KPIs with coloured progress bars, the split bar sits in a "Today's beat so far" box, and Needs your attention uses the My Team card with "Call {name}" buttons.
- **You:** Beat plan results: the AI card "What beat plans are doing" with two insights, territory rows lowest first with a coloured bar and %, ranked "Avg sales per SE" rows, and SE rows with the reason on the right.
- **You:** SE beat plan page: the blue-band SE header, icon buttons, Plan history and Route playback buttons, and the "Today's planned work" timeline with Missed / High priority / Upcoming tags.
- **You:** Pop-ups and side sheet: SEs on schedule (check-in time with On time / Late below, status tag), Priority visits remaining (Overdue and Due later today groups, "Nudge the N SEs"), Needs your intervention (All / High priority tabs, "Nudge all N"), and the calendar month (a card per day, Done green, Planned grey, Today blue, "Not planned yet" as plain text, the Figma subtitle).
- **Claude:** Kept a few things Figma doesn't show, because they still work and nothing in Figma replaces them: "View all" on Needs your attention when there are more than 3, the search and map/list switch in the execution toolbar, the "Additional visits" list on the SE page, and the % change labels on the weekly chart. Planned visits that are late still say "Overdue". "See the N SEs" in the AI card opens a short list pop-up with call and nudge buttons. The calendar's prev/next month arrows aren't added yet, since the plan only covers this month and the next 14 days.

## 23 Dec 2026 · Customer page (Figma, Customers & Opportunities)

- **You:** The customer header is rebuilt on the approved SE header: the Breadcrumb component, a blue band with the actions, a 64 avatar with the name and small tags, and a row of fact tiles. All 3 versions are rebuilt: has SE, SE deactivated, no SE.
- **You:** Category & brand contribution is split into two cards, "Category contribution" and "Brand contribution". They sit side by side under Purchase trend, which is now full width.
- **Claude:** The header facts are Customer ID, Assigned SE, Dark store and Contact, taken from the dashboard header and profile. "Add to beat plan" is the main button, as on the dashboard. In the contribution cards the split bar was dropped because the dashboard has none and it repeated the rows. The row bars now scale to the top row; before, they were all almost full.

## 23 Dec 2026 · Changed by the AI today pop-up (Beat Plans)

- **You:** The summary line sits in the AI strip card (Figma 318:8771, no button), not a plain AI line. Figma and dashboard. On the dashboard its text is now 12/18 ink with medium numbers, as in Figma.
- **Claude:** The Figma line now has the dashboard's wording, "10 replaced · 6 removed across 16 SEs today." The "no approval needed" part is already in the pop-up subtitle.

## 23 Dec 2026 · Journey & progress side sheet (Beat Plans, also the SE profile Journey)

- **You:** The 7 unlabelled day chips are now one "Day: Today" dropdown (Figma Chip, Dropdown). Figma and dashboard.
- **You:** The "Last known…" line with the AI icon is gone. It wasn't AI, just the last GPS location. It's now a caption on the map with a pin icon: "Last GPS: Okhla dark store · 4 min ago". Figma and dashboard.

## 23 Dec 2026 · Sales Analytics card outlines

- **Claude:** Pop-up and side sheet footers with no main button: the last button is dark again (it showed white text on white after the button gradient change), e.g. SE profile in Journey & progress.
- **You:** Sales Analytics cards have the normal grey outline again. A 22 Dec rule meant only for Needs your attention cards also caught every Sales Analytics card and gave it the red outline. Only Needs your attention keeps the red outline now.

## 23 Dec 2026 · Beat Plans review fixes (Figma and dashboard)

- **You:** Beat plan results › Avg sales per SE by plan followed (Figma): each value such as "₹96.4 K · 14 SEs" sits on one line. The Ranked row value now always fits its text.
- **You:** Weekly orders from beats has a legend: Latest week (dark blue) and Earlier weeks (light blue), in Figma and on the dashboard.
- **Claude:** The Figma weekly orders chart now shows the dashboard's content: 6 weeks of orders (29 Sep to 3 Nov, scale 0 to 2,000) instead of ₹ values for Week 1–4 against last period. Figma copies the live dashboard.
- **You:** Today by territory: the AI insight sits in the AI strip card with its Take action button, in Figma and on the dashboard.
- **You:** Today by territory is now a variant of the Figma Table component (Used for = Today by territory), with the light blue header strip and row lines.
- **You:** New Figma components: Breadcrumb item (Link, Link hover, Current) and Breadcrumb (2 or 3 levels). The SE beat plan page uses it, and dashboard breadcrumbs follow it: 12/18 links in grey, a "/" between steps, the current page in blue medium, 8 apart.

## 23 Dec 2026 · Figma components on every CM page

- **You:** Tags on every page follow the Figma Tag: 24 tall, corner 4, 12/18 medium, and the Figma green / yellow / red / blue / grey colours. Each page keeps its own filled or outlined choice.
- **You:** Switches (Last 7 days / Last 30 days and the like) follow the Figma Segmented control: 40 tall, light blue track, white selected segment.
- **You:** Count badges, progress bars (8 tall) and split bars (16 tall) follow Figma everywhere.
- **You:** Search boxes in tables are 40 tall, corner 8, 14 text.
- **You:** Any 13 or 15 text left on a page now shows at 12 or 14.
- **You:** Pop-ups and side sheets use the new Figma header: title 16/20, subtitle 12/18, a thin line under the header, round grey close button. Pop-up corners 20, content padding 20, footer padding 12 20. This includes every Beat Plans pop-up.
- **You:** Table headers inside pop-ups use the table header style: light blue, capitals, 12.
- **You:** Every gradient now uses the exact Figma paint style: AI cards (Gradient/AI card), Needs your attention cards (Gradient/Needs attention on #faf1f1), progress bars (Bar blue / green / yellow / red; the old orange bar now uses Bar yellow), primary and secondary buttons and their hovers.
- **Claude:** Side sheets have square corners, because the Figma side sheet (308:5930) has corner 0.

## 23 Dec 2026 · My Team fixes from review (CM)

- **You:** Needs your attention now fills the full height beside Team by cohort.
- **You:** All SEs table:
  - It scrolls sideways. The SE column stays on the left and the call / nudge buttons stay on the right, both with a solid background so nothing shows through.
  - The Needs attention column has room for two tags, so "Nothing logged" isn't cut.
  - The call and nudge icons sit in the middle of their buttons.
  - The footer is the full Figma Table footer: Items per page on the left, "1 to 10 of 48" in the middle, and "Page 1 of 5" with the arrows on the right.
- **You:** Territory summary, dark store table: the first column has a solid background, so the numbers no longer show through it while you scroll.
- **You:** Team by city: the attendance bars are 16 tall, the Figma Split bar height (they were 24). The Figma My Team page was updated to match.
- **You:** Coaching list: the Performance band filter is gone.

## 23 Dec 2026 · Filters stay on their page; side nav counts don't follow filters; Action Centre from Figma (CM)

- **You:** picking a City or Dark store on one page no longer carries over to other pages. Links from Overview, Command Centre and Home, and links into the Action Centre, open the next page unfiltered. Each page keeps its own filters.
- **You:** the side nav counts and the header alert count always show the whole cluster. A page filter doesn't change them.
- **You:** Action Centre follows the Figma "Action Centre · page":
  - Filters are in the order Action needed, City, Dark store.
  - The system line is a white bar with an activity icon and Show log on the right.
  - The area tabs sit inside "Issues to act on", and every count is a blue pill. The title is 20.
  - The table sits inside the card padding and Waiting shows a sort mark. Priority rows are 53 tall and issue rows 69. Names are 14 medium with 12 grey second lines, and photos are 32.
  - Cases inside an open group are light blue and indented.

## 23 Dec 2026 · My Team: the approved Figma "Final · My Team" (CM)

- **You:** main page: KPI cards have a progress bar and an On pace / Behind pace line; the cohort card has a solid ring and progress rows with a due-by-now mark; Needs your attention is a list (icon, title, one line of why, one button); the All SEs table follows the Figma columns. Territory summary: plain rows (no red rows) and a tinted total row.
- **You:** Performance insights: "What the numbers say" is two AI cards; the pace graph shows the number top-right and ends at Today; team attendance is a calendar of coloured day cells (green best, red weakest); city bars are solid with counts and a hover breakdown; the leaderboard AI is two cards.
- **You:** SE page: the header has the blue band with the call, message and beat plan buttons, a smaller photo, outlined tags and four fact boxes; the status line reads message first, then tag. Activity: five "Today's status" tiles with an icon and a short line under each number; Needs your attention is the same list as on My Team; Orders placed now comes before "How these orders came in". The attendance calendar no longer shows "Fair day" on each day.
- **You:** pop-ups: KPI detail has no highlighted column; "Before you call" and Visit details use the standard blue-to-yellow AI card; in Health score, weak parts show a red bar.
- **Claude:** kept SE photos in tables and lists where Figma shows empty circles, because the photos are the real demo content. The fourth attention item stays data-driven ("Checked in, nothing logged yet"), where Figma's example says "3 SEs have not checked in". On the SE Activity tab, "View all" stays on Needs your attention when there are more than four items. The period buttons stay next to the section titles on Visits, Calls and Orders (Figma puts them next to the search box).

## 23 Dec 2026 · Overview: shorter KPI comparison, Field activity ring, fewer labels (CM)

- **You:** "vs same time yesterday" was too long. The KPI cards now say "vs yesterday". It is still compared with the same time yesterday.
- **You:** the lone % on Field activity now sits inside a small 40px progress ring in the status colour.
- **You:** removed the Done / Planned key from Field activity, and the sub text under "Where customers are slipping".

## 23 Dec 2026 · Side nav: labels 14px (CM)

- **You:** changed the Figma side nav labels to 14px. The dashboard now matches: item labels and Settings are 14px, and the selected item is medium weight. Items inside a group are 4 apart. Group labels, counts and the profile card stay at 12px. The VP view is unchanged.

## 22 Dec 2026 · Side nav: the approved Figma side nav (CM)

- **You:** the side nav now follows Figma "Final · Side nav". It is 272 wide, with 36px items, 12px labels, 16px icons and corner 8. Selected items are blue-tinted. Counts are grey pills, and blue on the selected item. Settings sits above a bordered profile card. The collapse button has no border. Collapsed, it is 72 wide with 40px icon buttons, a short line between groups and no counts. The VP view is unchanged.
- **Claude:** the logo row stays 56 tall, not Figma's 60, so its bottom line still lines up with the top bar (your 19 Nov request).

## 22 Dec 2026 · Overview module: top bar, briefing, broadcast, AI insights, Action Centre wording

User, from screenshots of the Overview module.

- Top bar: "Updated 15:50" is plain text, not clickable. The Data freshness side panel is removed from the code (and its "Feed freshness" button on the VP data-health panel).
- Morning and Evening briefing: shorter pop-up. The four numbers sit in one row; rows and sections are tighter.
- Saved views: "Coaching required" removed.
- Action Centre: grouped issues (several cases under one row) no longer have a Review button. Open the group and Review each case.
- Nudges, Today: the KPI row shows the main numbers: Fix rate, Sales after a nudge, Time to fix, Waiting for you. The sent / fixed / still-with-SE counts stay in Nudge outcomes today.
- Nudges, Needs your nudge: "Absent 3+ days" with several SEs no longer shows one SE's name on the button ("Call Vikas"). Each row has its own call button; one SE still gets "Call <name>".
- Broadcast to SEs: Cities, Dark stores and SEs are three multi-select menus. Each narrows the next, every SE starts ticked and any can be unticked. When is "Send now" or "Schedule"; Schedule shows a date and a time.
- AI insights: "See full breakdown" only where the link opens the exact list the insight talks about (Team health, Customer base, Live campaigns, Nudges cards). Removed from the five Overview KPI cards and Top selling products.
- Action Centre, Unresolved cancellation: rows read "Cancelled order of ₹8,160" (also in the case panel and the morning briefing).

(My calls)
- Which insights keep the link: kept where it lands on the exact SEs, customers or campaign; removed where it only opened a general page (Targets, all products).
- Menus use the design-system Menu: search from 8 options, Clear and Done at the bottom, selected rows in light navy.
- Schedule uses the date and time fields already used in Campaigns; default 17:00, earliest date today.

## 22 Dec 2026 · CM Settings and My profile

Asked by the user unless marked. CM only; VP Settings and the VP profile menu are unchanged. Code: `js/mod-account.js`, `css/account.css`.

- Settings has three tabs: Preferences, Rules & Alerts, Approvals. My account and Activity log left Settings.
- Profile menu: photo, name and role always show, then My profile, Help, Switch view, Log out.
- My profile: light blue band with the photo on its edge, Your details, Reports to, Your coverage, Activity log. Old account and activity links open it.
- Coverage pop-ups and Settings tables use the Figma table. Group rows use the Figma "Table group row" with its new Dot option off.
- Rules & Alerts: each trigger is a sentence with its value in bold.
- Approvals, While you are away: dates show the year. Quiet hours keeps its height when switched on or off.
- Sidebar (all pages): the logo stays on top while scrolling, and choosing a page keeps the scroll position.
- Log out in the CM's profile menu asks first, with Cancel and a red Log out button. This is the only pop-up with a Cancel button; the rest keep just the cross (3 Dec rule).
- (Claude) No Export on the activity log, to match "no export button on any table" (21 Dec).
- Mismatches found elsewhere are in `known-mismatches.md`, not fixed.

## 21 Dec 2026 · Customer tier as a tag

User: "tier should be shown by tag."

- Customers & Opportunities, All customers: Platinum, Gold and Silver are tags, not a dot and a word. Same in Figma (Tier cell and the All customers table).

(My calls)
- Platinum blue, Gold yellow, Silver grey, without a dot, because a dot means a status.

## 21 Dec 2026 · CM dashboard, new tags, chips and tables from Figma

User: "put the tags, chips and tables in the dashboard on all screens."
Source: Figma "Partnr dashboard design system" (SwB1ooWuOqMmuA2KBj6XiK), pages "Final · Tags and chips" and "Final · Tables". VP is paused and keeps its old look.

- One place for every CM screen, pop-up and drawer: `js/mod-parts.js` (gives each old pill its Figma look) and `css/parts.css` (loaded last).
- **Tags:** Small 24, outlined, in tables and lists; Normal 30, filled, next to the SE's name on their profile. A dot for a status, none for a name.
- **Chips:** filter chips 40 high, "City: All" with a colon. View switches use one Segmented control. Counts use one badge.
- **Tables:** one header, row, line, footer and font on every table. Poppins for text, Geist for numbers, sizes 14 and 12 only. Headings start on the same line as their values.
- My Team, All SEs: fits the card at 1440, no sideways scroll.
- Incentives, Gate status by cohort: its three cards now use the Small KPI too (missed in the KPI round). Same for the three Training cards on an SE's profile.

(My calls)
- KPI cards on a narrow window (641 to 1100 wide): two in a row on every page. My Team, Nudges and Incentives stacked them one per row and Visits & Calls squeezed four.
- Same word, same colour everywhere. Changed because of this: High is yellow (was red in places), Suspicious yellow, Confirmed green, Cancelled, Not delivered and Out of stock red, Medium and Normal grey.
- The chosen option in a switch is white on a light blue track; counts in the menu are grey, only the selected tab's count is blue.
- Tables with many columns still scroll sideways: Order log, All customers, Sales Analytics, an SE's orders.
- Sales by location: 12 of space before each value so it doesn't touch the edge of its tint.
- Card titles stay Inter; only tags, chips, tables and KPIs are Poppins until the user decides on the whole dashboard.

## 21 Dec 2026 · CM dashboard, new KPI cards from Figma

User: "KPIs done, i want these to be replaced in the dashboard on all screens."
Source: Figma "Partnr dashboard design system" (SwB1ooWuOqMmuA2KBj6XiK), page "Final · KPIs". VP is paused and keeps its old cards.

- One component for every CM screen: `js/mod-kpi.js` (reads each page's card and redraws it) and `css/kpi.css` (loaded last). Links, pop-ups, AI notes and tooltips are unchanged.
- **Main KPI** (number 26, target beside it, gradient progress bar, status + change): Overview and Targets.
- **Small KPI** (number 24, one bottom line): Team, Orders, Customers, Open pool, Beat Plans, Visits & Calls, Live, Nudges, Incentives, Campaigns, Products, Analytics, customer and campaign pages.
- **Number card**: SE attendance, day split, visits and calls, Analytics counts, order analysis.
- KPI cards use Poppins (labels) and Geist (numbers), as in Figma. The rest of the dashboard is still Inter.

(My calls)
- Overview's five KPIs are in one row from 1360 wide; below that 3 + 2 or two a row.
- Every change now says what it is compared with ("vs Oct"; Targets: "vs expected").
- Red corners only on "Escalated to you", as in Figma; every other card stays white.
- Where a card had both a change and a second fact (Analytics, Beat plan results), the second fact moved to the hover text.
- The "expected by now" marker is gone from the target KPI bars, as in Figma; the status word says it.
- The same metric has the same icon on every page. Cohort numbers on My Team keep their % and only took the new type and bar colours.

## 21 Dec 2026 · CM dashboard, second feedback batch

- Beat Plans: the "Today's beats so far" bar is 20 tall (was 8). Priority visits remaining opens as a pop-up, not a side drawer.
- SE page: "Beat plan calendar" button in the header opens that SE's beat plan; every CM "View beat plan" link has the same name.
- SE beat plan page: warning strip and the four number cards removed; the calendar uses the full width. "Reasons behind this plan" moved to the end of the SE's Activity tab.
- Number cards are white everywhere, also when the number needs attention (the number's own colour still says so).
- Customers & Opportunities: the AI section now shows only what the beat plan can't fix: visited but still not buying (price, credit, stock, delivery), customers with no SE, key customers buying less. Win-backs, first orders and brand switches left it.
- All customers: title, search and filters on one line; Tier column (Platinum, Gold, Silver); Key customer on some rows only.
- Export buttons removed from every table, with "Export selected".
- Visits & Calls, "Mentioned the offer": each SE's row says which offers were not mentioned and in how many visits.
- SE page, "Where the day went" follows the visits and calls logged today, so it matches Today's status.
- Scrolled page title strip is white, the same as the top bar.

(My calls) Tier cut-offs: top 10% by average monthly GMV = Platinum, next 30% = Gold, rest = Silver. Key customer = top 10% and 4+ orders in 90 days. All customers sorts by latest order. Offer per customer: never ordered = first order, 30+ days quiet = win-back, other oil brand = Partnr Switch, else brakes (Gurgaon, Faridabad) or reorder reward. Fixed on the way: "At risk" column hidden behind the buttons on Visits & Calls, "35 orders undefined" on the SE page, Open pool search position.

## 30 Nov 2026

| Version | Page | Change | Who |
|---|---|---|---|
| 737 | Targets & Allocation | One target number per KPI (SE targets carry the 15% buffer; store, city and cluster totals divide it out). "By target type" removed. One Week / Month switch. Progress table shows all six KPIs. Ways to close the gap: nudges only. | You |
| 737 | Targets & Allocation | "Customer book too small" card asks for a store target change instead of "Assign customers". | You |
| 737 | Incentives & Payouts | Week / Month switch; one "at risk" definition; one AI block; "Propose a drive" naming; Payout disputes first on Payouts; per-SE payout table removed (it repeated SE earnings). | You |
| 737 | Incentives & Payouts | Monthly gate = the SE's own new + reactivated target. New customer bonus = the SE's new-customer target, not 49. | Claude (fixing numbers you flagged as impossible) |
| 737 | All pages | Status pills show one dot (`.badge:has(> .d)::before` hidden). | You |
| 738 | SE detail | Header: coloured gate tags, cohort tag on the same line, masked phone, dark store link, neutral band, only Call / Message / Beat plan. | You |
| 738 | SE detail | Targets: overall score as a gauge. Category mix change column removed. Attendance Show filter removed. 24px between sections. | You |
| 738 | SE detail | Period control moved from the page header to the tab row (Overview and Visits, calls & orders only). | Claude (you said the control was out of view) |
| 738 | SE detail | Needs your attention: three cards in a row, scrolls for more, stronger red wash. AI strips that flag a problem turn red. | You |
| 738 | SE detail | "Where the orders were placed" merged into "How these orders came in". Customer book insights became one AI strip. | You |
| 739 | Dark store | First card like the SE profile; Target achievement with the five target KPIs; Customer activity replaced by Field activity; opportunities as an AI card; SE table: all SEs, flags column, order column, no red rows. | You |
| 740 | My Team · All SEs | Row padding back to 12px; SE cell at most two lines. | You |
| 741 | SE detail | Smaller target gauge; brand and category mix follow the selected period; "Suggested: …" removed from attendance; today's date always white. | You |
| 742 | SE detail | Gate tags read the SE's data, so they show on every tab. Eye button shows the phone number. Check-out and Last updated show "-" when not checked in. No count on Needs your attention. Even padding in its cards. | You |
| 742 | My Team · All SEs | AOV, Visits, Calls, Returns and Projected incentive removed; value / target on one line; 16px between columns. | You |
| 742 | Dark store | Point of contact (store in-charge, sample names) in the tiles with a Call button; Nudge store SEs button; copy button on the ID; city only; gauge on the left and targets on the right; "Field activity" header; Top priority tag removed; red text on red tags. | You |
| 743 | Visits & Calls (and its pop-ups) | AI blocks use the standard AI fill again; a 24 Nov rule had made them white on this page only. | You (artifact comment) |
| 744 | SE beat plan | Header follows the SE profile (band, avatar, tags, tiles; Call, Message, View SE profile). Today's beat numbers became four KPI cards; planned distance moved to the tiles. Map pop-up: customer name is the link, View customer removed, "High priority" tag in amber. Additional visits: sentence-case title, no subtitle, aligned. Reasons behind this plan: one short line per tile, tiles wrap on narrow screens. | You |
| 744 | SE beat plan | The AI warning strip moved directly under the header (it sat between the KPI cards and the map). | Claude (so the KPI cards and the map stay together) |
| 745 | Beat Plans & Field | Removed the "Last 7 days · execution history … sample history" banner (an internal note). | You |
| 745 | All pages | The "/ total" part of every KPI number is grey. A 24 Nov rule had set it dark on every page, contradicting your instruction. | You |
| 746 | Campaign detail | Chart title is just the goal, e.g. "Sales of promoted products" (": result over time" removed), on every campaign. | You (artifact comment) |
| 747 | Beat Plans & Field | Beat execution (today and history) no longer sits in a white card; title and filters are on the page and the table keeps its own frame, like All SEs on My Team. | You |
| 748 | Campaign detail (every live and past campaign) | City and Dark store filters sit on the campaign name's row; more space under the breadcrumbs. KPI subtexts in words ("Behind where it should be today", "Ends 23 Nov", "Target customers who ordered after a visit, call or the offer"). "Forecast" line removed; only "Should be at" stays. Promotes / Goal / Who / When / Set by shown as grey tiles like the profile header. "Not working" listed above "Working". "Products" sub-header removed; card titled "Products the SE pitches". Needs help / Top performers switch removed; both are options in the SE filter, and the SE table lists every SE. Numbers show on hover for every bar. SE contribution and dark store cards are equal height and their tables scroll inside. | You |
| 748 | Campaign detail | New one-line verdict under the KPIs: "Working", "Partly working" or "Not working yet", with the reason (red when not fully working). | Claude (you asked to see whether the campaign is working; this answers it in one line) |
| 748 | Campaign detail | "Impact on your numbers" replaced by "Before and during the campaign": one sentence comparing target customers ordering per working day before and during, then one bar chart (before bars light, during bars dark). | Claude (you said the section did not make sense; this is my rewrite of it) |
| 749 | My Team · Territory summary | DS type and DS maturity filters removed. Every control of Territory performance (City / Dark store toggle, Performance, search, view, export) sits on the right, after the title. | You |
| 749 | My Team · Territory summary | Team health by parameter reworked to the design system: no subtitle, one line per parameter, 8px bar in the pace colours, score in Geist, "N SEs low" as a soft tag; the weight moved to the hover. | You |
| 749 | My Team · Performance insights | AI blocks read the same: 14/600 title with the sparkle, one sentence per white tile, 13.5px text, 20px padding, no arrow on buttons. "What the numbers say" shows its four sentences as four tiles. | You |
| 749 | My Team · All SEs | Spacious rows: 18px above and below, 20px between columns (row about 73px). The 742 "16px between columns" rule never took effect because older rules outweighed it; this one does. | You |
| 749 | My Team · Performance insights | Chart y-axis labels start in line with the card title instead of being indented and ragged. | You |

## 1 Dec 2026

| Version | Page | Change | Who |
|---|---|---|---|
| 750 | Request a campaign | One form card: numbered steps with a line between them on top (no side rail); every question a dropdown; the cities, stores, cohorts or SEs picked from a checkbox list; products browsed by category or brand, with the picked ones kept as chips across pages; no subtexts; working days beside the dates; "This will be sent to Rakesh Sinha, National Distribution Head, for approval." before Send; review notes no longer overlap. | You |
| 750 | Request a campaign | The question reads "What should this campaign improve?" (was "Which number should it move?"). | Claude (you asked for more professional wording) |
| 750 | Campaigns | After sending, you land on Campaigns with the request open as a pop-up; every requested campaign (waiting, changes asked, draft, scheduled) opens as that pop-up, with the approval steps joined by a line. | You |
| 750 | Campaigns | Campaigns needing action: every tile has a two-line heading slot and a two-line subtext slot, button at the bottom. "Request a campaign" in sentence case. | You |
| 750 | Visits & Calls | Performance band and Cohort sit in the table toolbar (a shared helper had dropped them inside the table). The Call / Nudge column stays pinned on the right of every table. Visit checklist AI text stays inside its box. | You |
| 750 | All pages | The helper that moves SE filters next to a table now also recognises tables whose SE column is not the first one. | Claude (the fix for the Visits & Calls bug; it can place SE filters on other such tables too) |
| 750 | Visit or call (everywhere) | One pop-up for every visit and call, from any link, table row or the SE page; the old full page is no longer opened. Header: name, outcome tag, Call / Send nudge buttons, five fact tiles. Sections fill two columns row by row, an odd last one full width. What went wrong is plain text (no tags). Product thumbnails always images; icons navy. | You |
| 750 | Product pages | No "Category" label beside the name. Why it moved: the summary is an AI line at the right of the title; "Previous 7 days" capitalised; bars in light gradients. Daily sales: summary as an AI line. Who stopped buying: no count, short small subtext. Share card renamed "Share of retail GMV", without the "/ last period" figure. | You |
| 750 | Product pages | New "Which sub-category sells the most" donut on a category, "Which brand sells the most" on a sub-category; the "Biggest drops / gains" boxes are gone. Legend names only (your no-numbers rule); numbers on hover. | You |
| 750 | SE detail · Today's activity | Upcoming and rescheduled steps show a white circle with a grey ring on the timeline. | You |
| 751 | SE detail | Visits and calls on the SE page open the shared visit/call pop-up (they still opened the old small one: my v750 change was overwritten by a file that loads later). | Claude (fixing my own bug) |
| 752 | All pop-ups and drawers | Three pop-up sizes (560 / 800 / 1040) and two drawer sizes (640 / 880), picked from each pop-up's natural width. Every button 32 px. No uppercase section labels. Title Case titles and buttons in sentence case (Fixed nudges, Set a new parameter, New message, Flag to store ops, Partnr customers, AI summary, Not ordering, Switch candidate, Set focus day). | You |
| 752 | Duplicates | One nudge composer (the old "Compose nudge" and its Broadcast button are gone), one order pop-up (Orders), one focus-day pop-up (Products opens the Campaigns one with Partnr chosen), one SE drawer on Incentives (earnings + payout breakdown + settlement history), CM call pop-up in the visit/call layout. | You |
| 752 | Internal notes | PDF / Excel download is a toast (no prototype note); "sample data" removed from the budget request; "Simulated recording (prototype)" and "sample history" removed; Audit history button and drawer removed from the customer page. | You |
| 752 | Pop-up fixes | Nudge all never opens empty; a day without beats says "Sunday is the weekly off"; Follow-ups due shows overdue and due today (20 at most) with View All; Needs your intervention rows wrap; goal-group and store pop-up cells hold two items; "Log a payout dispute"; "Request a budget change"; "Set a new parameter". | You |
| 752 | All pages | Dates read "N days ago" ("1 day ago", never "Yesterday" or "7 d ago") in the shared date helpers. | You (30 Nov table rule) |
| 752 | Targets & Allocation | KPI subtext per KPI: early in the week "On pace for today · 30% done" or "₹X behind where it should be today", later "Expected finish N% of target". City tables no longer carry SE filters (a "SEs" count column is not an SE list). Weekly chart: achieved bars green (met or on pace), orange (slightly behind), red (behind). | You |
| 753 | Incentives · Overview | KPI labels name the period ("Earned in November" / "Earned this week"; Payouts "Accrued in November"); each subtext is one line in words with the key number highlighted. Earnings composition is a donut. AI card buttons sit at the right of each tile. | You |
| 753 | Incentives · Drives | Status filter (Ongoing first, then Pending approval, Drafts, Completed, All); filter and icon-only Cards / Table toggle at the right of the title; cards use standard padding and a 32 px "View drive" button. Drive projection uses calendar days on both sides (it mixed working and calendar days and over-projected, e.g. 66 → 57). Cards show what was earned and what the monthly gate holds (it showed only the held-back net as "Accrued"). | You (maths: Claude, the re-check you asked for) |
| 753 | Incentives · page | Propose a drive is one button at the right of the tab row (it was in two sections). Week / Month shows only on Overview and SE earnings. Every filter and search is at the right end. | You |
| 753 | Incentives · Schemes | Table first, cards second. Scheme name alone; Reward its own column; internal code, Origin column and View / Track buttons removed (rows open the scheme); Order incentive has no "qualifying orders" figure. Rows spaced like My Team · All SEs (18 px, 20 px between columns). | You |
| 753 | Incentives · SE earnings | Clean cards: name and store, amount (or what is at risk), weekly and monthly gate as status pills, one "Next" line, Call and Nudge; no progress bars. Filters on one row at the right. | You |
| 754 | Incentives · SE earnings | "All SEs" view dropdown removed (Performance band and Incentive gate cover it); a view opened from a KPI shows as a chip you can clear. No "48 SEs" count; icon-only toggle inside the table toolbar. Gate cells are the status word and what is left (no progress bars). | You |
| 754 | Incentives · Payouts | KPI 1 "Total earnings"; subtexts say something useful ("₹1.12 L confirmed so far", "₹40.4 K may be held at the gate", "5 need your decision today"). Needs your attention: no subtitle, no search, filters, export or counts; History moved to a button (its own drawer); "Next action" text replaced by an Action button pinned to the right of every Incentives table. Payout cycle became one plain "November 2026 payout" table (period, dates, amount, status, total). | You |
| 755 | Overview | Greeting subtitle back to "Here's what you need to know". On 24 Nov I had replaced it with "Changes on the cards are vs …" after you said "vs yesterday" was repetitive; that line was my call. The comparison stays in each card's hover. | You (undoing a Claude change) |
| 755 | Overview · Needs your attention | One 16 px gap between the header, the Approve / Verify / Call SEs row and the table (was 12 px and 22 px). | You |
| 756 | My Team · Team composition | Headers on one line; values at regular weight (were all bold). | You |
| 756 | Beat Plans | KPI lines coloured by status (green good, orange a little behind, red behind); "SEs under 75% done" beside the number removed. Search first in the execution toolbars. "Beat execution history" has no subtext. "Changed by the AI today": rows in one white panel with hairline dividers, a collapse button, "View All". | You |
| 756 | All pages | Every flat blue in charts and bars snaps to one scale: navy #163a7f, mid #5b80d0, light #a9c0ee (design system §1.4). Progress gradients, cohort colours, buttons, pills and text unchanged. The Customers coverage shading keeps its light-to-dark scale. | You |
| 757 | Design system (hidden page #/system) | New component sheet: every component in one place, built from the real app code (colours, type, numbers, navigation, buttons, filters, KPI cards, tables, pills, charts, AI blocks, attention list, pop-ups at 560/800/1040, drawers, toast, content rules). Each block has an ID, where it is used and its rules. No live page changed. | You |
| 758 | Design system (#/system) | A4 shows the four real cohorts (Yellow, Orange, Blue, No target); the grey "Green" tag was wrong. C3 search box now renders as in the app. | Claude |
| 759 | All pages (user: "fix spacing … everything") | One spacing system on every page: sections 24px apart, cards side by side 16px, card padding 20px (KPI and AI cards too), card title to content 16px, tiles 12 × 14, table rows 18px with 20px between columns (as My Team · All SEs, which is unchanged). New js/mod-spacing.js + css/spacing.css. Pop-ups and drawers not touched yet. | You |
| 759 | Design system | Content rules added (user): subtexts one line, in words, never number-led; AI says what and why, concisely. D1 sample lines rewritten in words. Checker flags 70 number-led subtexts, 15 AI lines with no reason, 7 two-line subtexts (not rewritten yet). | You |
| 760 | Design system (#/system + Figma) | Added (user): A9 Labels (every label type), A10 Interaction states (6 states for 11 controls), A11 Status scale with ranges, A12 Magnitude and change ramps, A13 Priority levels, E0 Chart chooser with use cases, E8 Chart anatomy, E9 Ranked bar list, E10 Map and heatmap, Use for / Never lines on every chart, Code-today notes from a chart audit of all pages. Cohorts are now a tag style (D4) and include Green, the client's fourth cohort. No live page changed. | You |
| 760 | Design system | My proposals inside the above, to confirm: one range set (Ahead 110%+, On pace 100 to 109, Slightly behind 85 to 99, Behind under 85, Far behind under 50% by the 15th); one hover colour #f6f8fc; cohort tag tints and text colours; High priority orange (code shows red). | Claude |
| 761 | All pages (user: "don't use partnr brand tag anywhere") | The Partnr brand tag is hidden everywhere (Products & Brands, Visits & Calls, Sales Analytics, customer SKU lists). Other brand tags stay. | You |
| 761 | Design system (Figma + #/system rules) | Round 2 from your review: heading colour #273044; full type scale (34 roles); K / L / Cr units smaller and grey, "/ total" darker #6b7385; brighter coral attention wash, no line after the last row, G2 summary + table variant; breadcrumbs lighter with 20px to the title, back button on the page; white search; checkbox with tick (light blue gradient); dropdown expanded menu; form field system (C5) and request form (C6); Overview KPI card; white pills with coloured dot, Completed green, word list per colour; no line after last list row; new timeline; action column left-aligned; 2px corners on progress and segmented bars; flat bars (final); donut legend below; legend markers match the mark; ranked list in progress style; heatmap = Products table; AI stroke = the real diagonal; white buttons on AI fills; AI line purple to amber; pop-ups and drawers rebuilt with real content; toasts with Undo / Retry. No live page changed except the tag. | You |
| 761 | Design system | My calls inside round 2: heading #273044 exact shade; unit size 70%; checkbox gradient values; pill dot shades; pop-up shadow 0 12 32; toast timing 4 s. | Claude |
| 762 | Targets & Allocation · KPI AI note | Fixed the white column that showed behind the KPI AI note (the spotlight wrapper picked up the page background on Targets). | You |
| 762 | Design system (#/system) | Round 3 (user): A3 Data colour system (one primary blue #3d63b8, blue scale, splits, what each colour means), B3 header on one row, D10 stat tile and stat row, D11 table card (title inside, never a table framed in a card), E11 gauge, E12 split bar with key, F6 KPI AI note (2 lines, max 3, what and why). Sheet chart samples use the primary blue. Figma not updated: the Figma connector now signs in as another account without edit access. | You |
| 762 | Design system | My calls: primary #3d63b8 (from the progress gradient end) over #5b80d0; gauge 41 ticks with a navy expected-by-now tick; table card layout. | Claude |
| 763 | Targets & Allocation (user review) | KPI lines show pace for today in words. Reactivation runs about 78% of pace in the data, so some targets show behind (this also moves reactivation numbers on Sales Analytics). Ways to close the gap: system AI card, "by 30 Nov", one line each, gain as a small tag. Weekly bars and daily progression on one row. Sales target by week: 4 weeks with equal targets (month ÷ 4). Progress by: system dropdown, search at every level, most behind first, table card. Allocation gaps: short tags, one line, button on the right, fills the width. Allocated targets: city and dark store only, no cluster row or "% of cluster", no 115% note, table card. Target change requests: only waiting requests, Approver column, no status filter. White pills with a dot. | You |
| 763 | Incentives & Payouts (user review) | Three tabs: Overview (KPIs Earned · Active schemes · SEs earning · Earnings on hold, Needs your attention with payout disputes and requests, AI card, gate status as split bars per cohort, donut in data colours with the legend below, payouts table) · Schemes & drives (your drives, then all schemes) · SE earnings. Propose a drive sits beside Week / Month and opens one form (Save draft, Submit for approval). Payout rows open a pop-up of who was paid. "All drives" now shows every drive; empty state centred with the primary button. Drives table: status column, one money column, no View button. Schemes: no sticky status, round category pills. SE cards: bigger photo, name · store on one line, icon actions, one money bar, gate pills, no "Next" line. SE table: icon actions, gate pills, no milestone text. Same search and filters in both views. White pills with a dot. | You |
| 763 | Incentives & Payouts | My calls: the money bar is earned vs earned + next milestones ("₹X possible"); weekly payout split per SE estimated from last week's share; Allocated targets lost the SE level (feature CM-75 and the leave tag now need another home). | Claude |
| 764 | Targets & Incentives (finish) | Incentives: Needs your attention as summary strip + one table (disputes and requests, most urgent first); SE drawer in the system layout (fact tiles, then gates, schemes, settlement history in sub-cards); Completed and drafts follow the 4 states. Targets: dark-store rows in Allocated targets open each SE's share of the store target with the leave adjustment (CM-75, CM-83); the progress drawer uses fact tiles and the system AI fill. Both modules: v2 rules (6px pills, blue status shown as Neutral, cohort as a pill, one label style, one title style). | You |
| 765 | Reports & MIS (user review) | A report no longer opens as a dashboard-style page. View, a table row, an AI insight button and View report after generating all open a large pop-up showing the report as its PDF. Header: name, then period · geography · generated time. Below that: one summary paragraph, then plain print tables with thin rules (key figures, city and dark store, all dark stores or SEs). Status shows as a coloured word; no pills, bars, icons or cards. Footer: Download PDF (primary) and Download Excel. Close with the × only. Old report links open the same pop-up. | You |
| 765 | Reports & MIS | My calls: the document leaves out the Key insights and Recommended focus lists (not in your approved list; easy to add back as a plain list); the expand/collapse rows are gone, so all dark stores appear in their own table; the old report page code is kept but unreachable. | Claude |
| 766 | Reports & MIS (user review) | One Reports card with a Weekly / Monthly toggle. Each week ("Week 45 · 2–8 Nov 2026") or month is a collapsible group, newest open, with "Ready on · N reports" and Download all in its header. Rows show only the report, its geography, an On demand pill when it applies, and View / download. Search and a Report filter sit above the groups. Recent reports and Report history are removed (the groups are the history). Generate report moved to the title row; the Today / Week period buttons are removed from this page. | You |
| 766 | Collapsed sidebar (reference: ChatGPT rail) | 64px rail; 40px icon buttons on one centre line, 4px apart; thin dividers between groups; selected item a soft light-navy square; counts shown as a red dot; light tooltip with name and count on hover. | You |
| 766 | Clean-up (approved) | Removed 19 pop-ups and drawers that nothing opens (filters, acSgEdit, dsTgt, dsAtt, spInt, spAddCall, spNote, spHist, cxAudit, cxOppD, ixNote, cpxIv, orComplaintNew, vcCats, t2all, t3ng, pb3Mv, stHist, stReqM), the old Reports & MIS (#/reportsold) and the old report page code. | You |
| 766 | Clean-up | My calls: the other retired screens (old Command Centre, old Actions, VP views, old team pages) are still linked from live pages and the VP files replace core functions (page render, routing, sidebar list, header). They stay until each link is redirected. Kept brMorning / brEvening for the morning and evening review pop-ups. The tooltip, not the native title, now names sidebar items. | Claude |
| 767 | Reports & MIS (user) | Weekly reports and Monthly reports as two sections, one below the other, each with its newest group open. Report filter removed; search at the right end of each section's title row. Generate report sits just left of the filters. | You |
| 767 | Incentives & Payouts (user, 2nd review) | Needs your attention: Raised by and Amount get their own columns; Raised date removed (priority already shows urgency); priority pills show their state dot. Gate status by cohort back to the earlier card (counts per gate + stacked columns per cohort). Payouts: "Total for November" as a table footer with a dark rule, aligned to the columns. Drive cards: white, title and meta closer, no buttons (the card opens the drive), one state pill per card (On pace / Behind pace / Pending approval / Target met / Missed target). All schemes: title and tools on one row like All SEs. SE earnings: back to the earlier card (earned or at risk, gate pills, next step, Call and Nudge, no money bar); no line under the filters. Propose a drive sits just left of the filters. | You |
| 767 | Incentives & Payouts | My calls: the next-step line returns with the earlier SE card (you had asked to drop it on the newer card); the primary action left of the filters is a shared header slot (Reports and Incentives use it today, other pages follow in the rollout). | Claude |
| 768 | Orders & Service (comment) | Needs your attention cards: red dot before each title removed. | You |
| 769 | Collapsed sidebar (user) | Profile photo centred and clear of the bottom edge; the Switch view menu opens beside the rail at full width instead of squeezed inside it. | You |
| 769 | Reports & MIS (user) | Two AI performance insights instead of three. Generate report pop-up uses the agreed selected state: soft navy tint, light ring, navy text; radios white with a grey ring when off, light-blue with a navy dot when on (no dark fills). | You |
| 769 | Clean-up (user) | Old Command Centre and old Actions screens deleted: their routes and the 93 functions only they used. Links keep working: #/command opens Overview, #/actions opens Nudges. VP Dashboard untouched. | You |
| 769 | Infographics plan (user) | Donuts kept (one style, legend below). Ten infographics the first crawl missed added to the inventory: tick strip, stacked columns by cohort, funnel, bubble matrix, sparkline, day playback bar, segment bar, bar list with values, health by parameter, goal strip. | You |
| 770 | Priority pills (user) | One priority pill everywhere: the tinted pill (fill, border and word in the level’s colour, no dot), as on Nudges. Overview High and the Incentives attention table now use it. Status pills stay white with a dot. Figma Priority pill updated (Critical, High, Medium, Low, Mandate, Positive) and used in Needs your attention. | You |
| Figma | Design system (user) | Built as a full system in Figma: foundations (9 colour ramps 10–100, 77 semantic tokens, 30 text styles, spacing, radius, elevation), 18 component pages (42 component sets, 207 variants, 63 single components: buttons, form controls, dropdowns, pills, avatars, navigation, cards, tables, lists, feedback, overlays, 24 charts, AI) and 4 pattern pages. First-version pages moved to an Archive section, not deleted. | You |
| Figma | Design system (user) | Added: top bar, profile menu, notifications, date field and calendar, number field, file upload, context menu, popover, morning and evening review pop-ups, module components page (checklist, conversation, map with side panel, heatmap table). Contrast fixes: muted text #687083, neutral words Neutral 80, Danger button Red 70. Cover rewritten. | You |
| Figma | Design system (user correction) | Components brought back to the dashboard exactly as it renders (measured in the app): gradient buttons with shadow, small white light-blue button, filters 36 / radius 10, period switch 28 in a 36 track, sidebar 38/40 with radius 8/12, tabs 4 apart with an ink underline, gradient count pills, the Overview KPI card layout, table header #f7f8fb and 13px cells, pop-ups radius 20 with the app shadow and 17/600 title, drawers 640 / radius 12 / 18/500 title, page title 30, KPI value 30. I had restyled these; that was wrong. | Claude |
| Figma | Design system (match the app, part 2) | Checked the rest against the running app and matched: card titles 18/500; form labels 12/700 #333d55; selects radius 10; stat tiles white with border, 12/14 padding, 11.5/500 uppercase label; attention table names 14/500 and 20px summary numbers; table action buttons are the regular 32px secondary; AI card 16 padding, 15/600 title, see-through white inner cards, 13px #4a5470 text; avatars with initials on #eef2fa and a white gap before the cohort ring; Field activity gauge (44 round ticks, #5b80d0 / #a9c0ee / #e6ebf4, Geist 30/500). Added the Overview priority pill (tinted) as its own component. Kept the light toast you asked for, although the app's toast is still dark. | Claude |
| — | design-system-v2.md (user review round 4) | Consolidated system spec: 9 text styles and 3 text colours (one label style everywhere), 4 states (Success, Warning, Danger, Neutral) with only the words changing, one 6px pill, magnitude ramp topping at #3d63b8 (navy only for selected / you / today), change ramp replaced by state tints, 20 padding on all four sides, pop-up sections in sub-cards, light toast and tooltip, sidebar active item, one-sentence approval line, navy View All chevron. The Figma rebuild follows it. | You |
| — | component-inventory.md | 106 card and tile patterns found across 31 pages, grouped into 20 families (8 KPI cards, 9 attention cards, 6 split bars, 17 table cards…); 3 new families: item card, checklist card, conversation thread. | Claude |
| — | design-system-v2.md | My calls: 6px corners for every pill; reading of "the last second blue for the biggest cases" as the magnitude top step = #3d63b8. | Claude |
| — | design-audit.md + tools/audit.js | Page-by-page audit of all 38 pages and tabs (551 hits, 37 pages with problems) plus your Targets review as tasks. | Claude |
| — | tools/check.js | Images off, pause between pages, and a page counts as touched only above 1% of its lines (some pages drift a few lines between runs). | Claude |
| — | tools/check.js | Clock and random numbers pinned and a longer settle wait, so two runs of the same code always match. | Claude |
| — | Figma | New file "Partnr CM dashboard · Design system" (Product Team): tokens, 11 text styles, components and pages A to I, with orange "Code today" notes where the app differs from the rule. Pop-up corners 8px and drawer paddings for pop-ups are marked as my proposal. | Claude |
| — | tools/check.js | New checker: opens all 38 pages and tabs in headless Chrome, tests them against the system, lists pages touched and new problems since the baseline. Report in tools/check-report.md. | Claude |

## Earlier changes found on 30 Nov (not logged at the time)

| Date | Page | Change | Who |
|---|---|---|---|
| 18 Nov | My Team · All SEs | Row padding set to 14px (standard is 12px). | Claude |
| 24 Nov | My Team · All SEs | Target moved under the value, to fit the new columns. | Claude |

### Figma · charts matched to the app (1 Dec)
- All 17 progress/funnel/ranked bars: app gradients (blue #9db7ec→#3d63b8, orange #f9cfa6→#efa266, green #a3dcc0→#5cb88e), track #edf1f7, radius 4; funnel bars 20→10px.
- Line, Area, Sparkline: navy #163a7f line 2.25 with white-ringed dots, navy fade area 22%→0, dashed #5b80d0 target, gridlines #eef1f6 / baseline #dfe4ec.
- Target vs achieved + Chart card (page 16): side-by-side 30px columns (target #e6e9ef, achieved in state colour), 4px top corners, weeks not started hatched, ₹ axis.
- Stacked columns: app SE-assisted colours #163a7f / #5b80d0 / #a9c0ee.

### Figma · tinted status pills, new stat tiles (1 Dec, user request)
- Status Pill (56:20): tinted like the priority pill (soft tone background, tone border, tone text); dot kept in the tone colour so status still reads apart from priority. Replaces the earlier "status pills stay white with a dot" decision.
- Stat tile → variant set (83:339), Tone = Neutral / Success / Warning / Danger: uppercase label, tinted 28px icon chip in the tone, Geist 26 value with muted "/ total", one-line meta. My call: tone colours only the chip; the number stays ink.
- Fact tile (58:106): soft grey inset card, 12/500 label, Geist 20 value, optional change line (Show change boolean). My call: added the change line.
- App not changed yet.

### App v771 (staged as pub66, publish blocked by daily limit) · 1 Dec, user: "apply to app"
- Status pills (`.badge` pos/warn/gold/crit/neutral, Products `.pb3-tag`) tinted everywhere, dot kept in tone colour. Counts (`.badge.dark`) and AI badges untouched.
- Incentives gate tiles (`.in2-gt`) rebuilt as the system stat tile: label + tinted icon chip, Geist 26 value "/ total", meta "N% of eligible SEs". My call: meta wording.
- Drawer fact tiles (`.in2-ft`, `.tg3-mk2`): hairline, 12/500 label, Geist 20 value. Change line not added (no data in the drawers).

### Figma · 1 Dec, user notes
- Donut legend on one line (Legend row 87:136).
- One bar rule: every bar 8px tall, 4px radius (progress, bullet, split, ranked, funnel, day playback, map legend, card bars).
- Ranked row rebuilt as a list row: rank in 22px grey chip, name 14/500, 8px bar, value Geist 13 right-aligned, hairline below.

### App v772 (staged as pub67, publish blocked by daily limit) · 2 Dec, user: "make the design system changes in the background"
**Checker (`tools/check.js`)** updated to the Figma values: buttons 32, filters and search 36, segmented 28 or 36; status pills must use the system tints with radius 6 (was: white pill).
**Overview**
- Field activity tiles (Visits, Calls, Orders) are now the system stat tile: label, tinted chip (≥95% green, ≥80% amber, else red), Geist value "/ planned", meta "N% of plan". My call: chip thresholds and the meta wording.
- Customer base legend on one line: labels shortened to "Yesterday / Earlier / Never". My call: shorter words.
- Team health and Customer base split bars 8px tall, 4px radius, 2px gaps (were 12px).
- Delta chips (`c5-pill`) use the system pill tints, radius 6 (were fully rounded).
**My Team**
- Territory summary bars and attendance visit bars 8px / 4px radius (were 6px, fully rounded).
- Status and priority pills radius 6; Compare priority pill uses the system critical / warning tints.
**Not done yet (needs your call)**: Overview gauge ticks, number-led KPI subtexts, header on one row; My Team leaderboard and coaching tables inside a card, SE ID under the name, Territory filter side, AI "why" text.

### App v773 (staged as pub68, publish blocked by daily limit) · 2 Dec, remaining Overview and My Team items
**Overview**
- Greeting, City / Dark store filters and period toggle on one row (≥1100px).
- Gauge done-ticks one blue (#5b80d0); the fading lighter ticks are gone.
- KPI cards: pace line is words first, "On pace · 98%" / "Behind pace · 91%" (was "98% of target"). My call: wording; "of target" is in the card's hover.
**My Team**
- Leaderboard name cell: SE ID removed (tenure and customers stay; ID is in the SE page).
- Leaderboard, Coaching list and Territory performance: no inner frame around the table (title + table in one container).
- Territory performance controls were already at the right end: no change.
- "What the numbers say" already states causes: no change (my call, tell me if you want it shorter).
- Subtexts on My Team KPI cards ("45 working", "8 far behind") not changed: they are already words after the number; waiting for your wording.

### App v774 (not staged yet) · 2 Dec, user: "redesign this section" (picture of Month outlook, Sales Analytics)
- Month outlook rebuilt: three stat tiles on one row (Month-end at this pace, Needed a day, Month target), one grey "Main drag" line, then the chart on the left and "Where to recover" on the right as compact rows (name, one subtext line, ₹ right, small View button). The empty area under the chart is gone.
- My call: the third tile "Month target" (it filled the row and the target is useful beside the pace); button label shortened to "View".

### App v775 (staged as pub69, publish blocked by daily limit) · 2 Dec, features approved in chat ("Yes, start")
- **Nudges › Escalations tab (CM-58):** Open / Escalated to VP / Resolved, filter segment with counts, "Escalate to VP" with a required note, Resolve. No timers (user): an open case past its time just carries an "Overdue" tag. Sample cases are seeded. My call: 8 sample cases, filter segment inside the card header.
- **Retail GMV (CM-74):** every "Total GMV" label (53 places, live modules, VP files untouched) now reads "Retail GMV". The ≤₹50k rule is backend (user).
- **Overview › Needs your attention (CM-06, CM-09):** location fixes and new-shop requests now always show (5th and 6th rows; the top 4 stay by priority). Labels: "location fixes and data corrections", "new-shop requests". My call: the new-shop row links without the "mine" filter because those requests sit with the SE until the CM approves.
- **Overview › month-end projection (CM-60):** four small cards under the KPI cards: projected month-end value, pace tag (On pace / Slightly behind / Behind) and % of target. My call: one card per KPI, aligned to the KPI cards above.
- **Header demo switch (CM-01):** a small "Morning | Evening" switch next to the refresh button opens the briefing pop-ups.
- **Side nav (CM-29):** Live Tracking listed under Field operations.
- **Month outlook** redesign (v774) staged with this publish.
- **Still to build:** Focus day on Beat Plans (CM-23), fair-workday card and gate list (CM-76), leave label (CM-83), Compare A vs B (CM-93), gross margin tile (CM-81), call-assist section (CM-86), rule-based summary fallback (CM-73), Customer book columns + lifecycle cards (CM-68), lapsing filter and organic list (CM-38), SE persona (CM-87), orders-likely-missed tile (CM-90), Earnings composition full width.

### App v776 (staged as pub70, publish blocked by daily limit) · 2 Dec, "Build all the approved features"
- **Compare A vs B (CM-93):** Sales Analytics › Comparisons tab. "Two places" (each side a cluster, city, dark store or SE) or "Two periods" (current filters); Swap button; table of 9 KPIs (Retail GMV, Partnr GMV, orders, unique and new customers, target achievement, visits, visit-to-order rate, GMV per SE) with A, B, difference in ₹ and %, and paired 8px bars. My call: a "Period" dropdown for the places mode; difference is A minus B.
- **Gross margin (CM-81):** Sales Analytics › Business overview, card with "Tracked only, not a target", 3 tiles (margin ₹, rate, Partnr brand 14% vs others 7%), Dark store / SE switch and Today / Week / MTD. My call: the margin rates are sample figures.
- **Fair workdays (CM-76):** Targets › Progress card (Compliant / At risk / Below the gate, month strip of the share of SEs with a fair day, uses the settings: 8 orders, gate 60%); Incentives card "Below the fair-workday gate" with fair days, share, gate and payout cut. My call: gate comes from settings (60%), not the spec's 80%.
- **Adjusted for leave (CM-83):** label and note in the Targets fair-workday card when SEs are on leave.
- **Call assist (CM-86):** section inside call details: pre-call brief opened, next-call suggestion accepted, prompts shown with time, type and Used / Not used. Sample data.
- **Rule-based summary (CM-73):** about 1 in 6 calls show "Rule-based summary" (keywords, SE notes, outcome) with a line saying the AI summary wasn't available; neutral card, not the AI card.
- **Customer book (CM-68, CM-38):** Customers & Opportunities table gets GMV (90 days), GMV (MTD), Orders, Visits (30 days) and a Key customer tag (top 10% by monthly GMV). SE Customer book gets GMV (MTD) and Visits (30 days) and a new "Organic customers" card (view only, phone masked, Call button).
- **Orders likely missed (CM-90):** fifth KPI tile on Visits & Calls with the count and ₹ at risk.
- **Focus day (CM-23):** "Set focus day" button on Beat Plans (opens the same pop-up as Products).
- **Earnings composition:** legend rows now carry the ₹ and the share, so the card has no blank area.
- **Already built (found while checking, nothing added):** SE persona and health score (CM-87), warranty claims queue (CM-85, in Orders & Service), call SOP checklist (CM-84), lifecycle status cards (CM-68), mechanic reassignment with suggested SE (CM-39).

### App v777 · 3 Dec, "next two modules": Beat Plans & Field and Visits & Calls · design system
**Beat Plans & Field**
- Status pills on the SE cards (`bx-st`: Not checked in, Idle, On schedule…) are radius 6 in the system tints (were fully rounded).
- Progress bars on the SE cards 8px / 4px radius (were 6px); the bar now stops before the Call and Nudge icons instead of running under them.
- "Plans generated today": the card now sits at the top and fills its cell (it was floating in the middle with empty space); split bar 8px / 4px; the legend became four small stat tiles (In progress, Completed, Not started, Off today). My call: tiles instead of a legend; "Not scheduled · leave / weekly off" shortened to "Off today" (the detail stays in the hover).
**Visits & Calls**
- Status pills and tags (`vc-pill`, `vc-tag`) radius 6 in the system tints (were fully rounded).
- Products-pitched bars radius 4 (were fully rounded).
- No inner frame around the tables inside cards.
**Not changed (needs your call):** number-led KPI sub-lines on both pages, filters on a second row under the title, the Beat plan calendar button position.
**VP Sales review (read-only):** `vp-business-review-3dec.html`. No VP file was changed.

### App v778 · 3 Dec, user: "everything is messed up" (picture of Overview Field activity + Needs your attention)
- Cause: the 6th row in Needs your attention (location fixes, new-shop requests) made the card taller, so Field activity stretched and left a gap under the gauge; the MTD tile values wrapped; the "Need you" numbers had no left padding.
- Fix: the gauge is centred in the free space, table rows 10px tighter, "Need you" column padded, field-activity tile values on one line (21px value, 12.5px total).

### App v779 · 3 Dec, user: "month end pace should not be below the KPIs, only in a pop-up"
- The four month-end pace cards under the KPI cards are removed from Overview. The month-end line stays in the pop-up note that opens when a KPI card is clicked ("At this pace the month ends at X% of target" / "The month is still on course"). My call: no new pop-up built; it uses the existing KPI note. The Month outlook card in Sales Analytics is unchanged.

### App v780 · 3 Dec, user: "still not fixed" (Overview Field activity + Needs your attention)
- Real cause: a spacing rule (`spacing.css`, `table.sp-tbl`) forced 18px padding on every row, so my first fix never applied and the rows stayed 81px tall. Overridden for this table: rows 61px, both cards 570px (were 690px), all six rows visible, no gap under the gauge.

### App v781 · 3 Dec, user: gauge gap, scrollable attention list, centred numbers, conversion size (Overview)
- Needs your attention: the table scrolls inside the card (fixed header); the cards are the same height, so about 4.5 rows show with the 5th peeking; the "Need you" numbers are centred under their header.
- Field activity: the gap between the gauge and the Visits / Calls / Orders tiles is about 30px (was about 120px).
- Conversion uses the same sizes as the tiles above it: 12px uppercase label, 21px Geist value, 12.5px words. My call: kept it as a full-width row under the three tiles instead of a fourth tile (too narrow).

### App v782 · 3 Dec, user: "exactly four" (Overview Needs your attention)
- The list shows exactly four rows (header + 4 rows = 284px) and scrolls for the rest. Field activity was shortened to match (gauge 200px wide, tighter tiles and Conversion row) so both cards are 497px (were 527px) and stay level.

### App v783 · 3 Dec, user: "we can keep 5" (Overview Needs your attention)
- Five rows in view (header + 5 x 61.6px = 346px), the sixth by scrolling; both cards 510px and level.

### App v784 · 3 Dec, user: "table corner radius does not match on the bottom" (Overview Needs your attention)
- The scroll box now owns the border and the 8px corners and clips the table, so the top and bottom corners match; the table and its header cells have no radius of their own. Checked by computed styles only (the browser pane was collapsed, no screenshot).

### App v785 · 3 Dec, user: "unify spacing" and "this card component also has spacing issues" (Overview)
- Spacing: the page already has one rule (A8, 1 Dec): 24px between sections, 16px between cards side by side, and a script (`mod-spacing.js`) enforces it after every render. So the "unify to 16" idea was dropped: that rule is the system. The only real deviation was the header (10px under the subtitle); it is now 24px.
- Visits / Calls / Orders tile: the label and the chip share one centre line (the label sat lower), padding 12 × 14 as the system says, 14px from the header to the value, 4px from the value to the words.
- Not changed (same component elsewhere, your call): the Incentives gate tiles use the same stat tile and have the same misalignment.

### App v786 · 3 Dec, user: more space between the number and the words (Visits / Calls / Orders tile)
- 8px between the value and "% of plan" (was 4px).

### App v787 · 3 Dec, user: lines after the last row, two ring colours
- No line after the last row: every table's last row and the list rows (Top selling products, Month outlook recover rows, follow-ups, call-detail rows, SE cards, customer cards…) lose their bottom border on the CM pages (VP pages untouched). Checked: 0 last-row borders on Overview, My Team, Beat, Visits & Calls, Sales Analytics, Incentives, Targets, Nudges.
- Top earners photos: one ring (the rank colour: gold, silver, bronze); the second cohort-coloured ring is removed.

### App v788 · 3 Dec, user: action buttons clash with the divider line, check every table
- Action columns (My Team All SEs, Overview attention table, Open pool, Nudges lists, Incentives gate failures, any cell whose only content is buttons): padding 16px both sides, buttons centred, header centred. Measured gap left = gap right on My Team (16/16), Overview (22/21), Open pool (16/16 and 30/30), Nudges (16/16), Incentives (38/38). VP pages untouched.

### App v789 · 3 Dec, user: "do them" (My Team, the three open design-system items)
- KPI sub-lines words first: "Working · 45", "Not checked in · 3", "Far behind · 8", "Critical · 8" (were "45 working", "3 not checked in", "8 far behind", "8 critical").
- Header on one row: title, City / Dark store filters and the period buttons share the title row (≥1100px), as on Overview. Only My Team for now; the other pages still have two rows.
- "What the numbers say" now says why in the first sentence: "Sales are well behind … mostly because 45 of 48 SEs are not winning back lapsed customers." then two short lines (main drag, trend). Was four lines with a generic "most SEs".

### App v790 · 3 Dec, user: fewer numbers on the Overview KPI cards
- The pace percentage is removed from the four KPI cards: the line is the pace word ("On pace" / "Behind pace") and the change vs the comparison period. Red (down) changes now carry a minus sign like green ones carry a plus: "+1.0%", "−8.2%".
- Not done yet (needs your go-ahead): bring the Action Centre back (see the answer in chat).

### App v791 · 3 Dec, user: "Yes, revive it" (Action Centre)
- The Action Centre page is back (#/actions). It was restored from the 1 Dec backup (the page and render code removed in the v769 clean-up), with the later changes kept (new-shop / location labels, one nudge composer).
- Redirect #/actions → Nudges removed; Action Centre is in the side nav again (badge = the same total as Overview › Needs your attention); the bell in the header opens it; Overview "View All" and every row link open it with the right filter (kind, owner).
- Escalations moved here from Nudges: an "Escalations" button in the Action Centre header opens the list (#/actions?esc=1: open, escalated to VP, resolved, Escalate to VP with a note). Nudges is back to Today and Rules & parameters.
- Smoke: 140 routes, no errors.
- My call: the page is the pre-clean-up design; it has not had the design-system pass (spacing, pills, tile styles, header) yet.

### App v792 · 3 Dec, artifact comment: "remove the tag" (Gross margin)
- The "Tracked only, not a target" tag is removed from the Gross margin card in Sales Analytics. The rule itself (gross margin is shown to the CM and VP, never an SE target) stays in the spec; it is just not printed on the card.

### App v793 · 3 Dec, user: Month outlook, Gross margin, briefing, Field operations
- **Month outlook:** the labels on the chart (Today, At this pace, Target) show on hover only; the chart is wider (no label column on the right). "Where to recover" is an AI card (sparkle, AI background, a one-line lead) the same height as the chart.
- **Gross margin:** the two thin lines at the top right were the Dark store / SE and Today / Week / MTD switches, which the split-bar styling had turned into lines (the class `gm-seg` is also a split-bar class). Renamed, they show as proper 32px switches.
- **Morning briefing:** "Suggested Focus for Today" sits on the AI background, with the sparkle in its title.
- **Field operations module (Beat Plans & Field, Visits & Calls, Live Tracking, Customers & Opportunities, Communications, My Team):** title, actions, filters and period on one row (≥1100px); status pills radius 6 in all six; Live Tracking gets the Beat pills and 8px / 4px bars; no inner frame around the Customers tables. Communications was already clean.
- Smoke: 140 routes, no errors. `mod-vp8.js` (VP design-system pass by another session) is NOT included in this publish.

### App v794 · 3 Dec, artifact comment: "REMOVE" (Action Centre › Escalations link)
- The "Escalations" button is removed from the Action Centre header. The escalations list itself still exists at #/actions?esc=1 but nothing links to it now.

### App v795 · 3 Dec, user: Action Centre legend, table, status column
- Open items bar: the Critical / High / Medium / Low legend row is gone; each segment shows its name, count and share on hover (they keep their % inside).
- Table: 10 rows per page (was 25); the footer (Items per page, range, pager) is no longer clipped at both edges.
- Status column removed on every tab. Items that wait on someone else say so under the issue ("Awaiting response · Ankit Rawat"); items that need the CM carry no label (that is the default). 
- My call: no separate "escalated" marker yet; items assigned to others appear as the "Awaiting response" tag.

### App v791 · 3 Dec, user: fix and apply the full design system to VP Sales › Sales & Business Analytics (data and content unchanged; VP files edited on the user's explicit request)
**Bugs:** the 287px arrow on risk and opportunity detail pages (now 13px); "−0%" shows as 0%; the revenue chart's last axis label is now 30 Nov; period buttons only appear on the tabs that use them (Revenue, Brands); Territories, Customers, Order health and Opportunities show a scope line instead ("All India · Month to date"); Opportunities sorting works (it was already sorted by its key; the new table adds Priority and Due, which sort too).
**Header (VP view):** the bell opens the VP Action Centre (#/vpactions) with its count; the messages icon opens VP Communications; the broadcast icon opens the VP new-broadcast form; the Morning | Evening switch is hidden (it opens CM briefings). My call: no VP briefing exists, so the switch is hidden rather than redirected.
**Consistency:** one cluster order everywhere (lowest pace first; the "Where the gap comes from" list stays ranked by gap size); rows that open something show a chevron and a hover tint; every cluster row opens that cluster in Territories (Revenue, Customers, Order health); CM names open the CM profile; one unit per column in the Territories table (₹ L or ₹ Cr).
**Notes:** every "prototype / sample / live data" footnote removed from the six tabs and the detail pages; the Customers note sentence about red highlights removed (nothing was highlighted).
**Opportunities & risks:** new columns Priority (the risk's own priority; opportunities: first High, others Medium: my call), Due (in N days, derived: my call), Status and inline actions Assign and Request plan; the long "how it is estimated" text is now a tooltip.
**Pitch funnel:** moved to CM & Team Performance as "Pitching by CM".
**Design system:** bars 8px / 4px; pills radius 6 in the system tints; no frame around tables in cards; Customers and Brands tiles in the stat-tile style (no icon chip: the tiles carry none); heat table without cell fills (arrows and numbers carry the change); "What changed vs last month" is three stat tiles (GMV, Orders, Average order value) instead of three charts with three y-axes; no line after the last row.
**Not done:** the colour-only status on the map and the map legend position (map height capped at 440px only); a VP briefing page.

### App v796 · 3 Dec, user: nudge cards, KPI colours, Team health / Customer base, approver column
- Nudges › Needs your nudge: 3 rows in view in each card, 5 in "No work for 4 hours" (more scroll inside the card, with the "N more" hint).
- Overview KPI cards: one green (#0b7a47) and one red (#b42318) for the pace word and the change (they used two shades each).
- Team health and Customer base: identical vertical rhythm (hero 68px, bar 129px, caption/legend 159px, table 205px from the card top); both tables line up. Team health: the On track / Recoverable / At risk legend is now hover only (on the bar), with one caption line ("6 new SEs not scored yet") in its place; Customer base keeps its legend (the labels need words).
- Action Centre: the "Awaiting response · name" tag is removed; an Approver column shows the person by name ("You" for the CM's own), only when the tab has some items with someone else.
- Hover-legend rule: the only other legend that sat next to a split bar was Team health; the rest already have none.

### App v797 · 3 Dec, user: "Apply the design system to the Action Centre"
- Header: title, Quick Actions, City / Dark store filters and the period on one row.
- Open items card: the severity bar is 8px tall with 4px corners and 2px gaps, no text inside (name, count and share on hover); the number is Geist 600 30px; the four category cards use Geist 600 30px too.
- Priority tags (Critical, High…): radius 6 in the system tints with the tone dot (they were fully rounded, own colours). Same tags in the category cards.
- Table: no inner frame; no line after the last row; Action button centred (earlier changes kept).
- Already right and untouched: cards 8px with hairline, tabs, count pills, filter buttons 36px, "Handled by the system" strip.
- Not changed (needs your call): the mix of tile styles between the Open items card (label + chip + number) and the four category cards (title + chip + number + tags); both are the system KPI tile, only the tag row differs.

### App v798 · 3 Dec, user: "the hover is not working for the progress bar" (Action Centre)
- Cause: the tooltip rule was written with the pseudo-element in the middle of the selector (`:hover::after:not(#a)`), which browsers reject, so the whole rule was dropped. Rewritten as `:not(#a):not(#b):hover::after`; tested with a real hover: the dark label "Medium · 73 (39%)" shows above the segment.

### App v799 · 3 Dec, user: "i asked you to add 3 in each, and 5 in 4 hours, like the way it was, 2 more types" (Nudges › Needs your nudge)
- I misread the first time (I had changed how many rows show). It is more sample cases: every card has 3 SEs, "No work for 4 hours" has 5, and six reasons show instead of four: Absent 3+ days, No work for 4 hours, Check-in not done, Reminders not opened, Incentive gate still locked (new), Short visits (new).
- Sample data: a few SEs get sample activity so the cards are consistent (idle since 4+ hours for the extra "no work" SE, 7 short visits for the extra "short visits" SE); the sets never overlap. The Nudges badge in the nav is now 19 (was 10).
- The row limit I added earlier (3 in view, 5 for No work) stays: more than that scrolls inside the card.

### App v800 · 3 Dec, user: "we are not sending them on WhatsApp, it's inside our platform only" (Nudges)
- The WhatsApp column (Sent / Delivered / Read / Failed → SMS) is removed from the nudge log. The log now has: Time, SE, Nudge, Priority, Sent by, SE response, Issue, Escalation.
- Wording in the Nudges screens: "Sent on WhatsApp" became "Sent in the SE app" (Send a nudge pop-up, Nudge many pop-up, the SE drawer note, the toasts); "WhatsApp template" became "message".
- Note: this reverses the 24 Nov request for WhatsApp delivery status in the log. The feature list (CM-62, and its dependency on the WhatsApp Business API) still describes WhatsApp sending; that is now a deviation to confirm with the client. WhatsApp is still mentioned in the Action Centre (about 20 places, e.g. the template composer), My Team (7), Communications (1) and Visits (1): not changed.

### App v801 · 3 Dec, user: Nudges › Rules & parameters tables
- The parameter name has no sub text ("Fixed when check-in recorded…"); the text stays as a hover on the name.
- The tables scroll sideways inside their card (minimum width 1120px) instead of squeezing the columns; the Edit button column stays reachable. Measured at 1100px wide: table 1120px, box 758px, scrolls the full 362px.

### App v802 · 3 Dec, user: "earlier was so much better" (Action Centre Open items bar)
- The Open items bar goes back to the tall labelled bar: 28px, 6px corners, 2px gaps, the % inside each segment, names and counts on hover. The 8px / 4px thin bar stays the rule for progress bars (one fill against a target); this bar is a labelled distribution bar, so it is a different component. The tiny Critical segment (1%) has no % inside.

### App v803 · 3 Dec, user: "percentage in the bar also, and on hover critical / high / low priority"
- Open items bar: the % shows inside each segment (22%, 39%, 38%); the hover label now says the priority in full: "High priority · 42 items (22%)", "Critical priority · 2 items (1%)". The Critical segment (1%) is too narrow for text, so it has the hover only.

### App v804 · 3 Dec, user: "is the table like this in the design system? aren't there side borders?" (Action Centre)
- The design system has two table rules: §6.26 (18 Nov) a hairline 1px box with 8px corners around the table; D11 (1 Dec, newer) the white card is the table's container and the table is full-bleed, never framed inside the card. D11 is the one followed.
- The Action Centre table was neither framed nor full-bleed (the frame was removed but the table kept the card's 20px padding). Now full-bleed: the header band and row lines run to the card edges; text keeps 20px at the start; the footer has 28px. Measured: header 281–1419 inside a card of 280–1420.
- Not done: the same half-way state exists on the other pages where I removed the inner frame (My Team, Customers, Incentives…).

### App v805 · 3 Dec, user: row heights differ between the Action Centre tabs
- Cause (not an interaction glitch): the row height follows the cell with the most lines. Three tabs had 2-line cells (75px). On Issues & escalations about a third of the rows had a third line in the Issue cell ("the system already…"), which made those rows 94px; the Received column adds a second line only when an item is overdue.
- Fix: the third line moved into a hover on the issue (title); issue reason cut to one line with an ellipsis; rows fixed at 75px. Measured: 75px on all four tabs, 10 rows each.

### App v806 · 3 Dec, user: tile icons, last card's bottom border (Overview)
- Visits / Calls / Orders tiles: the chip icons are now a pin, a phone and a cart (they were the status icons: warning / check); the chip colour still shows the status (green, amber, red).
- Last Live campaigns card was missing its bottom border. Cause: my "no line after the last row" rule (v787) also matched the last card of three lists of cards: Live campaigns, the SE cards on Beat Plans and Live Tracking, and the opportunity cards on Customers. Those are cards, not rows, so they are removed from the rule; rows and tables keep it. Checked: all five campaign cards have 1px on every side.
- Lesson kept in memory notes: the no-last-line rule is for rows, never for bordered cards.

### App v807 · 3 Dec, user: "didn't we decide more than 3 will be collapsed, like earlier" (Nudges › Needs your nudge)
- Every card shows 3 rows; more than 3 are collapsed behind "N more" and scroll inside the card. "No work for 4 hours" has 5 sample SEs, so it shows 3 with "2 more". (My earlier reading of "5 in 4 hours" as five visible rows was wrong: the 5 is sample data.)

### App v808 · 3 Dec, user: "revert to the hairline-framed reference table: action centre tables"
- The Action Centre table is back to the reference table (design system §6.26, as My Team cohort composition): a 1px hairline frame with 8px corners around the header and rows, inside the card's padding; title and filters above, footer below; rows stay 75px; no line after the last row. The edge-to-edge version from v799 is removed.
- Only the Action Centre had the edge-to-edge look; no other table was changed.

## 4 Dec · Beat Plans · plans-generated strip and execution toolbar (picture feedback)
- "Plans generated today": back to the 1 Dec look: one full-width progress bar with a plain inline key (dot + label), no boxed 2 × 2 number tiles. Removed my 3 Dec box rules.
- Today's beat execution toolbar: the Map / List switch is the last control, after every filter, at any width (page filters now join the toolbar row instead of wrapping in their own box).
- **My calls:** I removed the numbers from the key to match "only the progress bar"; the 45 / 45 headline and the % stay.

## 4 Dec · Picture feedback: filters, bar charts, pop-up switches, empty space (global where noted)
- Beat plan results: the SE filters (Performance band, Cohort, Attendance) no longer sit on the title row of the half-width Top SEs card; with only half-width SE cards on a page they go in one right-aligned row above them (mod-controls).
- Territories (results): the Sales / Orders / New customers / Partnr GMV switch and the City / Dark store switch share one header row.
- **One bar-chart style (capsule bars, blues only):** Fair workdays is now a day-by-day capsule chart, each day split into SEs with a fair day and those without (blues; no green / amber / red, no gate line); Incentives Gate status by cohort uses the same bars in three blues with the key below. New checker rule E1 flags non-blue chart fills (Daily sales by category excepted).
- Pop-up switches (Set focus type, Push, Local incentive) hug their labels, never end to end.
- Beat plan pop-up dates: 500 weight, 14px, no wrapping.
- Today's beat execution opens as the table (map one switch away), like every other list.
- Sales by territory: 16px between title row, AI line and table.
- AI insight cards share the full width whatever their number (reports, customers).
- Partnr by dark store / SE: the list fills the card whether or not the AI line is there; the AI line wraps instead of cutting off.
- Toolbars: All products (Products) and All visits / All calls (Visits & Calls) keep search and filters on one row at the right end. New checker rule C4 flags a toolbar wrapped onto two rows.
- **My calls:** the stat-tile numbers (green / amber / red status text) on Fair workdays and Gate status are left as they are; the Daily sales chart keeps its category colours because it splits by product category.

## 4 Dec · Chart components (user: "every infographic a component or a variation of one") (not yet published)
- New `js/mod-charts.js`: C1 capsule bars (one measure, stacked, grouped), C2 share bar, C3 ranked rows, chart key; one blue palette (`P.PAL`). `P.ch.bars` (the old SVG bars) now draws with C1, so every old caller follows it.
- Rebuilt on the components: Products Daily sales (Category mix / Brand mix with share bar + ranked rows), Category Pulse, Overview What's selling, Targets Sales target by week (grouped, hatched target) and Fair workdays, Incentives Gate status, Beat results charts, Orders analysis charts, Sales Analytics and SE profile bars.
- Changes you will see: no green / orange / red bars; Products charts use blues (Partnr first step of the ramp); the Daily sales key and Brand mix key show names only; Targets bars no longer coloured by pace (pace is in the hover); Fair workdays x-axis reads 1 Nov, 2, 3 …
- Documented in design-system.md §12 and sheet blocks E2, E3, E4, E9.
- **My calls:** blue ramp order (largest part darkest); "Other" is grey `#d9dee7`; grouped bars are 18px each. Not yet moved to the components: donuts, gauge, line charts, progress bars, heatmaps (not bar charts).

## 4 Dec · Donut and line components (follow-up to the chart components) (not yet published)
- `P.donut` (C4): one donut and one ring; `P.ch.donut` calls it. Rebuilt on it: Earnings composition (Incentives), Order sources and the two Visit / Call conversion rings (Sales drivers), Cancellation reasons (Orders).
- `P.line` is the named alias of the one line chart (L1); the campaign and Command Centre line charts stay as variants on the same frame (not rewritten, to avoid changing their behaviour).
- Fix: Sales drivers › Beat plan effectiveness bar rendered as an empty card (a generic card rule caught its `.cv` class; renamed `.sa-cvc`).
- **My calls:** donut size 184 on Incentives, 96 for rings; gauge, heatmaps and progress bars were already one implementation each and are documented, not rebuilt.

## 4 Dec · Type scale, header order, Customer movement, SEs label (published v827)
- One type scale (design-system §12.2): 30 text sizes reduced to 14 allowed steps, enforced at runtime by `js/mod-typescale.js`.
- Incentives header: Propose a drive, City, Dark store, then Week / Month (the CTA was between the period switch and the filters).
- Sales drivers › Customer movement: share-bar component, blues only, tiles fill the card (no empty band); Products pitched uses the share bar with a names-only key.
- "SEs" in labels keeps its spaces in flex rows (no more "TOTALSEs", "SEsON SCHEDULE") and never changes the style of the surrounding text.
- Customer base (Overview) in blues; IDs removed from customer and dispute rows; table headers and search / filter shape unified; Visits "Mechanic" → "Customer".
- **Retracted from the 4 Dec review:** the breadcrumb / sidebar "Settings" item (it was an artefact of jumping between pages by address; real click paths are correct), and the wide tables (fine at 1920 px). Status-colour charts approved on 23 Nov (Campaigns by status, Team health) are left as the user set them.
- **Not done:** Figma chart components (the file is read-only for this connection), pre-filled forms, VP internal-note removal and the 15 placeholder VP screens, list-to-table conversions.

## 4 Dec · VP Business module: AI insights with a reason and infographics from the components (not yet published)
- New `js/mod-vp14.js` layer on the Business pages: Sales & Business Analytics (Territories, Customers, Brands & categories, Opportunities & risks), CM & Team Performance, SEs, Customers, Orders. Each gets an AI strip (what is happening, WHY, and the action: Ask the CM / open the cluster) and 1 to 2 cards built from the chart components (capsule bars, stacked bars, share bar, ranked rows, donut).
- The reason is topic specific: only drivers where the cluster is at least 5% worse than India count (visits done, check-in, orders per SE, new customers per SE, at-risk share, Partnr pitch rate, SE health, CM flags acted); otherwise a fact about its target or customer load.
- Table pattern: tables on VP pages now also get the white card and hairline frame (the normalisers were skipping VP routes).
- Audit (answer to "have we incorporated AI insights throughout the VP dashboard?"): 17 of 36 pages and tabs had one; Business pages missing: Territories, Customers, Brands, Opportunities, SEs, Customers, Orders. Still missing: Targets overview / setting / allocation / schemes, Action Centre, Reports, Communications, Nudges, Field health, SE detail.
- **My calls:** the Ask CM button reuses the existing nudge pop-up; "Where the shortfall sits" lists only clusters forecast to miss target.

## 7 Dec · CM & Team Performance rebuilt (user review of the page) (published v871)
- New `js/mod-vpteam.js` replaces the page render; `mod-vpses.js` exports its SE tables; `mod-vp18.js` fixes the Field activity Table switch (the click was never stored).
- Layout: KPIs → AI strip → tabs (Overview, CMs, SEs, Field activity). The Today / Week / Month switch drives every section ("month so far" no longer the only view).
- KPIs now cover performance and CM follow-through, not only attendance: CMs on pace, SEs on pace, SEs working now, Team health, Flags followed up.
- Overview: "What needs you, by category" (CMs | SEs, counts with a Review link); CMs against target | SEs by pace; Team health score (one score, parameters in a pop-up) | Absence and idle time (was "Not working, by how long", now filled with bars and the CM with most); Top SEs | SEs furthest behind, each with an AI line.
- CMs tab: CMs needing you; a bare pace chart with every CM listed below it (click to highlight); Team health by CM | How CMs run their teams; All CMs table to the DS (Team health shows score + at-risk count instead of the status-coloured bar).
- SEs tab: SEs needing you (category chips, Nudge CM); SEs on pace for each target | Cohorts; New SEs getting up to speed (was "New-hire ramp", with a one-line explanation); All SEs / Needs attention table.
- Field activity: zoomable map fitted to the SEs (like the CM customer map), status counts and clusters on the right, clicking a cluster zooms to its cities; Table switch works.
- **My calls:** Today / Week figures are seeded variations of the month-to-date pace (prototype sample); unique ordering customers on pace = active customers against 60% of the book; the starting target for new SEs is 35% rising to full by week 12 (from the old ramp logic); the 13 parameters pop-up shows India and the weakest cluster only; AI reasons for the top/bottom SEs come from visit completion, conversion and lapsing customers.

## 7 Dec · Sales & Business Analytics review (published v872)
- Page controls (Clusters / Cities / Dark stores, Today / Week / Month) moved to the right of the page title; the Cluster / City / Dark store dropdowns are removed (the level switch replaces them). Side-nav Customers icon is now the wrench used for customers on the CM dashboard.
- New skill `dashboard-section-headers` (user-level), applied to every header on the page: Progress to target, Sales by day, Top clusters by pace, Needs your attention, Target progress by cluster, Top SKUs by sales, Campaign sales, Risks and opportunities, Target pace by cluster, Gap to target by cluster, Weekly pace trend, Sales mix, Sales concentration. Each has a one-line subtitle.
- Needs your attention: coral washes, each row says how far behind and why, one Create campaign in the header (not one per row). Top SKUs: labelled "Top cluster / Top SE" and "Sales / Share"; View all sits in the same place as in Campaign sales.
- Risks and opportunities: small kind labels instead of pills, full titles (two lines), the value only when the title does not already state it.
- Territories: the map shows city or dark-store dots with the level switch; the panel fills the card height, says "Pace drivers against India" (not "Why it's behind" for units on pace), lists the cities / dark stores / SEs inside, actions bottom-right. The weekly chart fills its card. All clusters: sticky Contact CM icon at the end of each row; columns "Behind" and "Projection".
- Sales drivers rebuilt: removed How sales are made, What on-pace clusters do differently, What the rest of the month needs and How to grow sales. Their points now sit in the AI strip (what the rest of the month needs) and the Sales mix AI line (what on-pace units do differently). New: Sales mix (order channel, SE visits, customer type, campaign sales, campaign orders, brand) and Sales concentration (top 20% of SEs, dark stores, customers; click opens the list).
- **My calls:** the "Needs your attention" name stays (design-system rule) with a subtitle instead of "· clusters"; Risks and opportunities subtitle "What could move this month's sales most, picked by AI"; SE visits share is estimated from finished visits (no per-customer visit log); campaign orders = shops that ordered × 1.35 orders, the campaign model's own rate; Create campaign links with the behind clusters but the create page does not pre-fill them yet; the same filter/header change is not yet applied to CM & Team, Customers or Products (asking).

## 7 Dec · CM & Team, Field activity, Customers review (published v873)

| Version | Page | Change | Who |
|---|---|---|---|
| 873 | CM & Team, Customers | Today / Week / Month and the Cluster / City / Dark store filters sit at the right end of the page title row, not on the tab line. | You |
| 873 | CM & Team | 4 KPIs (Team health KPI removed); clicking a KPI opens its AI insight; the CMs KPI foot reads "4 behind · Lowest: Ravi, 78%". | You |
| 873 | CM & Team · Overview | Attention summary = two red-gradient cards (CMs, SEs), no header, every row a link with a chevron, no Review buttons; count and label spaced apart. | You |
| 873 | CM & Team · Overview | "CMs against target" renamed **Target pace by CM**, rows show the SE count, long names no longer overlap the bar. | You (overlap) · Claude (title, per the header skill) |
| 873 | CM & Team · Overview | **SEs by target pace** uses the A11 pace words (Ahead … Far behind) with their ranges, the same as every pace pill; replaces the vertical bar chart. | You |
| 873 | CM & Team · Overview | Team health score: 48px score in a bigger ring; Healthy / Watch / At risk / New joiner open a centre pop-up of those SEs; "By CM, lowest first" removed. | You |
| 873 | CM & Team · Overview | Four sections: Top CMs by pace, Lowest CMs by pace (3 each), Top SEs by pace, Lowest SEs by pace (5 each). | You |
| 873 | CM & Team · Overview | Absence and idle time as a compact list (count, team with the most, link). Paired with SEs by target pace, Team health with Target pace by CM, so no card has empty space. | You (spacing) · Claude (pairing) |
| 873 | CM & Team · CMs | No tab counts; "Needs your attention" rows show the cluster in the grey subtext (no extra colour); CM pace as a vertical bar chart with the 100% plan line; Team health **by cluster** (rows open a pop-up: score, bands, 13 parameters vs India, health by city / dark store); "How CMs run their teams" and "See parameters" removed; All CMs table wider, no wrapping, Territory column dropped. | You (Territory drop: Claude, to give the other columns room) |
| 873 | CM & Team · SEs | "SEs on pace by target" as four donuts; "Pace by cohort" as rows with the pace pill, no legend; New SEs as a table (week, starting target, sold, against starting target, red when behind), no subtext; All SEs only (no Needs attention switch); Now = Working / Not checked in / On leave; Cohort column; no wrapping. | You |
| 873 | CM & Team | The old SEs-tab "Compare to Plan / Last month" switch no longer shows in the header. | Claude (it compared nothing on the new page) |
| 873 | Beat plans | New tab **Field activity** (Live map and Table) moved from CM & Team. Map fixed (it was collapsed to 0 px, hence "plain"); one legend on the map; the side panel is only "All clusters" cards, a cluster opens its cities. | You |
| 873 | Customers | Today / Week / Month; five KPIs (Total, New against target, Reactivated, Unique ordering customers against target, At risk or lapsed), each opens its AI insight; Customer lifecycle bar under the KPIs. | You |
| 873 | Customers · Overview | Growth, Leakage, "How long they have been quiet" and Dependence merged into **Customer base change**: start → new → came back → gone quiet → now, with the top-10% sales share beside it; the same columns by territory in **Customer base by territory** (Cities by default). Opportunities and Next-step follow-through removed. | You |
| 873 | Customers · Overview | "Where our customers are" (map) removed; a replacement is proposed, not built. | Claude (you called it completely wrong and asked for a proposal) |
| 873 | Customers · Customer book | Banner replaced by tabs: All customers · Reassignments required (deactivated SEs' customers, CM requests waiting on top) · New customers without an SE. | You |
| 873 | All pages | Switches, search boxes, filter dropdowns and icon buttons in a toolbar row are one size: 36px tall, 10px corners (were 36/12, 36/10, 32/8). | You |
| 873 | All pages | AI mark 22px with a 13px sparkle (was 28px); "AI: why?" button 24px. | You |

## 7 Dec · Customer map (published v874)
- **Customers › Overview: Customer map** replaces "Where our customers are" — requested (user approved the proposal: "Yes, build it").
  - India shaded by cluster on one metric chosen with a switch: Customers per SE · Net change · Gone quiet.
  - Click a cluster → its cities (circles, size = customers); click a city → its dark stores.
  - Side panel: All clusters weakest first, or the selected area's base change (start, new, came back, gone quiet, now), top-10% share, one AI line, Nudge CM, and its children weakest first.
- *My call:* map and panel 484px tall so the 7-cluster list fills the panel with no empty space below.
- *My call:* cluster shading uses one blue ramp (lighter = lower), same as the Territories pace map; state borders drawn from the shared outline lines.

## 7 Dec · Products & Brands (VP) rebuilt from the in-depth review (published v875)
Source: products-brands-vp-review-7dec.md. You: "Yes, build it". File: js/mod-vpprod.js.
- One KPI row above the tabs, the same on every tab (§6.68): Retail GMV and Partnr GMV against target with a status word, Lost demand, Pitch conversion. Each opens its AI note.
- Today · Week · Month period in the header, as on the other VP pages.
- Four tabs:
  - Overview: biggest movers with the reason (stock, reach, price) and one action each; Partnr share by territory; top / rising / falling SKUs; territories behind India Partnr share, with ₹ at stake; high-attention SKUs.
  - Categories & brands: GMV by category; category share by territory (heatmap); brand share by category; Partnr share trend; CMs by Partnr share, with a drawer listing the SEs.
  - Products: the full SKU table, with SKU codes, new buyers, dark stores selling and where it ran out. Each row opens a product page (#/vpproducts/<sku>): drivers, trend, territory, bought together, first orders.
  - Pitch & availability: pitch funnel; SKUs pitched often but rarely ordered; pitch rate by CM; lost demand by territory (stock-outs, not stocked, cancelled); cancellations; returns and warranty claims; KAM note.
- Territory views switch between Clusters, Cities and Dark stores.
- Actions:
  - Create campaign opens the campaign builder pre-filled with goal, product and cluster.
  - Ask for focus day.
  - Flag stock to supply (new pop-up).
  - Nudge CM.
- Removed: the SKUs-moving KPI, the per-tab KPI rows, the separate Rising and Falling cards, the repeated stock-out cards, and SE-level Nudge buttons. SEs are now in the CM drawer.
- *My call:* period is Today · Week · Month, as on CM & Team and Customers, not the five-option set in the review.
- *My call:* Partnr share target of 18%, from the 20 Nov audit. It is sample data, not a confirmed client target.
- *My call:* "Ask for focus day" is a nudge to the CM, not a VP-set focus day. The client said the focus day is the CM's lever.
- *My call:* the VP creates the campaign directly, global or for one cluster, because the builder already allows both.
- *My call:* other brands' chain kits show the neutral part icon instead of the yellow Partnr pack.
- *My call:* the old SKU drawer links now open the product page.
- *My call:* "+x pts" shows as "+x%", because the site-wide text pass rewrites pts as %.
- Sample models: stock-outs, not-stocked requests, pitching, returns, driver split, bought together.

- **Live check, published v878** (my calls, found when checking v875):
  - Movers card wording: "₹ per order down 19%" is now "Order value down 19%".
  - Cancellations by reason: the label "Customer changed their mind" was cut off; the label column is wider.
  - Returns and warranty claims: long product names wrap instead of being clipped; the label column is wider.
  - Partnr share trend: the Target key is now a short dashed line in the target line's colour (it was a vertical tick).
- **Feedback round, published v881** (your list of 7 Dec; my own calls marked *(Claude)*):
  - All cards: subtexts under headers removed; the ✦ AI button sits in the card header (shows on hover, as elsewhere).
  - KPIs: one line under each number. Pitch KPI renamed "Suggestions ordered" (AI-suggested products that became orders).
  - Overview: movers card has one-line reasons and the button on the right. New all-brand view: Sales by category (ranked bars with growth and top brand; a donut legend may not show numbers) *(Claude)*, SKUs by sales with Top / Bottom (Rising removed), Sales by territory against what was expected by today (green / orange / red) *(Claude)*. Partnr share by territory: ticks removed; bars coloured against the 18% target with a key; a cluster row opens its CM's SEs *(Claude)*. High-attention SKUs removed (it repeated Top SKUs).
  - Categories & brands: "CMs by Partnr share" removed (the cluster rows on Overview open the same view) *(Claude)*; "Territories behind India Partnr share" moved here from Overview *(Claude)*.
  - Products: no table. Category tiles first (All categories + 6), then product cards with image, sales, growth, buyers and stock-outs; Brand / Trend / Sort filters *(Claude: card layout)*.
  - Product page: drivers card removed (it repeated the KPIs) *(Claude)*; Sales trend full width; Sales by territory beside Bought together (5 items) to remove empty space.
  - Pitch & availability: funnel numbers in 3 stat tiles (Pitched · Pitch to order · Overall ordered); SKUs by pitch conversion opens on Best converting, then Rarely ordered; "Pitch rate by CM" is now "AI suggestions by CM" with plain column names *(Claude)*. Cancellations: 3 stat tiles (Cancelled · Cancel rate · Top reason) plus AI. Returns and warranty claims: separate Returns / Warranty claims toggle plus AI. KAM note at the end removed.
  - Product images: one placeholder photo (the oil filter, assets/oilFilter.webp) for every product without a fitting photo: other brands' chain kits and brake shoes, batteries, spark plugs, cables, mirrors (you, 7 Dec: "use one photo as placeholder right now"). Line icons no longer used. Real photos still to come.
- **Second feedback round, 7 Dec** (your list; my own calls marked *(Claude)*):
  - Overview: movers show only the reason line (no "Reach:" / "Price:" label). Product images sit inside their tile (padding). Sales and Partnr share by territory list every territory in a fixed-height list that scrolls, so switching level no longer changes the card height; each bar has a grey target bar behind it (expected by today / 18%) with a key. SKUs switcher: Most sold / Least sold.
  - Categories & brands: GMV by category is a donut (legend below, names only) beside Brand share by category; heat map key removed; Category dropdown in its plain state like every other dropdown. Partnr share trend moves more week to week and its axis steps by 2% so 18% is a gridline (it stepped by 2.5%). Territories behind India Partnr share: one row per territory with its biggest-gap category and the total at stake *(Claude: columns)*.
  - Products: product cards removed. Categories as a treemap (size = share of sales; click filters, click again for all) *(Claude: treemap)*, then All products as one framed table (Product · Brand · Category · Sales · Growth · Buyers · Ran out; Category, Brand, Trend filters; row opens the product page).
  - Pitch & availability: Pitch funnel is one narrowing funnel (AI suggestions → pitched → ordered, step rates between) instead of three tiles. Table name back to "Pitching by CM" (the review's merged table). Cancellations: Top reason tile shows a number (709) with the reason under it. Returns / warranty and pitch conversion lists have fixed heights.
  - Category share by territory: blue magnitude colours removed; each cell is tinted soft green / soft red by that category's sales change in the territory, with ▲▼ % under the share, like the CM dark-store heat map (you, 7 Dec). No key. Pitching by CM kept (you, 7 Dec).
- **Third feedback round, 7 Dec** (your list and answers; my own calls marked *(Claude)*):
  - KPIs: subtexts follow the CM pattern: status word, then the change vs the previous period as an arrow chip (Retail GMV, Partnr GMV). Lost demand: "N products ran out". Suggestions ordered: "Pitched too little" or "Pitched on most visits" *(Claude: last two wordings)*.
  - Tabs: Overview and Categories merged (you). Tabs are now Overview · All products · Pitch & availability. Old Categories links land on Overview.
  - Overview: Sales by category is a donut (200px, legend below) beside Brand share by category; brand bars show name · ₹ · share on hover. The repeated Sales by category bars are gone. Partnr share trend takes half a row, beside the product list. "SKUs by sales" renamed "Best and worst sellers" *(Claude: name)*.
  - Targets: shown as small grey text after each value ("₹1.12 Cr / ₹1.06 Cr", "21.2% / 18%") on Sales by territory and Partnr share by territory; the grey target bars and their key item are gone. There are no category targets in the data, so categories show none.
  - Category share heat map and Territories behind removed (you). A Partnr share row now opens a pop-up of the categories where that territory is below India's Partnr share: share / India, ₹ at stake, Create campaign per row; cluster rows also link to the CM's SEs *(Claude: pop-up columns; only categories where Partnr competes with other brands)*.
  - All products: treemap and the old table removed; the tab is the CM's All products tab at national level: category → sub-category tree (count, ₹, change), then products with search, Brand, Rank by, the CM columns (Offer, Customers, Orders, Retail GMV, SEs selling, Share) and a total row. A row opens the product page. Customer and order changes are sample values.
  - Pitch & availability: funnel stages are taller and share the card's space (no empty block). "Pitching by CM team": one bar per CM (each bar = that CM's whole team), % of AI suggestions pitched, lowest first, India in small grey text, status colours; a row opens Nudge CM *(Claude: bars and name)*. Lost demand is now a list of products by ₹ lost (you); a row opens the dark stores where it ran out (days out, orders cancelled, ₹ lost) with Flag stock *(Claude: columns)*. Cancellations' third tile is "Value lost" (cancelled orders × ₹2,350 average order) *(Claude)*. Returns and warranty claims: a row opens a pop-up listing each return or claim (shop, raised by the SE for returns or the mechanic for claims, reason, status, N days ago) with Nudge CM and Flag to quality team *(Claude: columns, reasons, statuses and the quality-team action)*.
- **UX + UI review, 8 Dec** (you asked for the review; fixes are my own calls *(Claude)*): ui-audit at 1440 / 1024 / 768 / 390, with and without AI. Phone (≤640px) only: card titles take the full row with their switch below (were squeezed one word a line); Biggest movers rows stack text over the action (ran off screen); bar-list names wrap instead of cutting; bar values no longer clipped (Cancellations by reason, Returns, Lost demand); the three cancellation tiles stack as label-left / value-right rows. Partnr share trend shows 13 weeks (a quarter) instead of 12, so the last two date labels no longer overlap. Not mine, left as is: the header filter row scrolls sideways at 390 on every page, and the Categories tree overlaps its counts in the CM All products tab too (shared component).
- **Header filter row on phones, 8 Dec** (you asked; one rule in mod-vp17.js, ≤640px only): the period switch and Cluster / City / Dark store filters wrap onto their own lines, left-aligned, instead of scrolling the page sideways. Sales & Business Analytics' two switches (Clusters · Cities · Dark stores, Today · Week · Month) stack the same way. Desktop and tablet unchanged. Checked at 390 on every VP page with a header row.

## 7 Dec · Field (VP): Beat plans, cluster drill, Nudges rebuilt after the review (published v876)
Source: field-module-vp-review-7dec.md §10. New file js/mod-vpfield.js (loaded after mod-vpteam.js); small edits in mod-vp17.js (title-row controls and Prototype dock for vpbeat, vpfield, vpnudges) and mod-vpteam.js (map panel "/ N SEs").

| Version | Page | Change | Who |
|---|---|---|---|
| 876 | Beat plans | Adherence and visit quality in one tab: 4 KPIs (Plan adherence, Visits per SE a day vs 15, Short visits, Visit to order); one AI line with Nudge CM; Needs your attention (clusters, SEs; rows open a list pop-up); Plan adherence by cluster / city / dark store; Visits per SE a day by cluster (C1 stacked). Old KPIs removed: Plan coverage, SEs without a plan, Plans changed by AI, Checked in on time, Nudges acted on. | You (one tab, AI only where useful) · Claude (KPIs and sections, from the review) |
| 876 | Beat plans | Today · Week · Month (Week by default) at the right of the title row; Preview state moved to the Prototype dock; footnote removed. | You (fix all DS issues) |
| 876 | Beat plans › Field activity | 4 live KPIs (On field now, Not checked in, Idle 2 h+, On leave today); the second Live / Table switch removed; Table view is presence only (on field, not checked in, late start, idle, on leave, orders today). Drive-by, fair-day and pushes columns dropped. | You (DS) · Claude (columns, so they don't contradict the Beat plans tab) |
| 876 | Cluster drill `#/vpfield/<id>` | Title = cluster name, "CM · name" under it, Nudge CM in the header; same 4 KPIs; Plan adherence by city / dark store; SEs by field flags with a Flag filter in the toolbar (replaces the Show chips); "Cohort" column renamed Health; CM action column. Opens from table rows (city / dark-store rows scope it) and from the attention pop-ups. | You (how it opens) · Claude (contents) |
| 876 | Nudges | One page: Send nudge (form: CMs / SEs / both, cluster, person, type with an AI draft) and Broadcast beside the filters; 4 KPIs; Needs your attention (rows filter the log); Suggested nudges (AI); Nudge log (All · CMs · SEs, Response filter, row opens the message). Tabs CM pushes / Template adoption / Nudge CMs and the Cluster chips removed. | You |
| 876 | Beat plans › Field activity map | Panel count reads "26 / 47 SEs" instead of "26 of 47 working". | Claude (DS "x / total") |

- *My call:* the VP can nudge SEs directly from Send nudge, as you asked. Features v1.0 had the VP reach SEs only by broadcast, but the 12 Nov Q&A says every level can send nudges.
- *My call:* thresholds shown until the client confirms them: 90% adherence goal, 15% short visits and drive-bys, 12 visits a day for the SE attention row.
- *My call:* the broadcast log stays in Communications; Nudges only opens the form.
- Sample models: visits a day, short visits, conversion and the nudge log (responses and times) are seeded per SE.

## 7 Dec · Customers review round 2 (published v877)
- **KPIs:** four only (requested). *My call:* removed **Reactivated**; it still shows in the lifecycle bar and as "Came back" in Customer base change. Footers are one line: two facts joined by "·", or one fact where two would not fit (Total customers: "N ordering").
- **Customer lifecycle:** the C2 share bar as the design system draws it (8px, blue ramp in stage order, no orange / red), key left-aligned under the bar (requested).
- **Customer base change:** the floating bridge is gone (requested). *My call:* net change of ordering customers as the hero number ("start to now" beside it), then plain bars from zero for New, Came back and Gone quiet; the AI line is shorter.
- **Customer map** (requested):
  - No metric switch and no Nudge CM button.
  - The map shades clusters by number of customers. A cluster shows its cities; a city shows every customer as a dot in its lifecycle colour around its dark stores, which are labelled and clickable; a dark store shows only its customers.
  - Panel: back link, name, a donut of all the area's customers by lifecycle stage (100%), the AI line, then the next level as plain rows ("Clusters", "Cities", "Dark stores": name left, "N customers" right). No "weakest first" and no metric numbers.
  - *My call:* at India level the AI line names the cluster with the largest share gone quiet. A dark store lists its customers gone quiet (linked to the customer page) instead of leaving empty space. Map and panel are 560px. The map layers are contained, so the key no longer shows over the top bar.
- **Customer base by territory:** one item per cell. *My call:* dropped the Top 10% share column and the second lines (ordering count, ₹ at risk); fixed column widths so spacing is even; numbers 600 like the CM tables.
- **Header controls** (requested): on VP pages that put controls in the title row (CM & Team, Customers, Products), the controls now end flush with the cards, as on the CM dashboard (was 24px short).

## 7 Dec · Customer book: switch instead of sub-tabs (published v879)
- **Customer book** (requested): the sub-tabs (All customers · Reassignments required · New customers without an SE) are replaced by one quick-filter switch in the table toolbar: All · Reassignment · New customers. The full meaning of each option is in its hover title.
- *My call:* the table title stays "All customers" on every view. The CM reassignment requests (Needs your attention) now show above the table on every view, so the switch never moves when you change view. The search placeholder is "Search", because the long one was cut off.

## 7 Dec · Field (VP): live map like CM Live Tracking, Field review fixes (published v880)
- **Field activity** (requested: "should work like live tracking in the CM dashboard"): the old India dot map is replaced by the CM Live Tracking layout. On the left, a list of SE cards with search, a Status filter (All SEs, Needs attention, Not checked in, Behind schedule, Idle 2 h+, On leave) and an Activity filter, sorted with the SEs who need attention first. On the right, the map. Clicking a card flies to the SE and opens their pop-up. The pop-up shows visits, priority stores, status and an AI line, with View profile and Nudge CM. The Live/Table switch stays.
- *My call:* the map groups by zoom level. India shows cluster bubbles and a cluster shows city bubbles; each bubble has a red badge for the SEs who need attention. Zoomed in, each SE is a pin: dashed when GPS is older than 30 minutes, with a red dot when they need attention. Pins that overlap are grouped as "+N".
- *My call:* outside Delhi NCR there are no street tiles, so a zoomed-in city shows its area and its dark stores instead of empty space.
- **Field KPIs** (On field now, Not checked in, Behind schedule, Idle 2 h+): each one opens the list with its filter applied. Each has one footer line in words.
- *My call:* in the Table view, the Orders today column is replaced by Behind schedule, because orders are not a field measure.
- **Beat plans and cluster drill KPIs** follow §6.69: delta chip beside the number, one footer line in words.
- *My call:* the cluster drill table is now "Flagged SEs", with flags from field numbers (off the field, not checked in, drive-by and short visits, under 12 visits, idle, late start) instead of business flags. As a result, "Flagged SEs with no CM action" now reads 171. The page filters (cluster, city, dark store) are hidden on the drill, because the drill is already one cluster.
- **Needs your attention:** Beat plans has one card with Clusters and SEs side by side. Nudges uses the same name.
- **Nudges:** KPI chips and word footers. *My call:* today's responses never come after the current time. Median time counts only replies and fixes. A Seen row shows "Opened after X" instead of a response time.
- Not changed (shared VP modal, outside Field): in the Nudge CM pop-up the button is left-aligned and long names wrap.

## 7 Dec · Nudge CMs pop-up (published v883)
- **Nudge CMs pop-up** (requested), the shared pop-up behind every Nudge CM button on VP pages:
  - The Send button is on the right of the footer, as the design system says for pop-up footers.
  - Each CM is an even tile with the name on the first line and the cluster on the second, so long names no longer wrap mid-text.
- *My call:* the tiles have a hairline border and 8px corners instead of lines between rows, because the lines did not line up in two columns. A selected CM has a light-blue fill and a blue border.

## 7 Dec · Customers review round 3 (published v884)
- **Customer lifecycle bar** (requested): the largest segment (Active) is light blue. Hovering any segment shows a pop-up with the stage name, the customer count, its share of the book and a one-line definition.
- *My call:* New is navy and Reactivated is mid blue. The not-ordering stages are greys. The page's blue snap allows only three blues (navy, mid, light), so v875's five blues were collapsing into navy.
- **AI strip CTA** (requested): "See them" is now **View at-risk customers**. It opens the Customer book filtered to at-risk and lapsed customers in the named cluster. *My call:* the wording.
- **Customer map, rebuilt on the CM dashboard's coverage map pattern** (requested "like an actual map"):
  - The map is full width and 640px tall, with the detail card inside it on the right.
  - Breadcrumb, +/− zoom buttons, key bottom-left.
  - Bubbles: size = customers, darker = a bigger share ordering. Names sit under the bubbles and move above or beside them when they would overlap.
  - Hover cards use the dark map style, with a status bar and counts.
  - In Delhi NCR cities, the city and dark-store views show real OpenStreetMap streets (the same tiles as the CM map).
  - Customer pins use the soft status colours (Ordering, At risk, Lapsed, Not ordered yet). Dark stores are navy squares with name tags.
- **Map card** (requested): the pie is 188px with no legend; hovering a slice shows its name, count, share and definition.
- **Map card, dark-store level** (requested): a dark store lists **all customers**, not just "gone quiet". It has status filter buttons (All · Ordering · At risk · Lapsed · Not ordered yet, each with its count), exceptions first. Each row shows a status dot, the name, the status and last order on the second line, and GMV on the right.
- *My call:* a three-figure stat row under the pie (Ordering · At risk or lapsed · Not ordered yet).
- *My call:* NCR dark stores sit at their real localities (Okhla, Rohini, Dwarka and others, approximate centres), so they line up with the streets. Outside NCR, the city view keeps the state-outline base, because street tiles exist only for Delhi NCR.
- **Search spacing everywhere** (requested): the search input fills its box, so the gap to the next control is 8px on every page. The Analytics dark-store search row was 12px and is now 8px.

## 7 Dec · Beat plans (VP): calendar, Needs your attention, adherence goal, AI line (published v885)
- **Beat plan calendar** (requested: "view all beat plans like the CM dashboard"): the same button in the page header and the same flow as the CM's: Month · Week · Day, a day lists every SE's plan, an SE opens their day (visits and calls, the AI line, View profile).
- *My call:* because the VP sees all 339 SEs, the day list has search and a Cluster filter and shows 50 rows until "Show all". It has no Set focus button, because focus days are the CM's lever. Sundays are the weekly off. Past days show visits done against planned.
- **Needs your attention** (requested: "this numbers style has not been used anywhere"): rebuilt as on the Command Centre. Count tabs (All · Clusters · SEs), one row per issue with a priority pill, the reason, and Review. *My call:* only issues that have any count show; the tabs count issues; the priorities are Critical (adherence under 75%, SEs off the field 2+ days), High (drive-bys, flagged SEs with no CM action) and Medium (short visits, SEs under 12 a day).
- **Plan adherence KPI** (requested) shows the goal: "83% / 90%".
- **Visits per SE a day by cluster** (requested): an AI line under the chart, naming the cluster with the most SEs under 12 a day and the main reason in its data.

## 7 Dec · Street tiles outside NCR, first 7 cities (published v886)
- **Customer map, city and dark-store levels** (requested "render tiles"): Hyderabad, Secunderabad, Gandhinagar, Rajkot, Warangal, Vadodara and Vijayawada now show real OpenStreetMap streets, in the same style as the NCR tiles. They are rendered from OSM data and credited "© OpenStreetMap contributors". Other cities keep the state-outline base until their tiles are rendered.
- *My call:* dark stores outside NCR have generic names, so each is placed on a real road near the city centre and its customers on real streets around it. The places are realistic, not the stores' real addresses.
- *My call:* detailed tiles (zoom 14–15) cover about 2.5 km around each dark store. Zoom 9–13 covers about 9 km around the city centre.
- Tiles per city: `tiles/c-<city>.js` (zoom 9–13), `c-<city>-h.js` (zoom 14–15) and `c-<city>-m.js` (index, dark-store and customer points, place names), about 0.5–1.4MB per city, loaded only when that city is opened.

## 7 Dec · Beat plan results tab (VP) (published v887)
- **Beat plan results** (requested: "is the beat plan working, are we getting orders, what kind, how many visits and calls, per cluster and city"): a new tab between Beat plans and Field activity. It has these parts:
  - KPIs: Orders from beats, Sales from beats, Visits that became orders, and New customers from beats, each against its target and naming the lowest cluster.
  - An AI line on the gap between SEs who follow their plan and SEs who don't, with Nudge CM.
  - Territories against target, with Sales, Orders, New customers or Partnr GMV, by cluster, city or dark store.
  - Two charts: orders by type (first order, reactivation, Partnr switch, repeat) and orders from visits against calls, each with an AI line.
  - Visits and calls by cluster, city or dark store: SEs on plan, visits, calls, priority visits, new customers, and orders with the number from calls.
  - Average sales per SE by how much of the plan they followed, and weekly orders from beats.
  - CMs on beats, then SEs who need a push.
- *My call:* the fourth KPI is New customers, not Plan followed, because Plan followed is already on the Beat plans tab.
- *My call:* territories show the weakest first. "SEs on plan" means 90% or more of the plan done, which is the adherence goal.
- *My call:* CMs come first, every CM against the beat sales target with the reason, then the 7 SEs furthest behind. Nudge CM shows for CMs under 100%. Under 90% the reason comes from the data; from 90% it says "Close to target".
- *My call:* the targets are sample data, the beat share of each cluster's sales target, so achievement follows each cluster's pace.

## 7 Dec · Visits & calls (VP) (published v888)
- **New page, Field › Visits & calls** (requested: "how many visits, how many calls… very well detailed in the CM dashboard but completely missing here", and "AI insights for the VP that should directly be escalated to VP, where will these be shown"). It works like the CM page:
  - The same four KPIs: Visits that got an order (goal 40%), Calls that got an order (goal 30%), Beat adherence (goal 90%) and Orders likely missed (₹ at risk).
  - An AI line naming the biggest reason goals are missed and the cluster where it is most common, with Nudge CM.
  - Tabs: Needs your attention · By CM · Visits · Calls, with Today, Week or Month and the Cluster, City and Dark store filters.
- **Where AI escalations reach the VP:** the Needs your attention tab, built like the Command Centre's. Each escalation shows the theme, where it is most common, the count, the priority and a quote from the recordings. Review opens the escalation grouped by CM, worst first, each with Nudge CM and their visits and calls.
- *My call:* the AI escalates to the VP only what one CM cannot fix alone, or a CM not acting:
  - suspicious visits with no CM action (Critical);
  - orders of ₹4k or more likely lost (High);
  - the same complaint across clusters, such as late delivery, stock, price or credit (the largest is High, the rest Medium);
  - orders lost to competitors or to stock problems (Medium).
  "Most in" is ranked per SE, so a large cluster does not top the list for its size alone.
- **By CM** (CMs first, then SEs): every CM with visits and calls that got an order, ₹ at risk, complaints and suspicious visits. A CM opens their SEs (All CMs to go back, Nudge CM); an SE opens their profile.
- **Visits and Calls tabs**: every record with when, SE (with CM), customer, outcome and what went wrong with the quote. There is an Issue filter, and records with issues come first. A record opens the CM's own Visit details pop-up (AI summary, transcript, photo check, checklist, products). *My call:* the VP contacts CMs only, so Call SE and Send nudge in that pop-up become Nudge CM.
- *My call:* sample data. Each VP SE carries the recorded visits and calls of one CM-team SE, shown under the VP SE's name. Weaker clusters keep fewer orders and more flagged visits, so CMs differ.
- Shared files: `mod-visits.js` exposes its read-only helpers (`P.vcX`); `mod-vp.js` adds the menu item.

## 7 Dec · CM & Team Performance: health donut, AI lines (picture feedback) (published v890)
- Team health score: the donut sits centred with the four band cards in one row below (2×2 under 1400px); band cards say "72 and up" etc. without "Score". New rule in design-system.md §12.1: donuts always centred, cards below. | You
- No AI line on any card of CM & Team Performance; the AI lines stay only inside pop-ups (13 parameters, team health by cluster). | You (cards) · Claude (kept in pop-ups)

## 7 Dec · CM & Team Performance rebuilt as one page (agreed plan; user: "incomplete, not coherent") (published v890)
- No tabs. Order: Team size → 4 KPIs → AI strip → CM scorecard → SEs on pace by target | SEs by pace status → Team health | Absence and idle time → Needs your attention. Today / Week / Month stays at the right of the title. | You (plan) · Claude (order)
- **Team size** strip: CMs, clusters, cities, dark stores, SEs (new joiners), on leave today (approved in Darwinbox). | You (ask) · Claude (which counts)
- **CM scorecard** (all CMs, one table): pace, then each CM's cluster targets as "achieved of target" for retail GMV, Partnr GMV, new customers and unique ordering customers (red when under 85% of plan), team health (opens the team pop-up), flags acted on, SEs off the field, and one send icon (Ask for a plan when under 90% of plan, else Nudge CM). Replaces Top / Lowest CMs, Target pace by CM, Team health by cluster and the CMs tab. | You · Claude (send icon, 90% cut-off)
- **SEs on pace by target**: CM × target grid; each cell is the share of that CM's SEs on pace, tinted green 60%+, grey 40–59%, orange 25–39%, red under 25%; All India row. Beside it **SEs by pace status**: one A11 segmented bar per target (Ahead → Far behind), hover gives the count. The four donuts go. | You · Claude (tint cut-offs)
- Unique ordering customers now use a real target (70% of the SE's book) paced by days elapsed; the old 3% came from a placeholder. Partnr GMV and new customers vary per SE around the team ratio (prototype data). | Claude
- **Needs your attention**: SEs grouped by reason (not checked in 2+ days, under half of target, at risk on health, idle now), 3 per group with what the CM did (acted / nudged, no response / not acted) and Nudge CM; View all and the All SEs button open the full SE list at `#/vpteam?tab=ses` (a link, not a tab). | You
- Removed: Top and lowest SEs, New SEs getting up to speed (a CM's job; new joiners show in the SE list), Pace by cohort (moves to Targets & Incentives with cohorts). | Claude (New SEs, cohort move)

## 7 Dec · Field activity, Nudges and Communications (VP) (published v891)
- **Field activity, CMs first** (requested: "per CM how many SEs… first CMs and then SEs"): with no single cluster, search or filter chosen, the list beside the map shows one card per CM. Each card has SEs on field against working, how many are flagged, how many of those the CM has nudged, and a Nudge CM icon. A CM opens their SEs, with All CMs to go back, and the map zooms to them. Flagged SE cards say "Nudged by <CM>" or "Not nudged by <CM> yet".
- **Nudged by CM KPI** (requested): a fifth live KPI, flagged SEs today whose CM has nudged them, opening the Needs attention list. The Table view gets a Nudged by CM column. *My call:* five KPIs in one row on this tab only.
- **Nudges KPIs** (requested: "time to respond does not look like a valid KPI"): replaced by **Fixed after a nudge**, the nudges to SEs where the SE fixed the issue.
- **Nudges › Needs your attention** (requested: "703 does not make sense"): rebuilt as on the Command Centre, with All · CMs · SEs tabs counting issues and one row per issue with a priority pill and who it is. Rows: your nudges to CMs with no reply (Critical), CMs not nudging flagged SEs (High, opens Field activity), SEs ignoring 2 or more nudges (High), clusters where SEs ignore over 20% (Medium). *My call:* the card is full width and Suggested nudges sit under it.
- **Send nudge and Broadcast combined** (requested): one Send nudge button. The form sends to one CM or SE, a cluster, or every CM and SE. The Broadcast pop-up is no longer used on this page.
- **Nudge log** covers every nudge: from you to CMs, from CMs to SEs, and automatic. *My call:* the filter is From (All · From you · From CMs · Automatic).
- **Nudges › Rules and parameters** (requested: "like we did for the CM… set up by VP… edit, remove, delete… Set new parameter"): the CM's table, in two groups: Nudges to SEs (every cluster) and Nudges to CMs. Columns: Parameter, When it fires, Message, Priority, If not fixed, Status, How it's sent. Each row can be edited (threshold, status, how it's sent, if not fixed, priority, which clusters, message), switched off or back on (remove), or deleted (with a confirm and Restore deleted). Set a new parameter sits in the page header. *My call:* the parameters to CMs are flagged SEs not nudged, plan adherence under 75%, suspicious visits not reviewed, no reply to your nudge, and cluster pace after the 15th; they escalate to you. The Cluster, City and Dark store filters are hidden on this tab.
- **Communications (VP)** (requested: "missing… show the communication with the CMs directly… very similar to the CM dashboard"): the CM's page with the VP's people.
  - Messages has Needs your attention (approvals asked of you, waiting on your reply, CMs who have not seen your announcement), Conversations (All · Unread · CMs · Groups) and the thread. In the thread, the AI line says what the CM is waiting on, approvals can be approved or declined, and you can reply and call.
  - Calls has Needs your attention (missed calls, CMs who didn't pick up, CMs behind pace not called in 3 days) and Call history with AI summaries; Open shows the summary and the transcript.
  - The menu item now opens this page, not the CM's.
  - *My call:* the conversations are the 7 CMs, Rakesh Sinha (National Distribution Head), an All CMs group and an announcements channel only you post in. Approvals are local incentives (CMs design, you approve).

## 7 Dec · VP detail pages rebuilt on the CM dashboard's pages (user: "Build the CM, SE, customer detail pages as well, taking reference from the CM dashboard")
- **SE profile (#/vpse/:id)** (You asked; layout copied from the CM's #/se page): the SE banner with tags under the name (cohort, weekly gate, health band) and four detail tiles (SE ID, Dark store, CM, Customers). Overview is now: AI strip, then Health score gauge beside Targets (gauge plus four target cards), then Top brands and Category mix, then Attendance (six tiles and a month calendar), then the CM's actions on this SE. Old KPI row and Health parameters card removed. Works for all 350 SEs, not only North Cluster 1.
  - Claude: the VP's action is **Nudge CM**. The CM page's Call and Message SE buttons are not here, because the VP acts through the CM.
  - Claude: the four targets are Retail GMV, Partnr GMV, New customers and Unique customers, the same figures as the CM & Team scorecard (shared helper `P.vpSeTargets`).
  - Claude: the health card lists the three lowest parameters under the gauge, so the card has no empty space; all 13 open in a pop-up.
  - Claude: when every target is on pace, the AI line says so and the Nudge button is hidden.
  - Claude: the big page title and the cluster filters are hidden on this page, because the banner carries the name.
- **Customer page (#/vpmechanic/:id)** (You asked; layout copied from the CM's #/mechanic page): banner, Overview and History & activity tabs, then four KPIs (GMV for the last 45 days, average order value, purchase frequency, Partnr share), AI customer intelligence, Purchase trend beside Category & brand contribution, SE coverage & follow-up, Customer profile, Top SKUs bought. **Fixes the four "UNDEFINED" KPI tiles.**
  - Claude: AI sales opportunities ("Share with SE") is left out, because the VP does not message SEs.
  - Claude: one 45-day basket feeds the KPIs, the bars and the SKU table, so they agree.
- **CM profile (#/vpcm/:id)** (Claude, to match the SE profile): Team health becomes the centred donut with band cards below it, beside the cluster's Targets card (the same numbers as the scorecard). Management discipline becomes six tiles. The broken "Healthy11" legend is gone. Big title and filters hidden. The health pop-ups open on that CM's team only.
- Shared code: names in banners keep their capitals. The sentence-case pass skips `h2[data-name]`, in mod-controls.js.
- Known gap: for the seven real North Cluster 1 SEs, the VP health score (for example SE-0202: 39) still differs from the CM page's score (67), because two health models exist. Not fixed.

## 7 Dec · Team page totals, Pace by cohort, and the infographic audit (user: "CHECK THE NUMBERS AND VALUES USED FOR EACH INFOGRAPHIC IN BOTH THE DASHBOARDS")
- **CM & Team totals strip** (You asked: "not the right style for KPIs, can we place these somewhere else"): the CMs / cities / dark stores / SEs totals moved from a KPI-style strip to a plain line in the page header. *Claude:* placed in the header's actions slot, hidden on the SEs tab.
- **Pace by cohort** (You: keep it on Team for now, and later also in the Targets & Incentives cohorts section): stays on CM & Team, stacked under SEs by pace status. *Claude:* stacked in the right column, so the row has no empty space.
- **Infographic audit**: all 137 charts on both dashboards checked. Full report: `infographic-audit.md`. Fixes F1–F17, each requested as "check the logic, fix what is wrong":
  - F1 The VP cluster targets divide out the 15% SE buffer, as the CM does. NC1 is now ₹1.86 Cr and 103% on both dashboards (it was ₹2.14 Cr and 90% on the VP).
  - F2 The hourly charts follow the 15:50 snapshot. Hours after 11:00 were ₹0. The day target no longer includes the buffer.
  - F3 The Unique customers target fits the customer base. It was 5,112 against 3,059 customers; it is now 2,473. *Claude:* last month's unique customers grow with orders^0.4 and are capped at 80% of the SE's book.
  - F4 Unique customers pace on last month's curve (new `P.uExp`), not a straight line. *Claude:* chose this rule.
  - F5 and F6 For the real NC1 SEs, the VP shows the same targets, actuals and health score as the CM (SE-0202 had differed on every figure). The random pace factor on the VP grid is removed.
  - F7 Campaign figures on Overview and Command Centre match the Campaigns page. Overview showed ₹5.75 L of ₹21.5 L; both now show ₹1.81 L of ₹6.86 L.
  - F8 Overview Field activity: orders read against the target by now; calls are labelled "of last period" and left out of the gauge.
  - F9 One visit-to-order rate everywhere (it was 49%, 35% and 74%): visits that led to an order ÷ all visits. *Claude:* the VP's per-SE rate uses the CM data's ratio, 0.45 × orders ÷ planned visits.
  - F10 Month outlook: both daily figures are per working day.
  - F11 Comparisons: orders are no longer on the ₹ axis; the default is this month vs Oct, same days; the legend colours match.
  - F12 VP Sales by day: real working dates up to 10 Nov, values no longer step up linearly.
  - F13 Overview What's selling uses the Products page's category list.
  - F14 VP weekly beat orders: Monday weeks; this part week has no change pill.
  - F15 VP SE Next 7 days: Sunday is the day off.
  - F16 Customer concentration is over buyers only, on both pages.
  - F17 Number-free legends on Customer lifecycle, Sales mix and Sales concentration.
- **Open for you:** the VP's 6 product categories vs the CM's 15; very even customer concentration in the sample data; 8.68 vs 7.68 elapsed working days; the Week 4 target.

## 7 Dec · Beat plans and Beat plan results merged (VP) (published v897) (user: "beat plan and beat plan results should be merged. And no section should be repetitive")
- **One Beat plans tab.** The Results tab is gone; `?tab=results` lands on Beat plans. Tabs are now Beat plans and Field activity.
- **KPIs:** Sales from beats, New customers, Plan adherence, Visits per SE a day.
  - Orders from beats is dropped (Sales covers it).
  - Visit to order is dropped; it lives on Visits & calls.
  - Short visits is dropped; it is in the table and Needs your attention.
  - *My call:* KPI footers no longer name the weakest cluster, because the AI line and Needs your attention already do.
- **One AI line** (weakest cluster on plan adherence, with Nudge CM). The "sell 1.3× more" sentence moved to the Avg sales by plan followed chart, as that chart's AI line.
- **One territory table, "Beat plans by cluster / city / dark store"**, in place of three:
  - it replaces Plan adherence by cluster, the Territories target bars, and Visits and calls by territory;
  - columns: Plan adherence, Visits a day, Short visits (with drive-by under it), Priority visits, Sales from beats (% of target, value under it), New customers;
  - the SE count moved under the CM's name.
- **Removed as repeats:**
  - CMs on beats (each cluster row is its CM);
  - SEs who need a push (SE issues are in Needs your attention and the cluster drill);
  - Orders from visits and calls (on Visits & calls).
- **Charts, two rows:** Visits per SE a day by cluster with Avg sales per SE by plan followed; Orders from beats by type with Weekly orders from beats.
- The cluster drill keeps its four plan KPIs and its Plan adherence table, unchanged.

## 7 Dec · VP CM & Team "Needs your attention" cleaned up (user: "not clean and cluttered", then "Yes, clean it up")
- You asked for these:
  - Each reason has one header line: the reason, how many SEs, how many are still open, and View All.
  - Each row shows only the SE's name and one short status: "CM not acted" or "No reply to CM".
  - SEs whose CM has already acted drop out of the rows.
  - At most two rows per reason.
  - One "Nudge CMs" button per reason, in place of a button on every row. The Nudge modal opens with those CMs ticked.
  - All SEs stays in the header.
- *My calls:*
  - The subtitle is now "SEs with an open issue, by reason".
  - A reason where every CM has acted shows "All handled by CMs" and no rows.
  - Groups are 28px apart.
  - The link reads "View All", the design-system label.
- Published 7 Dec, v894 (1796653589-4a1d). This covers the infographic audit fixes and this cleanup. The VP mod-vpfield.js went out as the live copy plus only my three audit hunks; the other session's unpublished Beat plans merge was left out.

## 7 Dec · Field activity map: Clusters / Cities / Dark stores (VP) (published v897) (user: "CM will never be on the field ... categorisation based on one CM or cluster, and the SEs under them, only SEs' activity tracked" and "like the table has the cluster, city switcher, it should also be there for the map view")
- **The CM cards are gone.** The map's list now opens on one card per cluster, city or dark store.
- **One Clusters · Cities · Dark stores switch** sits in the map header. It is the same setting as the Table view's switch, so both views stay on the same level.
- **Each card shows SE activity only:**
  - the place's name, with a cluster, pin or store icon;
  - a flagged pill;
  - SEs on field against SEs on duty, with a bar;
  - one line naming the cluster's CM (or, for a city or dark store, the city and cluster it sits in).
- Cards are sorted by the share of flagged SEs.
- A card opens its SEs, and the map fits to them. The back button reads "All clusters", "All cities" or "All dark stores".
- The Nudge CM icon stays on each card; the VP still contacts CMs only.
- *My call:* "Not checked in" and "behind" counts were left off the cards to keep them to two lines; the KPIs above carry them.

## 7 Dec · VP "Is it working?" verdicts (user: "is giving actual useful insights … to actually show if their plan and their SEs, campaigns etc are even working or not"; then "do it, but make sure it is not text heavy, dont add why labels anywhere, and insights are shown in a way that it does not affect the responsiveness")
- You asked for these (from the proposal in `vp-insights-proposal.md`, approved):
  - **One "on pace" rule.** Command Centre, CM & Team and Territories now all say 4 of 7 CMs on pace (3 behind). Before: 5, 4 and "7 of 7 behind".
  - **SE target buffer divided out.** Territory pace for clusters, cities and dark stores no longer sums SE targets that carry the 15% buffer; that was why every cluster showed as behind.
  - **A verdict for each lever:** Targets, AI beat plans, Campaigns, Focus days, Incentives, Cohorts, Nudges, Interventions. Each shows a status pill, one evidence number against a fair comparison, one short driver line and one action. There is no "Why" label.
  - **Command Centre:** an "Impact by lever" AI card with the eight tiles replaces Executive briefing, which repeated the KPI row.
  - **Module pages:** a one-line verdict strip under the tabs, which replaces the page's old "who is behind" AI line:
    - Campaigns: Campaigns and Focus days
    - Beat plans
    - Targets & Incentives: Targets, Cohorts or Incentives, by tab
    - Nudges
    - Action Centre › Interventions
  - **Visits & calls:** the KPI row and AI line that repeated on all four tabs show on the first tab only.
  - **Design system:** §6.71 added.
- *My calls:*
  - The status words are Working, Partly working, Not working and Too early.
  - The Command Centre card is titled "Impact by lever".
  - The lever is named "Interventions" (not "CM interventions") so the title fits on a tablet tile.
  - The Action Centre's first tab gets no strip, because its KPI row already shows interventions working.
  - Products, Customers and Action Centre keep their KPI row: it sits above the tabs as the page summary, not repeated under each tab.
  - Territory drill: "Why it's behind" / "Why it is on pace" is retitled "Pace drivers".
  - Comparison baselines with no data source yet are sample figures and are marked as such in the code: untargeted shops' order rate (campaigns), self-fix rate without a nudge, and focus-day lifts.
  - The comparison sits in each tile's tooltip, not on the card, to keep it light.
- Published 7 Dec, v895 (1796659795-0215): index.html (one script line), mod-vpverdict.js (new), mod-vp.js, mod-vp17.js, mod-vp18.js, mod-vpses.js, mod-vpteam.js. Checked first that every JS file matched live before my edits.

## 7 Dec · VP Analytics + CM & Team: no subtexts, attention cards, All CMs / All SEs tabs back (user: "remove subtext from all of these sections bro, who asked you to add them"; "i dont understand SEs on page by target"; "in needs attention … these should be in cards scrollable, right side CTA like in my team in CM dashboard"; "WHERE DID ALL CMS AND ALL SES PAGE GO")
- Sales & Business Analytics overview: card subtitles removed (Risks and opportunities, Top clusters by pace and the rest).
- CM & Team Performance, "Needs your attention": each reason is now its own card in a scrolling list (max ~4 cards tall). Card = reason + count, one-line description, avatar stack + "N waiting on CMs", right-side "Nudge N CMs" button (same pattern as CM My Team). "View All" opens All SEs.
- Pace grid ("SEs on pace by target"): cells now read "on" big + "of N" small, like the rest of the dashboard; colour key and subtitle removed.
- All CMs and All SEs are back as tabs: Overview · All CMs (7) · All SEs (339).
- **My calls:**
  - The CM scorecard moved off the Overview into the All CMs tab (it was the "All CMs page"), titled "All CMs".
  - Subtitles also removed on every CM & Team card, not only the ones in the screenshots.
  - Analytics risk/opportunity rows: fixed-width value columns, reason wraps to two lines instead of being cut.
  - Attention avatars all get the same white ring (one was showing an orange cohort ring).
- Also in this round (user: "HOW WILL THE AMOUNT BE CALCULATED IF IT IS LOST DEMAND?", "only 2 kpis have sub text", "how is value lost even calculated"):
  - Products › Pitch & availability · **Lost demand** = units on order lines cut because the item was out of stock × that product's selling price, plus SE part requests for items the dark store does not carry × the average item price. It was cancellations × the ₹2,350 basket average. The KPI, the AI line, the product list and the where-it-ran-out drawer now add up to the same figure (₹3.46 L, was ₹17.2 L).
  - Cancellations by reason · **Value lost** = the sum of the cancelled orders' own values (was count × ₹2,350). The "Under 5%" and "At ₹2.35 K an order" footers are removed, so none of the three tiles has a footer.
  - Products bar lists: no divider after the last row.
  - Command Centre · Impact by lever: the subtitle moved into the title's tooltip. **My call** (you said no subtitles).
- Published 7 Dec, v896 (1796663512-8d8c): mod-vp17.js, mod-vpteam.js, mod-vpprod.js, mod-vpverdict.js. Each matched live (v895) before my edits.

## 7 Dec · Review skills and the full VP review (user: "you are just designing it… not thinking in terms of the user… create a skill… then the UI skill… then a detailed analysis for tomorrow")
- New skills `~/.claude/skills/partnr-ux-review` and `~/.claude/skills/partnr-ui-review`, used on every prompt before anything is called done.
- New tool `manager-dashboard/tools/ui-audit.js`. It measures overflow, overlap, squeezed or clipped text, tap size, last-row dividers, row heights, empty cards and design-system consistency at 1440 / 1024 / 768 / 390, then again with every AI block removed (`--shots` for full-page screenshots).
- Review and analysis written to `vp-ux-ui-review-7dec.md`: 15 cross-module number contradictions, Part A (Analytics, CM & Team, Customers, Products), Part B (every other module) and the proposed order of work. Nothing in it is built yet.

## 8 Dec · One source of numbers (user: "Fix the numbers first", N1 to N15 in vp-ux-ui-review-7dec.md)
- New `js/mod-vpmetrics.js`: `P.vpM()` holds the shared figures and `P.vpKpi()` draws the one KPI tile (value / month target, pace word on the A11 scale, change against expected by today). Sales & Business Analytics totals are the reference.
- N1 · Month-end gap is the net figure everywhere (₹39.8 L). Command Centre and Analytics risk cards had added up only the clusters behind (₹79.7 L).
- N2, N3 · Command Centre and Products show Retail GMV and Partnr GMV as the shared tiles. Products had shown "/ expected by today" and a growth % under "Behind pace".
- N4, N5 · New customers (1,287 / 3,748) and unique customers (9,139 / 15,612, the CM scorecard sum) are the same on Command Centre, Analytics and Customers.
  - **My call:** the Command Centre KPI row is now Retail GMV, projection, Partnr GMV, new customers, unique customers and CMs on pace. "Revenue earned" and "Target achieved" repeated Retail GMV, and "Ordering customers 10,938" was a third count.
- N6 · At-risk customers = no order for 15 to 59 days, from the customer book; their value = the sum of their own monthly sales (3,278 · ₹1.17 Cr) on Command Centre, Analytics and Customers.
  - **My call:** the Customers KPI "At risk or lapsed 6,840" is now "At risk 3,278" (lapsed is in the lifecycle bar), and Customers counts key accounts in every figure, as its Customer book tab already did (22,192 customers).
  - **My call:** the Customers KPI footers read "Ordered in 30 days · 57%" and "Worth a month · ₹1.17 Cr", and the labels drop "· Month" (the Month switch sits above them).
- N7, N8 · One SE base (all 339 SEs with a target) and one on-pace rule (`P.vpOnPace`): Team "SEs on pace" 55 / 339 = Targets "SEs on track". The pace grid shows Ravi with 47 SEs, as elsewhere.
- N9, N10 · Team Absence list: "Not checked in today" is renamed "Out 1 day" (17, plus 3 and 4 out longer = the 24 not checked in on Briefing). The KPI footer says "out 2+ days" (was 3+). Needs your attention counts every SE with that reason (Idle now 29, as in the Absence list). Briefing "Not working" is out of 323 SEs not on leave, the same base as SEs working now.
- N11 · Cohorts for the generated clusters follow performance, as North Cluster 1's real SEs do (data.js): Blue mostly ahead, Orange mostly behind, new joiners Green. They had been random, so every cohort averaged 85%. Pace by cohort now counts every SE in a cohort.
- N12 · One queue: Command Centre "Needs your attention" counts campaign requests as approvals (Approvals 5 · Escalations 4, as the Action Centre). The Action Centre's escalation list now holds the same four open escalations.
- N13 · Campaigns KPI footer: "Gross sales per ₹1 spent · ₹5.1", so it is not confused with "₹2.8 extra sales per ₹1" in Impact by lever. The Analytics AI line says "campaign-order sales".
- N14 · Payouts: the open week was shown as week 48 (24 to 30 Nov) though today is 10 Nov. Now week 46 is open, with the offered and projected payout from the shared payout model (₹1.49 L projected, as Incentive programs and Executive review). **My call:** the paid rows are weeks 45 to 43 (sample amounts).
- N15 · Briefing counts clusters behind with the same on-pace rule ("Clusters behind pace 3 / 7 · Second month running 2"). Section title "Clusters behind pace", subtitle removed.
- Command Centre: "Cluster managers on pace" renamed "CMs on pace", as on CM & Team Performance.
- Not changed: North Cluster 1's real Partnr GMV moves by about ₹0.06 L between page loads (live data timing), so a reload can show ₹75.6 L or ₹75.7 L; one load shows the same figure everywhere.

## 8 Dec · Field review fixes (VP) (published v901) (user: "Yes, do all", after the UX and UI review in field-module-ux-ui-review-8dec.md)
- **Cluster drill (B1, M2):** same KPI row as Beat plans (Sales from beats, New customers, Plan adherence, Visits per SE a day) and the same "Beat plans by city / dark store" table, for one cluster. The second visit-to-order figure is gone; it is only on Visits & calls.
- **Flagged SEs (drill):**
  - "New joiner" moved under the name (Health shows health only);
  - one 15% limit for short visits;
  - new **Nudge SE** action.
- **Nudge SE** (user decision 8 Dec: the VP can message and nudge SEs), next to Nudge CM wherever the VP sees an SE:
  - the Field activity SE card's action is now Nudge SE;
  - the SE pop-up has Nudge CM and Nudge SE;
  - Visit details has Nudge CM and Nudge SE;
  - the Flagged SEs table has a Nudge SE action.

  Each opens Send nudge with the SE chosen and an AI draft addressed to them.
- **Field activity (B3):**
  - The 5 KPIs go 3 + 2 under 1280px, 2 under 900px and 1 under 640px.
  - The SE list keeps 300px and stacks above the map under 1100px.
  - The map is clipped to its card.
- **Charts (B2):**
  - Cluster names wrap at spaces instead of being cut ("North 1", "Bangalore & Kerala").
  - On a phone the chart scrolls inside its card.
  - *My call:* removed the subtitle on Visits per SE a day (nobody asked for it).
- **Headers (m1):** on Field pages the title keeps its width and the header controls wrap below it.
- **Needs your attention (m2):** no line after the last row; rows become cards on a phone.
- **Repeats with the AI verdict strip (M1):**
  - the "1.3× more" line is removed from the plan-followed chart, because the strip says it;
  - the Reword suggested nudge no longer repeats the 39%.
- **Visits & calls (M3, M4, M5, m6):**
  - Visits and Calls that got an order show the rate against the goal (37% / 40%), with counts in the tooltip.
  - Footers read At goal, Close to goal or Below goal.
  - **Planned calls made** replaces Beat adherence, which repeated Plan adherence.
  - Sample keeps about 1 in 5 suspicious flags.
  - By CM counts unreviewed suspicious visits only, the same as Needs your attention.
  - The Visits and Calls tables list newest first.
  - *My call:* "Most planned calls made" at 90% or more.
- **Nudges (M6, M8, m3, m4, m5):**
  - "Your nudges to CMs with no reply" counts only nudges past the 4-hour rule; the sample has most CMs replying.
  - "Fixed after a nudge" is renamed **Fixed by the SE**, with its footer in words.
  - A change chip that rounds to 0% is hidden on all Field KPIs.
  - The log shows newest first with a down arrow.
  - Rules: parameter names wrap. The On / Off pill is the switch, replacing the pause icon. *My call:* the "How it's sent" column moved into Edit only, so the table fits.
- **Wording (m7):** "16 SEs off 2+ days" in place of "16 SEs not checked in".
- **More, published in v901:**
  - The two cluster charts (Visits per SE a day, Orders from beats by type) get a full-width row each, so all seven names fit. Avg sales by plan followed and Weekly orders share a row.
  - The Field activity 5-KPI row stays balanced at every width: 3 + 2 under 1280px, 2 + 2 + 1 full width under 900px, 1 column under 640px.
  - Rules table scrolls inside its frame on a phone.

## 8 Dec · Beat plans AI insight (artifact comment, published v901) (user: "the AI terminology can't be this way. The SEs have to mandatorily follow it. It should be an insight; this one has a generic header, then a tag, then 2 different types of sub texts")
- The AI verdict strip from `mod-vpverdict.js` ("AI beat plans · Working · 1.3× sales pace when SEs follow it") no longer shows on Beat plans. The one-line change is in that shared file.
- Beat plans' own AI line is now one insight that treats the plan as mandatory: how many SEs completed under 70% of their plan, what completing 90% or more is worth, then the lowest cluster and why, with Nudge CM.
- The strip style is unchanged elsewhere (Campaigns, Targets, Nudges, Command Centre). I asked the user about those in the comment reply.

## 8 Dec · Figma design system conformance + Beat plans header (user: "FIX ALL THESE… follow the Figma design system always" and the Beat plans screenshot "beat plan calendar and global filters cards heights dont match")

| Version | Page | Change | Who |
|---|---|---|---|
| 902 | Beat plans (VP) | Calendar button in the header is 36px tall, level with the period control and filters (it was 32px). | You (screenshot) |
| 902 | All VP and CM pages | KPI cards: 20px padding on every side (Figma card padding 20). Was 20/22/18/22 or 22/22/20 in refresh.css, controls.css, na.css, team.css, team2.css, mod-vp17.js. KPI and stat-card shadows removed (Figma: no shadow). | You ("follow the Figma design system") |
| 902 | Command Centre, Sales & Business Analytics, Products & Brands, Orders | Tiles: 12px on every side (Figma tiles), was 12 × 14 (`.sp-tile`, `.vs-oi`, `.vy-sti`, `.vp-aii`, `.sp2-tiles`). | You ("follow the Figma design system") |
| 902 | CM & Team Performance (VP) | Header scope line "7 CMs · 48 cities · …" removed: headers carry no data; the counts are in the KPI row. | Claude (Figma type rule: subtexts never start with a number) |
| 902 | All pages under 900 / 640px | Quick actions dock stops floating on tablet; period control scrolls in one row on phone. | Claude (Part A responsive findings) |
| 902 | — | `#/system` sheet (mod-system.js) removed; design-system.md is the only design system, generated from Figma. | You ("delete all other design systems") |

Note: the design-system checker had been reading a stale headless Chrome left on its port since 4 Dec, so its reports repeated old results. Fixed by stopping that process; reports are live again.
| 902 | Command Centre and other VP pages | KPI totals ("/ ₹13.2 Cr") and the pace word and change never split across lines; at 1024 the total moves to the next line as one unit. | Claude (UI review: "Cr" was left alone on a line at 1024) |

## 8 Dec · Beat plans KPIs to the Figma KPI card (published v904) (user: "Beat plans only")
- The four KPI cards on Beat plans are built to design-system.md 6.7: padding 20, label muted #687083, value Geist 30 with "/ total" in Geist 15 muted, foot "94% of target" (Geist 14 ink, then Inter 13 muted) plus the change (Geist SemiBold 14, green or red).
- Other VP pages and the cluster drill keep the shared VP card. Not changed, per the user.
- *My call (after the UX reviewer):* Sales from beats and New customers use the "With bar" kind (pace bar, tick = target for the period so far). Plan adherence uses "No target" (value / 90% and the change). Visits per SE a day shows "241 of 339 under the norm" with the change. Changes are relative (%) on all four. A change under 0.05% shows as a grey 0.0%. The tooltips say the target is for the period so far.

## 8 Dec · Beat plans page feedback (published v904) (user screenshots)
- **Beat plans pop-up, Day view:** the search, Cluster and City filters and the Day / Week / Month switch sit at the right end of the header, with the search left of the switch. The search and filters use the design-system controls (36 tall, 10 corners, #e6e9ef). The "Show all N SEs" button is gone, so all SEs show and the filters narrow the list. *My call:* the City filter is new and lists the cities of the chosen cluster.
- **Beat plans by cluster table:** the targets the plan exists for come first. The columns are now Cluster, Sales from beats (% of target, then ₹), New customers (% of target, then count), Plan adherence, Visits a day, Suspicious visits and Priority visits. The default sort is lowest sales first. *My call:* "Suspicious visits" is short visits plus drive-bys, with the visit count under it, in red when either is over its 15% limit. The tooltip says each one is a planned customer who was not really met. The cluster drill uses the same table, so it changes too.
- **Needs your attention:** the issue is no longer said twice. The Issue cell gives what is wrong, then where (e.g. "Plan adherence under 75%", then "Hyderabad at 73%, goal 90%"). The Why column is gone. *My call:* a new Sales gap column gives the ₹ the affected SEs or clusters are behind the beat sales target, with "At 77% of target" under it.
- **Charts:** "Visits per SE a day by cluster" is renamed "SEs by visits a day". It shares a row with Avg sales per SE by plan followed. Orders from beats by type shares a row with Weekly orders from beats. The rows are 3:2 so all seven cluster names fit, and they stack under 1100px. The shorter chart fills its card, so there is no empty half card. Labels sit on a two-line slot, so "Bangalore & Kerala" no longer lifts its bar. The top inset under the title is cut from 30 to 14. On phones the chart scrolls inside the card at 640 wide. *My call:* the last weekly bar is labelled "This week", since it is the week so far and not a drop.

## 8 Dec · Toolbar button 36 on every page (user: "Yes, every page", to "Should header buttons next to filters be 36px on every page?")

| Version | Page | Change | Who |
|---|---|---|---|
| 903 | Figma + design-system.md §6.1 | New Button size **Toolbar · 36** (Primary, Secondary, Ghost, Danger) for buttons in the page header beside the 36px filters / period control. | You |
| 903 | VP: Beat plans, Nudges, Campaigns · CM: Action Centre, Nudges, Beat Plans & Field, Live Tracking, Reports & MIS, Campaigns, Incentives & Payouts | Header button beside the filters is 36 tall (was 32). One rule at the component (`.hero2` / `.fbar` rows with filters), replacing the Beat-plans-only rule from v902. | You |
| 903 | Communications (VP) | Stays 32: its filter bar is empty, so no filter sits beside the button. | Claude (rule only applies where filters are shown) |
- **After the UX and UI reviews (8 Dec):**
  - KPI pace bars are Blue/60. Plan adherence's bar runs 0 to 100% with the tick at the 90% goal, and its foot reads "Goal 90%" plus the change.
  - The Week tooltip says "for the last 6 days", since PDAYS covers 6 days and not Monday to now. The last weekly bar reads "This week so far".
  - Suspicious visits turns red over 30% combined (15% each), and the tooltip says so.
  - The Sales gap header tooltip says the issues overlap, so the gaps do not add up.
  - Attention table at ≤900: one grid card per row. Review is right-aligned at every width. Numbers in the territory table are right-aligned.
  - Charts use the full cluster names. On phones, only the seven-cluster charts scroll, and the weekly chart's change pills are hidden.
  - Day view: at most two Key-target tags (priority first, then the largest, or "+N more" with the rest in a tooltip). The SEs furthest behind today's plan come first.
- **Open for the user:**
  1. Week on Beat plans means the last 6 days (shared PDAYS), but the weekly chart's last bar runs from Monday. Should the toggle mean Monday to now everywhere?
  2. The UX reviewer suggests a CM follow-up column in Needs your attention ("Ravi nudged 4 of 16 · 1 day ago" or "No action yet", with the button becoming Nudge Ravi).

## 8 Dec · VP Communications gets the global filters (user: "Yes, add filters", to "Should VP Communications get the Cluster, City and Dark store filters the CM has?")

| Version | Page | Change | Who |
|---|---|---|---|
| 910 | Communications (VP) | Cluster / City / Dark store filters in the header, like every VP page; "Send nudge" is now Toolbar · 36 beside them. | You |
| 910 | Communications (VP) · Messages and Calls | Conversations, calls, Needs your attention counts and the Approvals / Waiting pop-up follow the filters. | You |
| 910 | Communications (VP) | The National Distribution Head, the All CMs group and Announcements always show under any filter (they are national). | Claude (they belong to no one cluster) |
| 910 | Communications (VP) | "1 approvals asked of you" → "1 approval asked of you". | Claude (grammar fix found while testing) |

## 8 Dec · Beat plans KPI bars follow the Figma Progress bar (user: "Is this from the design system? didn't we have different components for the bars?")

| Version | Page | Change | Who |
|---|---|---|---|
| 910 | Beat plans (VP) · KPI cards | Bars use the Figma Progress bar state fills (green on pace, amber slightly behind, red behind) instead of one flat blue; each change has a trend arrow. | You |
| 910 | Beat plans (VP) · KPI cards | Colour follows the one pace rule used on Command Centre (on pace ≥99.5%, slightly behind ≥90%); the card feet words use the same rule. | Claude (UX review: three different thresholds before) |
| 910 | Beat plans (VP) · Plan adherence | Reads "83% / 90%"; the change is the point difference, shown with % (your 25 Nov "no pts" rule); tooltip says it is the average SE adherence. | Claude (UX review) |
| 910 | Beat plans (VP) · Visits per SE a day | Foot is "91% of norm" like the other cards; "241 of 339 SEs under the norm" moved to the tooltip. | Claude (one foot pattern on all four cards) |

## 8 Dec · Command Centre: Executive briefing is a pop-up (user, open conflict C1: "POP-UP"; C2 "KPIs before Needs your attention": "YES")

| Version | Page | Change | Who |
|---|---|---|---|
| 910 | Command Centre (VP) | "Executive briefing" button in the header opens the five briefing cards in a pop-up; each card's button closes it and opens the evidence drawer. | You |
| 910 | Command Centre (VP) · header | Greeting and the briefing button on the first row, filters and period on the second, so the greeting stays on one line. | Claude (the button squeezed the greeting to three lines) |
| — | Command Centre (VP) | KPIs already sit before Needs your attention (KPIs → Impact by lever → Needs your attention); no change needed. | You |
| 910 | Command Centre (VP) · briefing pop-up | Four cards that don't repeat the KPI row: Weakest target (and why), Clusters behind, Biggest opportunity, What is working. "Month so far", "Partnr share" and "SEs at risk" dropped; buttons named for what they open. | Claude (UX review: three cards restated the KPIs) |
| 910 | Command Centre, evidence drawer, Key risks (VP) | "Behind" now means not on pace (the KPI card's rule), so "3 of 7 behind" and "4 / 7 on pace" add up; it was "2 of 7" under a 90% cut. | Claude (UX review blocker) |

## 8 Dec · VP Targets split, and the 4 Targets blockers fixed (user: "Yes, split them and start on the blockers")

Review: `targets-allocation-vp-review-8dec.md`. Published as v906 (mod-vp3, mod-vp, mod-vpverdict, mod-vp13).

| Version | Page | Change | Who |
|---|---|---|---|
| v906 | Sidebar (VP) | Targets & Incentives became two pages, as on the CM dashboard: **Targets & Allocation** (`#/vptargets`: Achievement, Target setting, SE allocation, Change requests, Cohorts & gates, Published & history) and **Incentives & Payouts** (`#/vpincentives`: Schemes, Programs, Performance, Payouts). Old incentive links redirect. | You |
| v906 | Targets · Achievement, Setting, Allocation | KPI switch: Retail GMV · Partnr GMV · New customers · Unique customers (blocker 1). Achievement shows the four KPI tiles. | You (proposed fix) |
| v906 | Targets · Achievement | Table "Achievement by cluster", worst first. Columns: Month target, Achieved, Progress, On track?, Projected, Projected gap, Needed to close. | Claude (column names) |
| v906 | Targets · Achievement | One AI insight replaces the verdict strip (blocker 4). It names the KPI with the lowest national pace, its worst cluster and why, with a Nudge CM button. No strip on the other Targets tabs. | You (fix) · Claude (wording and how the KPI and cluster are picked) |
| v906 | Targets · Target setting | Suggested December = November **projected** sales × (1 + growth), with a "November projected" column (blocker 2). For new and unique customers: max(projected, best of the last 2 months) × 1.1. | You (fix) · Claude (the best-of-2-months value is a sample-data stand-in, projected × 0.96 to 1.06) |
| v906 | Targets · SE allocation | Each store shows "Store X · SE targets Y (115%)". SE targets add up to 115% of the store target, the same buffer as everywhere else (blocker 3). | You (fix) |
| v906 | Targets · SE allocation | The note "The split rule is still open with the client" is replaced by one line on the buffer. | Claude |
| v906 | Targets | Subtitles beside the Achievement, Setting and Allocation titles removed. "₹0 a day more" is now "—". Total row lines up with its columns. No divider after the last row at ≤900px. | Claude (review minors 13, 15, 16) |
| v906 | Targets · phones | Title rows wrap. The KPI switch scrolls inside itself instead of widening the page. | Claude |
| v906 | Incentives & Payouts | Keeps the old Incentives verdict strip for now. It is the same pattern you rejected on Beat plans, so it is up for removal in the Incentives review. | Claude |
| v906 | Upload targets, Payout dispute | Breadcrumbs point to the new pages. | Claude |

## 8 Dec 2026: Field, Beat plans CM follow-up, Nudges fix, Visits & calls restructure

**Beat plans, Needs your attention**
- Added a CM follow-up column (user: "Yes, add it"). It shows the CM with the most SEs in the issue and how many of those SEs they acted on. When the CM has not acted, Review becomes "Nudge <CM>".

**Nudges**
- Fixed "This page failed to load" (ign3 is not defined), published alone as v905.
- Replaced the verdict strip with an AI insight on how much more SEs fix after a nudge, with "Change nudge rules" (user: the strip "does not make sense"). The verdict strip is off on Nudges (mod-vpverdict.js `vpnudges: () => []`).
- "1 CMs" now reads "1 CM".

**Every Field page**
- The Needs your attention switcher (All / Clusters / SEs, All / CMs / SEs, All / Patterns / …) sits at the right end of the card header (user).

**Visits & calls (user, 8 Dec)**
- Tabs are now Overview | Visits | Calls. "Needs your attention" became "Overview", and the By CM tab is gone.
- Overview shows Needs your attention with the top 5 and a View all, then the "Visits and calls by CM" table, which keeps its drill into one CM's SEs.
- The Visits and Calls tabs carry the CM page's four infographics, read by CM:
  - Visit (or call) checklist, with an AI line naming the cluster lowest on the weakest step and Nudge CM;
  - Products pitched;
  - Promises and follow-ups by CM;
  - Visit (or call) to order conversion by CM.
  Each is followed by the list.
- Today / Week / Month sits left of the Cluster / City / Dark store filters in the page header, as on Nudges (one word added to the list in mod-vp17.js).

*My calls:*
- The checklist card has no "Visits · N" count next to its title (the header rule allows no data in titles).
- Clicking a checklist step opens a pop-up of each CM's SEs on that step, each with a Nudge button.
- Rows in Promises and Conversion open the Overview with that CM's SEs (`?cm=`).
- On VP sample data, an Order placed visit counts a pitched item as ordered by the CM page's own 55% rule, because twin visits often lack the order link.
- The gap between infographic rows is 16px.
- P.vcX in mod-visits.js also exports checklist, reco, VITEMS, CITEMS, ckRates, bar, TP, catNm and QT. These are read-only.

## 8 Dec · Targets follow-ups (user: item 1 "OK", 5 "remove", 6 "fix that")

| Version | Page | Change | Who |
|---|---|---|---|
| v907 | Targets · SE allocation | The 6 store cards are gone. "Needs your review" comes first: how many SEs get a rise above 25% (Cap at +25%) and how many get less than November (Keep at November). Then one searchable table of every SE: SE and dark store, November pace, November target, December target, Change. Cluster picker has "All clusters". | You (OK on review item 6) |
| v907 | Targets · SE allocation | New joiners' ramp (50%) is shared out over the other SEs in the store, so SE targets still add up to 115% of the dark-store targets. The note under the table gives both totals. | Claude (keeps blocker 3 true) |
| v907 | Targets · SE allocation | Exception wording, the +25% threshold, and capped rows showing "Capped" / "Kept at November" under the change. | Claude |
| v907 | Targets · Cohorts & gates | Internal note "Conflict still open with the client: 8 orders a day vs the 15-visit norm" removed. | You |
| v907 | Incentives & Payouts | Verdict strip removed from all four tabs. The Incentive programs tab has one AI insight: the live program that returns least, why, and Review program. | You (fix) · Claude (placement on Programs, wording) |
| v907 | Command Centre · Impact by lever | The Incentives tile links straight to Incentives & Payouts → Programs. | Claude |

**Review fixes, published as v908 (8 Dec)**
- **UX review fixes:**
  - When every cluster is within 5 points on a checklist step, the AI line calls it national and offers "Nudge all CMs".
  - The Nudges insight names the weakest nudge, with "Edit nudge rules".
  - The `?cm=` drill scrolls to the CM's SEs and clears when the URL has no `?cm=`.
  - "Suspicious, not reviewed" column.
  - "acted on N of M SEs".
  - The "no CM action" row has no follow-up cell.
  - Escalations say "N% of them" in place of "7 clusters".
- **UI review fixes:**
  - The attention switcher scrolls inside itself on a phone.
  - Infographic cards are auto height (stretched in pairs, lists scroll at 300px).
  - AI text is never clipped.
  - View all uses `.cc-va` with a 32px hit area.
  - CM table numbers are right-aligned.
  - Conversion colours follow the table's rule (red under 90% of goal).
  - The empty follow-up cell reads "No CM action yet".
- *Left out of the publish:* the local Communications filter change in mod-vpfield.js (not confirmed as mine).
- *Still open from the UX review (sample data and period logic):*
  - VP vs CM checklist rates differ for North Cluster 1.
  - Week and Month give the same "orders likely missed" and the same Nudges numbers.
  - Products pitched has no CM view.
  - Two CMs have more than 50 SEs.
  - ₹ formats with two decimals.
  - The Visits list order and value column.

**Field re-review fixes and your two comments (8 Dec, after v911)**
- **Your comments:**
  - Needs your attention: View all sits at the right end of the card header.
  - Visit checklist: the negative space under the paired cards is gone (the list fills the stretched card).
- **VP numbers now match the CM page for North Cluster 1:**
  - NC1 SEs read their own records; Visits & calls uses the CM page's 3-day window.
  - Orders likely missed counts one per SE, customer and kind, as the CM queue does.
  - Promises kept = done ÷ (done + overdue), over every promise of the SE's.
  - Products pitched no longer adds sampled orders.
- **UX fixes:**
  - The `?cm=` link scrolls to the CM's SEs, and "N more" in the escalation pop-up opens that CM's list.
  - Nudge names match the rule names ("Check-in not done", "Shops left on the plan", "Behind today's target", "Short visits"). The Nudges insight and the Reword suggestion open that rule's editor ("Edit rule").
  - "No response" includes seen with no reply, so the two response KPIs add up.
  - The AI line says "customer" for mechanic, and with one cluster in scope it names the CM's SEs.
  - The attention subline reads "Most per SE in X" (one basis).
  - Beat plans AI line: cause first, one ratio ("SEs who follow the plan sell 1.3× more").
- **UI fixes:**
  - Paired card titles share one line (36px header).
  - The By category / By CM switch has no ring.
  - Scroll lists align with their card padding.
  - Order column right-aligned, after What went wrong, with "No order" in place of blank.
  - Full cluster names in lists.
  - "Issue" header on every attention table.
  - "Partnr" keeps its capital in AI text.
  - The AI strip keeps its icon beside the text on a phone.
- **Your later comments:**
  - Call checklist and Call to order conversion by CM ("negative spacing"): the same pair fix applies on the Calls tab; both cards end at their padding.
  - Beat plans by cluster: the controls sit 16px above the table.
  - Field activity cards ("spacing between pill and nudge icon, a little more height"): 8px between the flagged pill and the nudge button, 16px top and bottom padding (card 111px, was 103).
  - Field activity cards ("wrong icon used for cities"): cities use a buildings icon in place of the location pin. *The icon is new in mod-vpfield.js; it needs adding to Figma.*
  - Beat plans KPI cards ("check spacing"): the gaps between cards were already an even 16px; inside each card the spacing is now 12px between header, number, bar and footer (was 12, 10, 10). *My reading of the comment.*
  - SEs by visits a day and Orders from beats by type: the AI insight opens from a ✦ button in the card header, no longer inside the card.
  - Gridlines (you, in chat: "gridlines everywhere"): light grey lines on the y-axis ticks behind every bar chart in the dashboard, set once in `css/controls.css` (`.dsc-cap .cap-a::before`).
  - ✦ on charts (you, in chat: "✦ on all charts"): every Field chart opens its insight from ✦. New insights for Avg sales per SE by plan followed and Weekly orders from beats. Charts in other modules are passed to the main design session.
    - *My call:* the Visit/Call checklist and Promises strips stay in the card because they carry a Nudge button.
- **UI round 5 fixes:**
  - Beat chart ticks sit on the gridlines (y axis matches the label row).
  - The chart baseline runs unbroken.
  - Field activity group cards: 16px right padding; "/44 SEs on field" at 12px in the muted ink; the value column is fixed so bars start at one x. The bar ends at the nudge button's column, not the card edge.
  - Products pitched fades at the bottom to show there is more. Conversion by CM no longer scrolls 4px.
  - View all stays on the title row up to 900px.
  - The Promises AI line no longer starts with a number.
- *Needs Figma:* gridlines on bar charts are not in the design system yet (§6.12). You asked for them; the pattern should go into Figma and the MD.
- **UX round 6 fixes:**
  - Field activity SE cards: when the "Behind" status comes from the CM's beat, the counts, the reason and the Nudge CM text come from it too, for example "13 visits left, time for 4". No more "0 visits behind" or "-1 visit behind".
  - Nudges: every SE's system nudges follow the CM page's log. Amit's SEs read it as is, and the sample SEs read their twin's, so each cluster's volume is in proportion to its SEs. Earlier days repeat about 6 in 10 of a day's nudges. NC1 Today still shows 124 sent and 80 of 112 fixed.
  - Cluster drill: Flagged SEs opens on "Flagged today", the same SEs as Field activity (29 in NC1); "Any flag this period" is an option. The Health column is gone.
  - Nudges attention rows lead with the count ("7 CMs", "6 clusters"), then the worst three names, then "+N more". "SEs ignoring 2 or more nudges" says "All in" when there is one cluster.
  - Rules: no space before "% of expected". The beat attention row is now "Drive-bys alone over 15%". The Behind schedule footer ranks clusters by share, not headcount. The suspicious row reads "N to review · N SEs".
  - *My calls:* the 6-in-10 repeat for earlier days; the drill opening on today's flags.
- **UX round 8 fixes:**
  - Field activity: Amit's SEs and the sample SEs, through their twin, take their activity pill, idle and location age from the CM's live data. Idle 2 h+ for NC1 is 5, the same SEs as Amit's map. Nudge texts follow the same idle.
  - Weekly off is no longer shown as leave. The card reads "Weekly off today", and the column is "On leave or off".
  - Nudges KPIs: "Opened" (seen, replied or fixed) and "Not opened" now add up, and "Opened" no longer repeats "Fixed by the SE". The log filter and badge use the same words. The cluster filter reads "Clusters ignoring more than India" and counts automatic nudges only.
  - The CM follow-up cell reads "Ravi acted on 3 of their 6 SEs" when the issue spans several clusters.
  - Rules read "6 or more short visits in a day" and "2 or more weeks in a row under 80% of target".
  - *My call:* idle means the CM's live status idle for 2 hours or more. Offline shows as "On break".
- **Fixes from the main session's UX re-review:**
  - The VP pages always read the CM's whole team for the nudge log, the CM queue and the rules (`vpRun` in mod-nudges3.js), whatever the VP's cluster filter. Before, the cluster filter emptied them: Maharashtra's week showed 52 nudges instead of 611, and Field showed "Nudged by CM 23/23".
  - Hand-offs that were already logged as a system nudge are no longer counted twice in the VP log.
  - *Shared files:* mod-nudges3.js gains `P.ngNeedAll`, and `P.ng3Today` and `P.ng3Rules` are unfiltered.
- **UI round 9 fixes:**
  - Edit rule pop-up: on tablet and phone, the Save footer stays below the form instead of covering it. The pop-up hides Threshold when a rule has none, and hides "If not fixed" for the Positive nudge.
  - Field activity Status menu opens from the button's left edge, so on a phone it no longer runs off the screen.
  - The Positive priority pill is green, as on the CM page.
  - Four rule messages are shorter, so the whole message shows in two lines.
  - CM follow-up cell: "No CM action yet" in both cases.
- **UI round 10 fix:** the Edit rule pop-up pairs the visible fields in order, so hiding Threshold or "If not fixed" leaves no empty half-rows.
- **Shared helper for the main session:** `P.vpfCmQueued(seId)` gives one "nudged by the CM" rule for every VP page. Each sample SE's twin now depends only on its id (a hash), not its list position, so mod-vp2 can call the helper while it builds the data. Because of this, the sample SEs' borrowed numbers shift a little (national Idle 2 h+ 40, Nudged by CM 107 of 186). NC1 is unchanged.
- **UX round 11 (PASS) minors:** "within 1 hour" (singular); the Edit rule pop-up offers Positive for "Incentive gate unlocked"; the SE rule "Far behind month target" reads "Month sales after the 15th under 25% of the expected pace" (the CM catalogue's meaning), so it no longer looks like the cluster rule's 85%.
- **UX round 10 fixes:**
  - The Nudge SE draft for "N visits left, time for M" now reads "you have 6 visits left and time for about 3. Which ones will you do first?", not "catch up". The CM-facing text uses the live idle hours too.
  - "Not opened by CMs" footer: names both CMs when there are one or two ("Vikram and Karthik"), otherwise "Oldest to X". It never says "Most" on a tie.
  - CM follow-up cell: counts only the SEs flagged today, since only they can be nudged. With none flagged it reads "None flagged today".
  - Idle hours round to the nearest hour, so 352 min reads 6 hours.
  - VP Rules: times show in hours ("No visit for 2 hours"). Messages are templates with no one SE's shops or figures, and "Consistently behind target" no longer says 3 weeks.
  - *My call:* the VP rule messages are new template wording, not the CM's AI drafts.
- **UX round 9 fixes:**
  - "Nudged by CM" now comes from the CM's own record for Amit's SEs and the sample SEs, through their twin. An SE still waiting in the CM's "Needs your nudge" queue counts as not nudged. This applies to the KPI, the card line, the drill "CM action" column, the Beat plans row and the Nudges row. Ritu, Neha, Sunil and Rakesh now read "Not nudged by Amit yet", matching Amit's page. The footer reads "Worst in X", not a number.
  - Idle SEs read "No visit for 6 hours", using the CM's live idle time, on the card, in the nudge text and in the map pop-up. The pop-up no longer uses the old sample idle, and the drill's "Idle 2 h+" flag uses the live idle too.
  - Drill Flagged SEs: the Nudge SE draft follows the flag shown in the row.
  - "CMs not nudging flagged SEs" opens Field activity filtered to those clusters, with the new status "Not nudged by CM". The status filter "On leave" is now "On leave or off".
  - Nudges KPIs: "Opened by the SE" uses the same base as "Fixed by the SE" (nudges to SEs). The third KPI is now "Not opened by CMs", out of the nudges and messages sent to CMs. The Opened change chip uses the same formula as Fixed.
  - Rules: the VP's SE rules are the CM's catalogue, with the same names, triggers, priorities, hand-over and messages. "Check-in not done" is Critical on both pages, and No activity at all, Absent without leave, Planned call not done and the rest are listed. The log's Nudge column uses the same rule names. The CM rules stay VP-only. The attention row and the filter both read "Clusters ignoring more than India".
  - *My calls:* "not nudged" means still in the CM's queue; the third Nudges KPI is the CMs' share.
  - *Shared files:* mod-nudges3.js gains `P.ng3Rules`, and its today log uses the rule names (RN).
  - *For the main session:* mod-vp2.js:61 `s.cmActed` is still random for the other VP pages (Team, SE pages).
- **UI round 8 fix:**
  - VP Rules table: it fits its frame only from 1281px up (was 901px). At 1024 the fitted columns cut rule names, so between 900 and 1280 the shared scroll inside the frame keeps names whole.
- **UI round 7 fixes:**
  - Behind schedule footer: "Worst in North Cluster 2" fits on one line. It ranks clusters by share; the longer "Highest share in…" was clipped.
  - VP Rules table: from 901px up it fits its frame. Actions is no longer sticky there, so it stops covering "If not fixed" and Status. Below 900px the shared scroll stays. This is a VP-only override, and the CM page is unchanged.
  - Drill Flagged SEs: the action column has no sort arrow.
  - Field activity group cards: the minimum height is 104px, down from the SE card's 140px, so no empty band.
  - Promises and follow-ups by CM: on a phone the row subtexts stay on one line, with an ellipsis.
  - *Left as is (already there before):* the 13–37px gaps above tables, which need a shared table-header fix, and the avatar ring colours.
- **UX round 7 fixes:**
  - Field activity cards and the drill now take every beat number from the CM's beat for Amit's SEs and their twins: visits done, planned, due, priority overdue, idle. The card, the reason and "Behind" always agree. The Behind tooltip states the CM's rule.
  - Plan adherence change: the drill and Beat plans use one last-period source, so the drill no longer shows a different change.
  - The Behind schedule footer says "Highest share in X" when it ranks by share.
  - Nudges, earlier days: each copied row draws its own response at about the CM log's fix rate. The weak-nudge insight needs 10 or more of a type and never prints "only 0%".
  - Nudges attention: "CMs not nudging" and "Clusters ignoring more nudges than India" are measured against the India rate. "SEs ignoring N or more nudges" grows with the period (2 today, 5 a week, 10 a month).
  - Today's VP-to-Amit messages are the ones on Amit's Nudges page ("From leadership").
  - Wording:
    - "Tell all CMs and SEs about restocked items"
    - "Drive-bys over 15% of visits"
    - The AI late-start count matches the Late start column.
    - Rules show 2 hours and 3 hours, not 120 and 180 min.
  - *Shared files:* `js/mod-beat.js` gets one added line (`P.bxEx`) and `js/mod-nudges3.js` one more (`P.ng3Vp`). Nothing else changed in either.
  - *Sent to the main session:* the round-7 findings on its own hunks (log-table filters, Set a new parameter lists, the "CMs and SEs" label, the Send nudge default, the map bubble counts and level).
  - *My calls:* the thresholds measured against India; the period-scaled "ignoring" bar.
- **UI round 6 fixes:**
  - Field activity group cards: the value column is 136px with no wrapping, so "33 /44 SEs on field" stays on one line and the bars still start at one x.
  - Evidence lines break between their parts, never inside one.
  - Promises and follow-ups by CM gets the same bottom fade as Products pitched.
  - *Needs Figma:* the ✦ card-header button is 24px here and on the Beat charts, but 28px in refresh.css. One size should be set in the design system.
- **UX round 5 fixes (VP numbers now match Amit's pages for North Cluster 1):**
  - Suspicious visits are counted as the CM's Needs review counts them: 3 or more drive-bys make one item per SE, and an away-from-shop check-in makes one item per SE and customer. NC1 shows 37, the same as the CM. The 1-in-5 thinning on other clusters is gone. The row is now "Suspicious visits not reviewed".
  - Nudges, Today, NC1: the log reads the CM Nudges page's own records. It shows 80 of 112 fixed by the SE. Sent is 124: the CM's 123 plus one VP nudge to the CM. Information-only nudges are left out of "Got a response" and "Fixed by the SE", as on the CM page.
  - Field activity: NC1 "Behind schedule" uses the CM's Today's beats status (25 of 45). Other clusters' sample SEs borrow their twin's status, the same way they borrow its visits.
  - One flagged-SE rule (today's attention) for Field activity "Nudged by CM", the Beat plans "Flagged SEs with no CM action" row and the Nudges "CMs not nudging" row. NC1 shows 20, the same as the CM's "Needs your nudge".
  - Off the field now uses the CM's rule: 3 or more days in a row with no check-in, read from the same check-in history as My Team's "Absent 3+ days". It was 2+ days.
  - ✦ on Products pitched (the most-pitched category that turns into orders least) and on Visit/Call to order conversion by CM (the lowest CM and the top reason for no order).
  - *My calls:* "flagged" means today's attention, on the Beat plans tab too. Off the field is 3+ days, the CM's rule. Sample SEs outside NC1 borrow their twin's beat status. Information-only nudges are left out of the response KPIs.
  - *Shared file:* `js/mod-nudges3.js` has one added line, `P.ng3Today`, which exposes today's CM nudge log. Nothing else in it changed.
  - Minor fixes:
    - The Field KPI footers read "All in North Cluster 1" with one cluster, and full names otherwise.
    - Weekly orders from beats and the Nudges deltas now differ by scope.
    - "No action yet" rows show "Last action never".
    - Send nudge pre-fills the filtered cluster.
    - The newest Visits rows mix clusters.
    - Rules no longer put a space before %.
- **UX round 4 fixes:**
  - North Cluster 1 keeps every suspicious visit, so the VP count matches the CM page (other clusters keep their thinned sample).
  - Only nudge types that have a rule are ranked for "Reword" / "Edit rule" (no dead end on "Stock back in").
  - With one cluster in scope, the Beat AI, ✦ insights, attention rows and suggestions drop "most / fewest / lowest".
  - "1 SE" is singular.
  - Chart axis labels read "N. Cluster 1 / 2".
  - The Nudges month uses the prototype date.
  - A tie in Promises names both clusters.
- **UI round 4 fixes:**
  - Beat plans by cluster fits at 1440 (column header shortened to "Short or drive-by").
  - On a phone, View all sits on the title row and the tabs wrap below.
  - The row chevron no longer covers Review or the last number.
  - Lists cap at 5.5 rows (the half row signals more) and show in full on a phone.
  - On a phone, Suggested nudges put the button under the text, and the CM drill bar wraps.
- **Round 3 review fixes:**
  - Promises by CM count only the tab's promises, as the CM page does (Amit: Visits 87%, Calls 82%).
  - The Promises AI names the lowest cluster with its rate.
  - Complaint customers are counted per copy.
  - With one cluster in scope, the AI and the attention rows name the CM.
  - The Beat plans column is renamed "Short or drive-by visits", shown as "N of M".
  - Pairs stack cleanly at 1024. Phone layouts: the attention header wraps under View all, and subtexts and category names wrap.
  - The Nudges KPI row goes to 2 columns, then 1.
  - Full cluster names on Nudges.
- *My calls:*
  - The By CM view of Products pitched gets a "Partnr share of pitches" header.
  - The Beat plans AI keeps the 1.3× cost from your earlier comment and drops the other numbers.
  - The ✦ button on chart cards is always visible (as on the Team page charts), not hover-only.
  - The other chart AI lines stay inside their cards until you say.

## 8 Dec · Targets: month on planning tabs, gate preview, tag removed (user: "go ahead with all three")

| Version | Page | Change | Who |
|---|---|---|---|
| v909 | Targets · Target setting, SE allocation, Cohorts & gates | The Today / Yesterday / Last 7 days control is replaced by "December 2026", the month being planned. Achievement and Change requests keep the period control. | You |
| v909 | Targets · Cohorts & gates | Gate form stays in Targets. Under the inputs, a live line shows what the gate would do: "At 8 orders on 80% of field days, 95 of 339 SEs miss the gate and lose about ₹3.99 L this month", with today's figures beside it when the inputs change. Saving copies the new values in. | You |
| v909 | Targets · Cohorts & gates | The preview is a sample model: each SE's share of field days with at least N orders, calibrated so the SEs flagged at risk today are the ones under 80% at 8 orders. Payout lost = their projected month payout × the cut. | Claude |
| v909 | Targets · Change requests | "Target change" tag removed from every card. | You |

- *8 Dec, v911 also:* Communications header lines up at 1024 / 768 / 390 (filters left, "Send nudge" on the title row); Needs your attention cards stay 3 in a row; Beat plans bars have 2px corners (DS radius XS). Claude (UI review).
- *Open for you:* the header "Executive briefing" (pop-up) and the sidebar "Daily briefing" page both say "briefing"; Figma Q8 (progress bar gradient vs "flat fills").
- *Follow-ups found in review, not built:* Communications Conversations card clips at 390; Command Centre KPI values wrap at 1024; "Back to briefing" after the evidence drawer; other pages still using a 0.9 / 0.97 behind cut (mod-vp10, mod-vp3, mod-vp7).

## 8 Dec · Checker hits and layout bugs (user: "Yes, continue")

| Version | Page | Change | Who |
|---|---|---|---|
| next | CM & Team Performance (VP) · KPI feet | Feet lead with a word: "Ravi furthest behind", "Far behind · 17", "Not working · 53", "Waiting on CMs · 56". | Claude (checker I1, number-led subtexts) |
| next | Sales & Business Analytics (VP) · AI strip | Opens with why the field is behind (missed planned visits), then the daily rate needed. "339 SEs selling" foot → "Across 339 SEs". Cluster on-pace counts use the one on-pace rule. | Claude (checker F, I1) |
| next | Action Centre (VP) · Interventions verdict | Says why the failed action did not move ("…because two stores still open after 10:00", sample reason). | Claude (checker F) |
| next | Later-phase screens (VP) | "Placeholder route" → "Later phase"; note in plain words. | Claude (checker I1 internal note) |
| next | Command Centre (VP) · KPI row | 2 across from 641 to 1099 so values and changes never break. | Claude (UI review at 1024) |
| next | Communications (VP) · phone | Conversation list full width; the empty pane is hidden. | Claude (UI review at 390) |
- *Left for you (CM, shared files):* Settings section titles sit outside cards (D11), Action Centre and Settings don't open with KPIs (K1), the CM nav name "Beat Plans & Field" is Title Case (A6).
- *Left because another session is editing them now:* Targets (mod-vp3) and Incentives (mod-vp7) still use 0.97 / 0.9 "on pace" cut-offs; Visits & calls AI lines over 3 lines.
- *Review fixes (UX review FAIL, same batch, next):* drivers AI states the ₹ value of the missed visits (missed × orders per visit × order size) instead of "closes most of the gap"; "Waiting on CMs" foot → "Not followed up" (Action Centre uses "Waiting on CMs" for explanations); "Most: Ravi, 16" foot removed; "78% of pace"; Far behind and Out 2+ days tiles open exactly those SEs with a filter chip; interventions verdict "got worse because two of its dark stores open only after 10:00 in the morning" (my sample reason), also shown under "No improvement"; screen map says Built / Partly built / Later phase; "Share of customer sales". Claude (UX review).
- *Still open:* Communications at 390: tapping a conversation shows the thread under the list with no Back. The code is in mod-vpfield.js, which the side chat is editing, so it is not in this batch.

## 8 Dec · Briefings merged; leaderboards on Command Centre (user: "Merge into one: daily briefing one"; "I also want the leader board in the command centre as well, like the CM dashboard")

| Version | Page | Change | Who |
|---|---|---|---|
| next | Command Centre (VP) · header | "Executive briefing" button and pop-up removed. | You |
| next | Daily briefing (VP) | After the KPI row, three cards from the old pop-up: Weakest target, Biggest opportunity, What is working, each with its button in the card header and the full AI text. | You (merge); layout is Claude's call |
| next | Daily briefing (VP) | The old "Clusters behind" card is not carried over: the page already has the Clusters behind pace KPI and table. | Claude |
| next | Command Centre (VP) · leaderboards | New row after Performance by cluster: CM leaderboard (all CMs) and SE leaderboard (SEs in the selected territory), the CM dashboard's podium for the top 3, then ranks 4–7, View all to CM & Team Performance. | You (ask); design copies the CM dashboard |
| next | Command Centre (VP) · leaderboards | Both rank on pace to target (the one on-pace rule), not raw GMV, so big clusters and big books don't win on size; ties on retail GMV. The CM dashboard ranks SEs on projected payout; the VP pages have no SE payout projection outside Incentives. No ▲▼ movement: there is no last-week rank in the VP data. | Claude (open for you) |
| next | Command Centre (VP) · leaderboards | Titles "This month's CM leaderboard" and "This month's top SEs" (like the CM's "This week's top earners"); values read "% of pace"; the CM board always shows all 7 CMs, whatever the cluster filter. | Claude (UX review) |
| next | Daily briefing (VP) | Month cards sit after the yesterday tables, next to Clusters behind pace; one number per AI line. | Claude (UX review) |
| next | Daily briefing (VP) · month cards | Each card shows its fact (value + what it is, e.g. "83% of expected by today · Unique customers") above the AI line, so it still says something with AI off. One card per row below 1280px (titles ran under the buttons at 1024); on a phone the button sits under the text. | Claude (UI review) |
| next | Command Centre (VP) · leaderboards | List rows show the value only ("of pace" stays under the podium values, Inter 11.5px); long CM names wrap instead of being cut. | Claude (UI review) |
| next | VP page headers · period switcher | Hugs its segments instead of stretching an empty track at 768; on a phone the segments share the width so none sticks out. | Claude (UI review) |
| next | CM & Team Performance / Command Centre (VP) · CMs on pace foot | Same foot on both pages: "Furthest behind · Ravi". | Claude (UI review) |
| next | CM & Team Performance (VP) · SE list filter line | "Showing SEs under half of their target" reads as one label. | Claude (UI review) |
| next | Action Centre (VP) · tables on tablet/phone | A Command Centre (CM) row rule was turning VP table rows into a 2-column grid, pushing CM, When and Result off screen at 768/390. VP tables stay tables and scroll inside a hairline frame. | Claude (UI review) |
| next | Daily briefing (VP) · month cards | Fact line leads with the subject ("Unique customers 83% of pace", "Customers who stopped ordering 3,278", "Ahmedabad 112% of pace"); the AI line no longer repeats that number and says why ("Last month's buyers are not coming back.", "Worth up to ₹1.17 Cr a month…", "Its first-order playbook brought 156 new customers…"). | Claude (UX review) |
| next | Command Centre (VP) · leaderboards | Whole percents on both boards; ties are broken on retail GMV in the order. | Claude (UX review) |
| next | CMs on pace foot (Command Centre, CM & Team) | "Furthest behind · Ravi (Hyderabad)". | Claude (UX review) |
| next | CM & Team Performance (VP) · far-behind list | Filter line "Showing 17 SEs far behind: under half of their expected sales by today"; the KPI AI uses the same words (was "under half of target", which read as the month target). | Claude (UX review) |
| next | Action Centre (VP) · tables on tablet/phone | Column headers show again and the hairline frame shows the table scrolls. | Claude (UX review) |
| next | Beat plans (VP) · Field activity list | Icons by level: a map for clusters (was a stack of layers), a building for cities, a store for dark stores. Lives in mod-vpfield.js, so it goes live with that file's next publish. | You (comment "wrong icon used for cities") |
| next | Beat plans (VP) · Field activity list cards | 12px between the flagged pill and the nudge button, both on the card's 20px right edge (was 8px, button 4px further right); padding 20, cards 140px tall (were 126). mod-vpfield.js, goes live with that file's next publish. | You (comment "spacing between pill and nudge icon, a little more height") |

- *Also 8 Dec:* client prototype (partnr-manager-proto.web.app) reviewed against our VP dashboard; gap list in `vp-prototype-gap-list.md` (10 missing, 10 partly covered, 3 client questions). Nothing built from it yet.

## 8 Dec · Targets & Allocation and Incentives & Payouts: remaining gaps (user: "Do it") · v912

| Version | Page | Change | Who |
|---|---|---|---|
| v912 | Incentives & Payouts · all tabs | Payout per cluster now adds up to the programs' payout this month (₹6.98 L); projected and paid figures come from the same weekly roll everywhere. | Claude (the scaling method) |
| v912 | Incentives & Payouts · Payouts | Week labels fixed (week 46 = 9–15 Nov); AI insight moved to the top; it names the cluster with the most payout at risk this week, with Nudge CM. | Claude (insight choice) |
| v912 | Incentives & Payouts · Performance / Programs | One AI insight on Performance (clusters paying without growth, Nudge CM); the contradicting "₹ per ₹1" insight on Programs removed. | Claude |
| v912 | Incentives & Payouts · Schemes & payouts | Subtitles removed; duplicate "Escalated payout disputes" list removed; gate figures per cluster use the same gate rule as Targets. | Claude |
| v912 | Incentive program detail (`#/vpprogram/:id`) | Built: status, payout this month, SEs earning, result; rules with Edit / Pause / Launch; result since launch; earners by cluster (sample split); history. Program rows open it. | Claude (layout, sample split) |
| v912 | Targets · Change requests | Each card shows store pace, cluster target before → after and "N days ago"; Reject asks for a reason; tag removed. Requests use real stores. | Claude (store data) |
| v912 | Targets · Cohorts & gates | "SEs by cohort" table (November cohort, December cohort, suggested move), Accept all, Lock for December; Bulk assign removed. Suggestion rules: Orange ≥105% pace → Yellow, Yellow ≥115% → Green, Yellow <75% → Orange, Green <75% → Yellow; new joiners and Blue unchanged. | Claude (the rules) |
| v912 | Targets · Published & history | Built: version table (version, month, published, by, method, Retail GMV target, change); sample v1–v4 plus any uploads. | Claude (sample versions) |
| v912 | `#/vpallocate` | Redirects to Targets → SE allocation instead of a placeholder. | Claude |

- *Still open, need your call:* re-seed so no CM has more than 50 SEs (Maharashtra 68, shared data); cohort colours vs the SE app; Command Centre "Incentives" tile still uses the older return method.
| next | Beat plans (VP) · Beat plans by cluster | Header row gets the standard 12px top and bottom, so title → table is 19px like All CMs and Order health (was 23px, with the title 12px higher than in other cards). | You (comment "check spacing between header and table") |
| next | CM & Team Performance (VP) · All CMs table | New SEs column after CM: team size, with how many are working now (same rule as the SEs working now KPI). The table gets the CM search too. | You ("All CMs table should have a column for how many SEs are under them") |
| next | CM & Team Performance (VP) · All CMs | Table / card switch at the top right, as on the CM's All SEs. A card shows the CM, cluster and SE count, the table's pace pill, the % of plan, one plain line on why (SEs at risk, or flags not followed up) and Nudge. My call, after UX review: no AI box (7 Dec rule: no AI lines on VP CM & Team cards) and no Open button (the card opens the CM). | You ("Need a card view for All CMs as well") |
| next | CM & Team Performance and Command Centre (VP) · CMs on pace foot | "Furthest behind · Ravi (Hyderabad)" became "Lowest pace · Ravi, Hyderabad" so it fits on one line (check.js I1). | Claude (check.js) |
| next | Visits & calls (VP) · Visits / Calls tabs | Renamed Visit log and Call log (tab and table title). Cluster, City and Dark store filters next to Issue. They share state with the page header filters, so the two always agree; choosing a cluster narrows the city list. | You ("rename the section as Visit log, give option to filter by city, cluster etc, same for call log") |
| next | Nudges (VP) · Send nudge | "AI draft" moved out of the bold label into helper text under the message (Caption/M, per the DS). The CM / SE dropdown became the CM dashboard's people list: photos, search, everyone ticked, untick to leave out, Select all / Clear all. "CMs and SEs" lists both, CMs first. My call, after UX review: only the people the nudge applies to start ticked (Behind today's target ticks SEs behind plan and their CMs), Select all / Clear all act on the search results, and CMs get their own message (one box each for CMs and SEs). The button says who it goes to. | You ("too bold, does not follow the design system"; "add SE images, and CM images"; "for CM and SEs list should open for the names") |
| next | Nudges (VP) · Needs your attention table | Column widths fixed: Who gets 38% so names stay on one line, headers start over their content (Who was right-aligned), Priority 128px, Review in a 112px right column. | You ("so many spacing and alignment issues in the needs attention table") |
| next | Nudges (VP) · Rules and parameters › Set a new parameter | Send to has a third option, Both SEs and CMs. It sets the parameter in both lists. With Both, a second field "Message to the CM" appears (one message per check, listing the CM's SEs; if not fixed it comes to you). | You ("option should be send to both SEs and CMs") |
| next | Beat plans (VP) · Field activity map | The map follows the Clusters / Cities / Dark stores switch: one bubble per cluster, city or dark store until you zoom in close, and a bubble opens that group's SEs in the list. My call: dark-store bubbles are small, pushed apart only a little and marked with a red ring instead of a count badge, so 127 of them stay readable; city bubbles are pushed apart less than clusters. | You ("the map view should change when clusters / cities / dark stores are selected") |

## 8 Dec · Targets restructured, Achievement cards, Incentives overview, Visits & calls fixes (user comments and chat) · v913–v914

| Version | Page | Change | Who |
|---|---|---|---|
| v913 | Visits & calls (VP) | Live: View all at the right end of the "Needs your attention" header; no empty space under the Visit/Call checklist and conversion cards. Published as live + only the Visits & calls part of the local file (Beat plans AI wording and Nudges edits left out). | You (comments, "publish now") |
| v914 | Targets · Achievement | "Achievement by cluster" is one card per cluster (name, CM, pace pill, achieved / target, pace bar with today's marker, % of target and ahead/behind, then Projected, Projected gap, Needed a day), worst first; card opens the CM. Pill uses the shared on-pace rule (P.vpTag). | You (ask); layout Claude |
| v914 | Targets · tabs | Tabs are now Achievement, Targets, SE allocation, Change requests. Cohorts & gates and Published & history tabs removed (old links open Targets). | You |
| v914 | Targets · Targets tab | Shows the targets in force: November targets for all four KPIs by cluster (Published · v4), this month's cohorts and gate, and the published versions table. No period control. Header button "Set December targets" (then "Continue…" / "View December targets"). | You (ask); content Claude |
| v914 | Set December targets (new page `#/vptargetset`) | Full form in 4 steps: Cluster targets (number fields, one "Suggested from" select, target switch, upload per-SE file) → Cohorts (SE table, suggestions, Accept all) → Fair-workday gate (with impact preview) → Review and publish (4 summary tiles, then Publish with a confirm). Publishing fixes December cohorts and saves a changed gate as a new version. No Approve step. | You (ask); steps and summary Claude |
| v914 | Incentives & Payouts · Overview (new first tab) | KPIs (payout this month = programs + weekly cohort rewards, SEs earning, cleared this week's gate, weekly rewards projected), one AI insight (cluster paid above its sales share), donut "Where the payout goes" with cards below, weekly cohort rewards bars (offered vs paid), payout vs sales share by cluster, weekly gate by cohort, at-risk SEs by cluster. | You (complaint: no infographics); choice of charts Claude |
| v914 | Incentives · data | Payout per cluster and program earners now split the national total (filters no longer put India totals in one cluster). Launch/Resume asks for confirmation. Empty values show ₹0 / Not live instead of a blank. History v3 → v4 change now −1%. | Claude (UX review blockers) |
| v914 | Beat plans · Beat plans by cluster | 16px between the title row and the table (was 1px), only on this table and its Cities / Dark stores views. | You (comment) |
| v915 | Incentives · Overview | "Payout against sales by cluster": short cluster names under the bars (full name on hover) and the chart scrolls sideways under ~700px instead of overlapping names; overview cards no longer let hidden tooltips push the page sideways on phones. | Claude (UI audit) |
| v915 → v916 | Beat plans · KPI cards | An 8px pace-bar override went out in v915 and was taken back out in v916: the Beat plans session owns this comment and sets all in-card gaps to 12 in its own file. | Claude |
| v917 | Targets · Achievement cards | Partnr GMV achieved per cluster now comes from the same cluster figure as Command Centre (was the SE sum, off by up to ₹0.3 L). "Needed a day" is now the daily rate still needed to hit the target, with "Current a day" beside it (was the extra above current pace). AI line names one cluster only when it holds most of the gap, two when they are within 10%, none when one cluster is in scope. | Claude (UX review) |
| v917 | Targets · Targets tab | National table, cohorts and form ignore the Cluster / City / Dark store filters, which are hidden on this tab and on the form (filtered views showed ₹0 for other clusters). After publishing, a line says December starts on 1 December (with the new gate if changed); November keeps its gate until then. | Claude (UX review) |
| v917 | Cohorts (Targets, Payouts, Overview) | One cohort assignment everywhere: the SE model CM & Team uses (Blue 53 · Green 30 · Yellow 126 · Orange 130); Green described as "New SEs" (KPI definitions: Green = new). | Claude (UX review) — please confirm what Green means |
| v917 | Set December targets | Opens as `#/vptargetset/december` with the "Targets & Allocation / Set December targets" breadcrumb, Targets & Allocation lit in the sidebar, Cancel in the footer. Money columns all in ₹ L like the input. Review step and publish confirm show all four December targets; "changed by hand" counts any of the four. Copy fixed ("…and fixes everyone's December cohort"). Publish confirm keeps no Cancel (3 Dec rule: the cross closes pop-ups). | Claude (UX review) |
| v917 | Incentives · Overview / Payouts / Programs | Payouts opens with "Payout this month": total (same as Overview), programs MTD, weekly paid, weekly earned. Programs tile renamed "Program payout MTD". Neutral KPI footers grey. Weekly gate by cohort uses state colours (at risk red) with a matching legend. At-risk list sorted and drawn by share, showing "45 of 47 · 96%". Payout vs sales chart uses full cluster names. | Claude (UX review) |
| v917 | Program detail | Order incentive target reads "None · paid on every qualifying order" (was blank); Earners by cluster numbers right-aligned. | Claude (UX review) |
| v917 | Targets · cohorts step | Nobody is suggested into Green any more (Green = new SEs); Yellow well ahead of target is suggested for Blue, Blue under 75% for Yellow. | Claude (UX re-review) |
| v917 | Set December targets · review | A December total below November shows in red, and each KPI tile says how many clusters are set below November. All India row in ₹ Cr. History method notes "· N clusters edited". | Claude (UX re-review) |
| v917 | Achievement AI · Incentives | When two clusters share the gap, the action is "Nudge 2 CMs"; with one cluster in scope the reason stays. Payouts total footer "Programs plus weekly rewards"; donut shares add to 100%; payout runs amounts right-aligned. | Claude (UX re-review) |
| v917 | Targets / Incentives / program pages · responsive | Tables keep their numbers at ≤900px and scroll inside their frame (the shared row-card rule hid every value). Form footer wraps on phones; publish confirm scrolls on phones; Achievement switch is 2×2 on phones; December column second in the cohort table. | Claude (UI review) |
| v917 | Same pages · 1440 | Card title to content 16 (was 30–32). Payout this month and review tiles use the stat-tile spec. Version and cohort tables framed, numbers right-aligned. Cluster card names truncate beside the pill. Round cohort dots, 8px between program buttons, chevron room on row tables, one gate field width, KPI labels shortened ("Cleared the gate", "Rewards projected"). | Claude (UI review) |
| v917 | Achievement cards · tiles | Cluster names stay on one line (header gap 4, pill unchanged), so "North Cluster 2" no longer wraps or cuts. Stat-tile border left at the card border #e8ebf1, which the global sweep sets anyway (DS open question Q2). Published as v917 (1796717794-52f8): mod-vp3, mod-vp7, mod-vp13 only. UX and UI reviews PASS. | Claude (UI review) |

- *Still open:* Schemes, Programs, Performance and Payouts tabs are still mostly tables (Overview carries the charts); SE allocation and Change requests kept until you decide (sources: VP-32 proposed, VP-16 client-confirmed). Green cohort mislabelled "New SEs" in v917: the Q&A PDF (p2) says Green is a cohort newly added this month, metrics unconfirmed. Left as is on user's call (8 Dec); fix the label and the "no one suggested into Green" rule later. Deferred: shared "Unique customers" KPI label, ±1 rounding (3,749 vs 3,748), "On pace" vs "On track", avatar ring colours.

## 8 Dec PM · Your answers on the status list + UI review of the morning batch

| Version | Page | Change | Who |
|---|---|---|---|
| v919 | All VP pages (sample data) | At most 50 SEs per CM: Snehal (Maharashtra) 68 → 50, Arjun (Bangalore & Kerala) 56 → 48; Vikram 41 → 48, Karthik 44 → 50, Ravi 47 → 49, Hetal 35 → 46. Total stays 339. The Partnr oil slab request now says 50 SEs. | You ("MAX 50 PER CM") |
| next | Nudges (VP) · Needs your attention | Cards, not a table: one card per issue with the people's photos, the issue as a sentence, up to three names and Review. Same card as Communications' Needs your attention. | You ("I want cards not a table") |
| next | Same | *My call:* the All / CMs / SEs switch and the priority pills are gone (four cards at most; worst first). | Claude |
| next | Same | "SEs ignoring N or more nudges" needs 3 today / 7 a week / 14 a month (was 2 / 5 / 10): 30 SEs a week fell to 1. The CM rows already compare with India. | You ("tighten the thresholds? yes") |
| next | CM & Team · All CMs, card view | Same header as the table (title, search, view switch, download); the search carries across views. Subtext on one line, "Hyderabad · 49 SEs" (no "cluster" added). Nudge at the foot of every card. "% of plan" at Geist 18/24. | Claude (UI review) |
| next | CM & Team · All CMs, table | Fits its frame at 1440 (columns 10px apart, was 20; "41 working" under the SE count). | Claude (UI review) |
| next | Nudges · Send nudge | "Send to 7 CMs and 339 SEs" without the double gap; Select all / Clear all in sentence case; no cohort rings in the people list; SE rows read "SE · store"; list search in body text; the "AI draft" note shows only once a draft fills the box. Footer no longer floats over the fields on tablet and phone (also Set a new parameter). | Claude (UI review) |
| next | Set a new parameter | "Message to the CM" → "Message to CMs", the same as Send nudge. | Claude (UI review) |
| next | Beat plans · Field activity map | Bug fix: SE dot groups were drawn on top of the city bubbles (my earlier note code split an if/else). At country zoom, cities closer than two bubbles merge into one ("Delhi and 3 more cities") that zooms in. On phones the "Zoom in…" note sits under the controls. | Claude (UI review) |
| next | Visits & calls · Visit log, Call log | Under 1180px the Cluster / City / Dark store dropdowns hide (the page-header filters set the same thing), so the tools stay on one row. At desktop they stay, as you asked. | Claude (UI review) |
| — | Header filters vs buttons | Checked: page-header filters, period control and header buttons are all 36px on Beat plans, Nudges and Command Centre. No change. | — |
| next | CM & Team, SE pages, Command Centre (VP) · "nudged by CM" | An SE counts as nudged only when not waiting in the CM's Needs your nudge queue (was a random draw); sample SEs follow their twin, the same rule as Field, so Team and Field agree per SE. Nationally 81 of 138 flagged SEs (was 78). | Claude (field session's UX round 9) |
- **After the UX review (8 Dec PM):**
  - Attention cards use one word, "not opened": "1 CM has not opened your nudge in 4 hours" (the log filter uses the same 4-hour rule), "4 SEs have not opened 7 or more nudges" with their names, "N clusters leave more nudges unopened than India". The SE filter lists only their unopened nudges.
  - Review scrolls to the Nudge log and focuses it. A lone card keeps its column width. With nothing to show, the section says "Nothing needs you in this period."
  - "Most in X" only when one cluster has over half; otherwise "Across N clusters" (KPI footers too).
  - Map: every bubble's red badge counts flagged SEs among the SEs on that bubble, leaving out those on leave. Cities merge only when closer than 30px (17 bubbles at country zoom, was 9).
  - All CMs: cards say "Ask Ravi for a plan" under 90% of plan, as the table does. Off field reads "18 of 46 on duty", so working, off field and on leave add up.
  - Send nudge helper text matches To (CMs only: "Ticked: CMs with SEs behind their plan today").
  - *My call:* cluster sizes scaled with the new SE counts (sales per SE ₹1.0–1.5 L across clusters, was ₹1.0–1.95 L). National GMV totals move slightly. Ahmedabad has 17 dark stores (was 13) for its 46 SEs.
  - *Open:* the Command Centre's red/yellow/green team bar and the CM card's "at risk" count use different models (the client's Red/Yellow/Green bands vs our health score). This is the open RYG question.

## 8 Dec PM · KPI card subtext and height (your reference picture)

| Version | Page | Change | Who |
|---|---|---|---|
| next | All VP pages, every KPI card (page and tab level) | The line under the number is now the change against the last period: a coloured arrow and change (green good, red bad; for costs, cancellations and things waiting, up is red), then "vs yesterday / vs last week / vs last month / vs prior week" in grey regular 13px. Flat reads "No change". | You ("Change vs last period") |
| next | Same | The old status lines ("Behind target, 92% of expected by today", "₹4.8 L asked in total", etc.) move into the card's tooltip and title; nothing is lost. | You (recommended option) |
| next | Same | Every KPI card is 159px tall, the height of the CM & Team cards. Beat plans' "/ target" small text no longer stretches its cards to 162px. | You ("All VP pages") |
| next | Orders, Customers, Products, Beat plans and other six-card rows | *My call:* six cards in a row only from 1600px wide; 3 per row below that, 2 on phones. At 1440 the six cards were 180px wide and the change line was cut. On phones the period label sits under the change. | Claude |
| next | Orders | *My call:* "vs prior week / vs prior month" (was "vs previous 7 / 30 days"), so it fits. Same wording for every "Last 7 days" period. | Claude |
| next | Where the data keeps no earlier value (lapses, disputes, waiting requests, adoption and similar) | *My call:* the "last period" value is a fixed sample value, the same on every page for the same KPI. National sales KPIs use the real previous figures, so Command Centre, Analytics, Targets, Products and Customers agree. | Claude |
| next | Beat plans | *My call:* the small progress bar under the four Beat plans KPIs is gone, the same as every other KPI card; "x% of target" moved into the title. | Claude |
| next | tools/check.js | The "subtext led by a number" check skips the KPI change line, which you asked to lead with the change. | Claude |
| — | Figma | Not done: the Figma file is view-only for me now (edit access denied), so the new KPI foot is not in Figma and design-system.md is not regenerated. | Needs your access |

## 8 Dec PM · Incentives & Payouts charts (Payouts, Programs, Schemes & payouts)

| Version | Page | Change | Who |
|---|---|---|---|
| v918 | Incentives · Payouts | New chart "Weekly reward by cluster": stacked bars showing cleared the gate, near the gate and at risk (₹), sorted by ₹ at risk. Bars open the at-risk SE list. The AI line now names the cluster with the most ₹ at risk. | You ("add charts") + Claude (which chart) |
| v918 | Incentives · Incentive programs | New chart "Return by program": extra sales per ₹1 paid, with Working / Marginal / Not working in the label. Rows open the program page. | You + Claude |
| v918 | Incentives · Incentive performance, program pages | *My call:* one measure of whether a program works (extra sales per ₹1) across the tabs, the program page's Result tile and Command Centre. New "Extra sales per ₹1" column. | Claude |
| v918 | Incentives · Overview | *My call:* "Weekly reward at risk by cluster" ranks clusters by ₹ at risk. The donut by cohort was removed. Gate states use one red, amber and green in every chart, stacked in the same order. | Claude |
| v918 | Incentives · Schemes & payouts | Each scheme approval card now has a cap meter: local schemes used this month, this scheme and what is left, with the amounts in its key. A new line compares the scheme's cost per SE with the cluster's program payout per SE so far. | You ("charts on Schemes & payouts") + Claude (which chart) |
| v918 | Incentives · Schemes & payouts | New chart "Fair-workday gate cuts by cluster": the estimated ₹ cut and the SEs at risk, ranked. Rows open the CM page's delivery tab. | You + Claude |
| v918 | Incentives · Schemes & payouts, Overview | *My call (UX review):* "Payout" became "Program payout" where weekly rewards are not included. The gate columns now say "fair-workday gate" so they are not mixed up with the weekly gate. | Claude |
| — | Open | `P.vpProgRoi` (mod-vp7) copies the formula in mod-vpverdict.js; if one changes, the other must too. Seed data: 60% of SEs at gate risk; Maharashtra (68) and Bangalore & Kerala (56) are above the 50-SE cap. The cap numbers on scheme cards are fixed sample values. | Needs your call |

- **After the UX re-review (8 Dec PM, second round):**
  - CM & Team: "Flags acted" and "flagged SEs not followed up" use the Beat plans set: SEs on duty that need attention today, and "acted" = nudged by the CM. Both pages now read 186 flagged, 79 not followed up.
  - CM & Team: "Working now" and "Off field" come from the same per-SE state as Beat plans (off field = not checked in or idle 2 h+). Both pages read 66 off field.
  - Beat plans map: a city or cluster bubble's red badge counts every flagged SE on duty there, as its card does, including SEs not checked in (the tooltip says how many). Bubbles merge at 42px (was 30), so they no longer overlap at country zoom.
  - All CMs: the pre-filled nudge is about the problem the card names ("7 SEs in your team are at risk…" when the card says "7 SEs at risk").
  - CM page AI line: an on-pace team reads "Amit Joshi's team is on pace; 12 flagged SEs have not been followed up" (no longer "on pace, mostly because" a problem), and "1 SE is at risk".
  - *My call:* sample target scale per cluster 1.03 / 0.98 / 1.02 for Vikram, Arjun and Ravi (were all 1.01), so no two CMs show the same target.
| v918 | Orders · Order log | Export is back to the right of the filters (your comment). The table's own toolbar had kept it after the 3 Dec row-count change. | You (comment) |
| v918 | Orders (CM) · Order log | Comment: Export sits at the right end of the filters in every state; before, if the table toolbar held anything else, Export stayed inside the table. | You (comment) |

## 8 Dec PM · Incentives: Overview and Schemes & payouts merged

| Version | Page | Change | Who |
|---|---|---|---|
| v919 | Incentives & Payouts | The "Schemes & payouts" tab is gone; its content is on Overview. The pending-scheme count moved to the Overview tab. Old links to the schemes tab open Overview. | You ("overview and schemes should be clubbed") |
| v919 | Incentives · Overview | *My call:* order is KPIs → AI line → Scheme approvals (the decision) → payout charts → gate charts → Fair-workday gate cuts → Payout oversight table. | Claude |
| v919 | Incentives & Payouts | The "Incentive performance" tab is gone; its content is on "Incentive programs". Old links to it open Incentive programs. Tabs are now Overview, Incentive programs and Payouts. | You ("incentive performance and programs should also be clubbed") |
| v919 | Incentives · Incentive programs | *My call:* order is program KPIs → AI line → Return by program → Incentive programs for SEs (the list you manage) → Results by program → Results by cluster. "By program" and "By cluster" are renamed "Results by program" and "Results by cluster". | Claude |
| v919 | Incentives · Overview | *My call (UX review of the merge):* cut "Payout against sales by cluster" (the cluster answer is on Incentive programs → Results by cluster) and "Fair-workday gate cuts by cluster" (it repeated the Payout oversight table); the gate rule now sits under that table. The AI line names the cohort most at risk of the weekly gate and why. KPIs renamed "Cleared the weekly gate" and "Weekly rewards projected". | Claude |
| v919 | Incentives · Incentive programs | *My call (UX review):* results come before the list you manage. Results by program lost "Extra sales per ₹1" and "Read" (the Return chart shows both). The program list lost MTD payout and SEs earning (in Results). Notes moved inside their cards. | Claude |
| v919 | Command Centre, Programs verdict card | Payout dispute items open Payouts (they opened the old schemes tab); scheme items open Overview; "All clusters and programs" opens Incentive programs. | Claude |
| v919 | Incentives · Incentive programs | Live programs list before drafts. Old links to the removed tabs redirect before the page draws, so the "New program" button shows. The Overview AI line says Orange's weekly gate is "a weekly share of 80% of their monthly GMV target" (Orange's weekly rule is not confirmed). | Claude |
| v919 | Incentives (CM and VP) | One per-SE payout model for both roles. The VP reads the CM page's own earnings per SE (`P.in2Earn`). North Cluster 1 now shows the same figures on both: ₹1.38 L earned, 35 of 48 SEs earning, ₹40.1 K at risk (13 SEs), monthly gate 7 / 28 / 13. Other clusters' SEs are sample data: each takes the NC1 SE in the same cohort with the nearest pace, scaled by GMV. | You ("Unify the CM and VP data") |
| v919 | Incentives (CM and VP) | One fair-workday rule: the shared config (8 orders, 60% of days, 25% cut). The VP gate setting was 8 / 80% / 50% and now reads and saves that config. The CM card "Below the fair-workday gate" now lists the SEs whose pay the rule actually cuts (it used a second calculation). | You ("one fair-workday rule") |
| v919 | Incentives · VP | One payout schedule, the CM's: each week is confirmed when it closes and the month is paid with payroll (November with December payroll). The "weekly cohort rewards" stream and its weekly-runs chart are gone because the CM side has no such stream. Earnings use the CM's three streams: central programs, local schemes, product campaigns. | You ("one payout schedule") |
| v919 | Incentives · VP | Tabs are now Overview · Programs & schemes · Earnings · Payouts, the CM page's structure plus programs and payouts. Old links to "Incentive programs" still open Programs & schemes. | You ("mirror CM incentives … not repetitive") |
| v919 | Incentives · VP Overview | *My call:* KPIs (Earned in November, SEs earning, Earnings at risk, Payout as % of retail GMV) → AI line (the CM with the most earnings at risk and why, Nudge the CM) → Needs your decision (scheme approvals + open payout disputes, as cards) → Monthly gate by cluster + Earnings by stream. | Claude |
| v919 | Incentives · VP Programs & schemes | *My call:* 4 live central programs = the CM's core schemes (Order incentive, Partnr brand GMV milestones, plus Total sales milestones and New customer bonus, added). Their November payouts and earners now come from the per-SE model, not fixed numbers. New: "Local schemes by CM" (live, waiting for you, spend, share of the ₹2.5 L cap) and "Product campaigns for SEs". The scheme cap meter now uses the cluster's real local-scheme spend. | Claude |
| v919 | Incentives · VP Earnings | *My call:* new tab. "Earnings by CM" (CMs first) holds what was in Payout oversight and Results by cluster (payout % of GMV, Read) plus the weekly and monthly gate and the fair-workday gate. Then "Monthly gate by cohort" (moved from Overview), then "SE earnings" with Show / Cluster / Cohort filters and search. | Claude |
| v919 | Incentives · VP Payouts | *My call:* KPIs (Total earnings, Expected payable, Fair-workday cuts, Open payout disputes) → November 2026 payouts by week → Monthly payouts (November accruing, October paid 7 Nov) → Payout disputes. | Claude |
| v919 | Reports → This week | "Projected payout" is now this week's earnings from the same model if the week closes at today's pace. | Claude |
| — | Open | 20 of 48 NC1 SEs (and 159 of 339 nationally) fail the fair-workday gate in the seed data, and the October payout (₹28.7 L) comes from the seed's last-month figures. Both are CM seed data, left unchanged. Local scheme counts outside NC1 are sample data. | — |

## 8 Dec PM · approved build list (table strokes, CTAs, tabs, Your week, insights lists, column sets, customer book, visits table, beat plans, week strip)

Not published yet. The new patterns (week strip, Your week card, insights list, Plan followed vs pace, funnel, weekly trend) are not in the Figma file: edit access is denied, so they could not go into Figma first.

| When | Where | What changed | Who |
|---|---|---|---|
| 8 Dec | All tables (VP + CM) | No table frame, as in the Figma table component; header and row lines kept. | User |
| 8 Dec | All page headers | Every header CTA sits at the right end, after the filters. | User |
| 8 Dec | All tabs | Selected tab in navy #163a7f. | User |
| 8 Dec | Command Centre | "Your week" card beside Needs your attention: week strip (month ‹ ›, Mon–Sat), the day's dated items (decisions, campaign starts and ends, weekly review, payout close, month close, follow-ups), "+ Add follow-up" tied to a CM or cluster, done tick on follow-ups. | User |
| 8 Dec | Command Centre · Your week | *My call:* title "Your week". Decisions show as one line per kind ("Decide 4 escalations", "Decide 5 approvals", same lanes as Needs your attention), not a copy of each row. Sample: Monday weekly review 10:00, Saturday payout close 18:00, 3 seeded follow-ups. Pop-up has no Cancel (the × closes it, DS rule). | Claude |
| 8 Dec | 7 VP modules | Insights list in an AI card (4 ranked lines, key number coloured, grey reason, View all): Command Centre "Daily changes", Analytics "Sales drivers", CM & Team "Pace changes by CM", Customers "Customer signals", Products "Lost demand", Campaigns "Campaign results", Beat plans "Beat plan results". | User |
| 8 Dec | Insights lists | *My call:* titles above, placement (Command Centre after the attention row; Analytics/Team after the AI strip; Customers after the KPIs; Products after Sales by category; Campaigns after the KPIs; Beat plans beside the new chart), 2 columns on desktop. Sample: order change vs yesterday (direction follows pace) and its "up" reasons; CM pace change week on week; buyers and order-size change vs last month. Real data: customers at risk and back (customer book), campaign pace and return, lost demand by SKU, beat adherence. | Claude |
| 8 Dec | CM & Team › All CMs | Column-set switch Sales · Team today · Discipline with the client's Sales-managers columns. | User |
| 8 Dec | CM & Team › All CMs | *My call:* CM and Pace shown in every set; fair workdays is a sample figure. | Claude |
| 8 Dec | Customers › Customer book | Client columns added in our style: owner and phone, 90-day GMV, this month, last visit with visits and calls (call history per customer). | User |
| 8 Dec | Customers › Customer book | *My call:* owner, phone, 90-day, MTD, visit and call figures are seeded per customer; Last order merged into "This month"; Last call into "Last visit"; "Key account" under Lifecycle (to fit 1440 without scrolling). | Claude |
| 8 Dec | CM · Visits › All visits | Figma padding, columns across the full width, day line in When only when the list spans more than one day. | User |
| 8 Dec | Beat plans (VP) | Plan followed vs pace (one dot per cluster, four quadrants at the 90% goal and on pace, a dot opens the cluster's SEs) with Beat plan results beside it; Planned-visit funnel by type; Weekly plan trend (two small charts sharing the weeks, shaded AI-change weeks with hover); Needs your attention row "N SEs missing a third of planned visits" with a list pop-up. | User |
| 8 Dec | Beat plans (VP) | *My call:* missed-visit threshold = under 67% of planned visits done (19 SEs; "3 or more" would flag 306 of 339). Sample: planned and visited split by visit type (orders and value by type match "Orders from beats by type"), past-week adherence and pace, the 3 AI plan-change notes. Built in js/mod-vpbeatx.js (wraps the page); one read-only line added to js/mod-vpfield.js (P.vpfBeat). | Claude |
| 8 Dec | VP SE › Beat plan | Week strip above the day's visits: past days show what was done, days ahead the AI's rolling plan, Sunday is the day off. | User |
| 8 Dec | VP SE › Beat plan | *My call:* table title follows the day ("Today's beat", "Beat done", "Beat planned by the AI"); other days seeded from the SE's customer book. other days seeded from the SE's customer book. | Claude |
| 8 Dec | CM · Beat Plans › an SE's plan | Same week strip above the plan. Today keeps the live plan (map, timeline); another day shows that day's visits (past: done or missed; ahead: the AI's plan). The CM SE profile has no Beat plan tab in the live My Team, so the strip is only on the Beat Plans SE page. | User |
| 8 Dec | CM · Beat Plans › an SE's plan | *My call:* other days are a visit table (not the live map/timeline), seeded from the SE's own customers. | Claude |
| 8 Dec | Several KPI lines | *My call:* "vs this time yesterday" reads "vs 15:50 yesterday". | Claude |
| v919 | Incentives · VP (UX review) | *My call:* Return by program only for programs with a before-launch baseline (others "Too early to measure"). "SEs earning" footer is "Not at risk on the monthly gate" on CM and VP. The Chennai dispute (₹38,400) is in the same dispute list as Command Centre. The monthly gate by cluster is shown as horizontal rows. Earnings by CM is sorted by earnings at risk and has no weekly-gate column. There is no period switch on this page. The Payouts tab dropped the Monthly payouts table, and its first KPI is "Confirmed so far". The SE table dropped "At risk" (it equalled Earned), and "On hold" is now "Held at weekly gate". The cluster AI line moved to Earnings. A "May overrun" tag shows on local schemes. Dispute dates are now before 10 Nov. | Claude |
| v919 | Incentives · VP (UX re-review) | The Return by program figure comes from the Results row (extra units × average order value ÷ payout). Programs with no baseline say "Too early to measure". NC1's two CM drives waiting for approval (Partnr Share Improvement, Sonipat Weekend GMV) are now in the VP's Needs your decision with their own budget on the cap bar. Approving one makes the drive live on the CM page. The SE table now lists At risk first. | Claude |
| v919 | Incentives · VP tables (UI review) | Number headers end where their numbers end; the row arrow keeps its space; "Flat" read is neutral grey, not amber; "Below fair‑workday" header no longer breaks at the hyphen; status pills follow the CM payouts table (Confirmed/Upcoming grey, Provisional amber). | Claude (UI review) |
| next | Incentives · VP Overview · Needs your decision | Red: the design system attention card (coral wash), red title and red count. Each decision is one line (type, name, CM, age, amount, cap or overdue state, actions); click a line to open the detail (proposal, per-SE figure, cap bar; for disputes the evidence and the CM's recommendation). First 3, then View all at the header's right end. Most urgent first: over cap or overdue, then oldest. | You ("needs your decisions should be in red… expandable") |
| next | Incentives · VP Programs & schemes | Return by program chart removed, the separate Results by program table removed and the programs AI line (extra sales per ₹1) removed. The programs table now carries each program's result: Paid this month, SEs earning, Measured on, Before, Now, Change. Period, Target and the Read verdict are no longer columns. | You ("return by program does not make sense") · *My call:* dropped Period, Target and Read |
| next | Incentives · VP | Earnings and Payouts are one tab, "Earnings & payouts": payout KPIs → cluster AI line → November 2026 payouts → Earnings by CM → Monthly gate by cohort → SE earnings → Payout disputes. Old Payouts links open it. | You (combine) · *My call:* order |
| next | Incentives · Earnings by CM | Row arrows removed (rows still open the CM). Only this table, as in your screenshot; Achievement by cluster's new table has none either. | You ("REMOVE THE ARROWs") |
| next | Incentives · Earnings & payouts | SE earnings sits directly under Earnings by CM; Monthly gate by cohort follows. | You |
| next | Targets · Achievement | Achievement by cluster has a Cards / Table switch; both show all four targets per cluster together; the target switcher is gone. Cards: four stacked targets with value / target, bar with the expected-by-today tick, pace chip. Table: one column per target, "N% of pace" and "achieved of target". Worst pace first. | You · *My call:* Cards default, layout |
| next | Targets | Change requests are the first section of the Targets tab (no own tab); the pending count sits on the Targets tab; old links open Targets. | You |
| next | Targets · SE allocation | Needs your review is the red attention card, one line per exception with its action on the right. | You |
| next | Targets · Set December targets | Opens as a full-size pop-up (1260 × 880) over Targets with the same 4 steps, a sticky step bar and Back / Save draft / Next at the bottom right. The X closes it (no Cancel: the shared pop-up rule removes Cancel). Publish confirm has Back. Old form links open the pop-up. | You · *My call:* size, Back on the right |
| next | Targets · fair-workday gate | Targets now starts from the shared rule (8 orders, 60%, 25% cut), not 8 / 80% / 50%. | Claude (bug found in testing) |
| next | Command Centre (VP) · Needs your attention | Payout disputes come from the same open list as Incentives (4 · ₹55.6 K); scheme money adds each scheme's own amount (₹1.98 L, was ₹1.81 L read from the text); dispute Review opens Incentives Overview. | Claude (UX review) |
| next | Incentives · Needs your decision | Dispute lines show the issue and the CM's view without opening; order = overdue or over cap, then money at stake, then age; ages read "N days ago". | Claude (UX review) |
| next | Incentives · Programs | Draft rows say "Not live"; no pre-launch data says so in words; Measured on is sentence case; "Paid for October" KPI → "Product campaign spend" (October moved to the payout schedule); local schemes keep the cluster name with a visible "may run out before" line; product campaign SEs counted against their own cluster. | Claude (UX review) |
| next | Incentives · Earnings & payouts | "SEs earning" → "SEs not at risk" (one meaning); "per SE" over all SEs; Gate on track column dropped (Overview bars carry it); table "Payout schedule" now starts with October 2026 (paid 7 Nov); disputes overdue at 3 days, overdue first; fair-workday cut period is the last 8 field days everywhere. | Claude (UX review) |
| next | Old tab links | Redirects replace the history entry, so Back is not trapped. Dispute page breadcrumb returns to Earnings & payouts. | Claude (UX review) |
| next | Command Centre (VP) · Target changes | Reads the same change requests as Targets (3 changes, oldest 4 days); Review opens the Targets tab. | Claude (UX review) |
| next | Targets & Allocation | No period switch (it changed nothing; the page shows month targets). Achievement table cells say the word and % ("Behind · 78%"); a line under the cards explains the tick. Pop-up: step 2 review is the red card; publish confirm has "Back to review". SE allocation reason line now says what the rule checks. | Claude (UX review) |
| — | Open | On the first page load a few real NC1 SEs' GMV shifts slightly (for example SE-0303 141,947 → 141,916), so national earnings read ₹9.61 L or ₹9.62 L depending on the load. The CM page moves the same way, so CM and VP still agree. The cause is in shared data, not the incentives module. | — |
| 8 Dec | Targets › SE allocation | Comment "wrong placement completely": "December 2026" now sits in the header row right of the filters (where the period control sits on other pages); beside the filters at tablet width, under them on a phone. Not published yet. | User |

### 8 Dec PM · UX review fixes (user: "all" — all of Group A, Group B #1 #3 #10 #17 #19 #22)
| Date | Page · section | Change | Who |
|---|---|---|---|
| 8 Dec | Command Centre · Daily changes | Clusters with an open escalation, critical issue or payout dispute are left out (already in Needs your attention); no Bangalore cancellations line | User (A4) |
| 8 Dec | CM & Team · Pace changes by CM | Flags from the CM model the AI line uses (P.vp18); planned visits done from the Beat plans model (P.vpfBeat), "this month"; the CM named in the AI line is left out; reasons move the same way as the change | User (A2, A5) |
| 8 Dec | CM & Team · Pace changes by CM | "+9 pts" kept rendering as "+9%" on purpose: 25 Nov rule (no "pts", a change in a % reads as %). Not changed | *My call* (rule wins over A21) |
| 8 Dec | Customers · Customer signals | "Back" reason is the definition "Ordered again after 30 days or more without an order"; "at risk" reason now "No order in 15 to 59 days" (same as the At risk KPI) | User (A9) / *My call* on the at-risk wording |
| 8 Dec | Customers · Customer book | "N visits · N calls in 30 days" (period stated; the tooltip already said 30 days, not 90) | User (A20) / *My call* 30 not 90 |
| 8 Dec | Beat plans · new cards | No subtitles on Plan followed vs pace, funnel, Weekly plan trend | User (A8) |
| 8 Dec | Beat plans · Plan followed vs pace | Axis "Month pace to target"; quadrants "Below goal, on pace / behind"; Beat plan results ranks both-missed clusters first, "only" dropped, "of month pace", View all scrolls to the cluster table | User (A6, A15, A16) |
| 8 Dec | Beat plans · Needs your attention | Missed-visits row needs a third missed this week AND last week (19 SEs); label "this week and last week"; gap line "At N% of target" | User (A7, A18) |
| 8 Dec | Beat plans · charts | "Orders from beats by type" and "Avg sales per SE by plan followed" retired; SEs by visits a day sits beside Weekly orders from beats; Weekly plan trend uses the same 6 weeks and "Week so far" | User (B17) |
| 8 Dec | VP SE › Beat plan (past day) | KPIs show what happened: Visits planned that day, Plan followed, Orders from visits, Sales from visits (sample: 2 in 3 done visits order) | User (A11) / *My call* on the sample rule |
| 8 Dec | Command Centre · Your week | Saturday item "Week's earnings confirmed"; "Coming up" lists the next items (up to 5 lines in all) under the chosen day | User (A12, A13) |
| 8 Dec | Daily briefing, Field, CM & Team KPIs | "vs 15:50 yesterday" → "vs this time yesterday" | User (A14) |
| 8 Dec | CM & Team · All CMs (Sales set) + CM profile | Partnr GMV and New customers targets and actuals from the Command Centre's cluster figures (month target × national KPI share), not SE sums with the 15% buffer; totals now reconcile with the India KPIs | User (B1) |
| 8 Dec | CM & Team · All CMs | "Performance band" header; Health shows "of 100"; Pace "of pace" | User (B19) |
| 8 Dec | Command Centre · Impact by lever · AI beat plans | Same model and bands as Beat plans (P.vpfBeat): 1.3×, 33 SEs, period stated ("this week"); unit "sales from beats when SEs follow it" | User (B3) |
| 8 Dec | Campaigns (all) | One return definition: extra sales beyond similar untargeted shops ÷ spent, on the table, drawer, Analytics KPI and Command Centre lever (₹2.9 on both); each campaign has its own order size so Pune no longer copies Win back; Campaign results lines lead with the reason | User (B10) |
| 8 Dec | Analytics · Campaigns KPI | Return per ₹1 benchmark ₹4 → ₹2 (the extra-sales figure is smaller than the old GMV ÷ spend; ₹2 = the lever's "working" line) | *My call* |
| 8 Dec | Analytics · Overview | Sales drivers moved under Progress to target | User (B22) |
| 8 Dec | All insights lists (AI cards) | User: "this stroke in AI insight, why is it changed": the card had a flat 1px #8b63e0 line (from the MD text); now the same fill and purple-to-orange gradient stroke (1.5px) as the app's AI cards (.ds-ai-card) | User |
| 8 Dec | Beat plans · missed-visits row | Pinned to this week and last week whatever the page period (was 19 in Week, 11 in Month) | UX re-review on my fix |
| 8 Dec | Beat plans · Plan followed vs pace | Quadrants "At goal / Below goal, on pace / behind" (matching pair) | UX re-review on my fix |
| 8 Dec | CM & Team · Pace changes by CM | "planned visits done" uses the Beat plans period word, same as the Command Centre lever ("this week") | UX re-review on my fix |
| 8 Dec | VP SE · Beat plan, past day | Plan followed shows that day ("8 of 9 visits done · that day"); Orders footer "N% of visits done ordered" | UX re-review on my fix |
| 8 Dec | Command Centre · Impact by lever · Campaigns | "Weakest" is the campaign with the lowest return per ₹1 (Ahmedabad first-order drive, ₹1.2), the measure the tile shows | UX re-review on my fix |
| 8 Dec | Campaigns | Pune chain-kit sample multiplier 0.95 → 0.91 so it no longer equals Win back's 305 orders (now 292, ₹4.3) | UX re-review / *My call* on the value |
| 8 Dec | Analytics · Overview | Insights list renamed "Sales change by cluster" (was the same name as the Sales drivers tab) | UX re-review / *My call* on the name |
| next | Targets · Achievement by cluster (cards) | Each card: one overall bar (average of the four targets, tick = expected by today), then the four targets in a 2×2 grid split by hairlines; status as coloured words, no pills. Cards 3 per row at 1440 (were 4) so labels fit | User 8 Dec / *My call*: overall bar = average of the four; 3 per row |
| next | Targets · Achievement by cluster (table) | Pills removed: % of expected-by-today as coloured number, "₹a of ₹t" below; note explains red < 85%, amber < 100% | User 8 Dec / *My call* on the note |
| next | Targets · SE allocation · Needs your review | Each item is a white card inside the red container | User 8 Dec |
| next | Targets · SE allocation · controls | Labels above the controls ("Target", "Split each dark store's target"); split options renamed Equally / By November pace / By November share, with a one-line explanation of the chosen split under the controls and a tooltip on each | User 8 Dec / *My call* on the option names and explanation line |
| 8 Dec | All KPI cards · change line | Change number under the KPI value set to weight 500 (was 600 from an older rule), so the subtext reads lighter | User 8 Dec ("make the subtext less bold") |
| 8 Dec | All tables | Hairline frame back on every table (1px #e8ebf1, 8px corners); the morning's no-frame Figma override removed | User 8 Dec ("i dont like the tables w strokes removed") |
| next | Incentives · Needs your decision; Targets · SE allocation and Set targets step 2 · Needs your review | Back to the system's Needs your attention pattern: coral wash, ink H3 title, danger count badge kept; my red gradient, red title, row chevrons (expand) and dark row buttons removed; row buttons all secondary | User 8 Dec ("match the system") |
| next | Targets · Achievement cards | Overall % = average of the four "% of expected by today" (same base as the table); marker = 100%; cards and table sorted by it | UX review #1, #2 / *My call* on the bar scale (100% at 80% of the width) |
| next | Targets · SE allocation | Split explanations mention the new-joiner 50% ramp; second review line reworded | UX review #3, #7 |
| next | Incentives · Needs your decision (scheme rows) | Row action is Review, opening a pop-up with what the scheme rewards, per-SE cost against earnings so far, the cap bar, and Reject / Approve (detail lost when the expand was removed) | UX re-review #1 / *My call* on the pop-up |
| next | All three attention blocks | Coral wash restored where ds-tcard overrode it, and inside the pop-up | UX re-review #2 |
| next | SE allocation · Needs your review | Count badge = SEs affected (was number of lines) | UX re-review #3 |
| next | Incentives · dispute rows | "CM: no recommendation" (was "No recommendation") | UX re-review #5 |
| next | Targets · Achievement cards and table | Card padding 14×16, 12 rhythm; numbers at Number/M 18 (table % Number/S 14); second lines in text-muted; header status as the system's Pill (was the priority pill) | UI review #6–#10, #12 |
| next | Targets · SE allocation controls | Labels in Label/Field; info icon on the first line; segments wrap under 640 | UI review #13, #14, #15 |
| next | Incentives · Needs your decision | One state column (Overdue / Over cap pills only; age moved into the dispute subtext); View All 32 tall on tablet and phone; rows stack under 640 | UI review #3–#5 / *My call*: "Within cap" dropped from the row (still in the pop-up) |
| next | Incentives · scheme Review pop-up | Fact tiles (cap with status pill, per SE, earned so far, raised); lead in ink; full-width cap bar | UI review #16 |
| next | Set December targets pop-up | Footer pinned to the bottom at ≤768 (was floating over step content) | UI review #2, scoped to this pop-up only |

## 8 Dec PM · Targets, Incentives and Team rework (user: "complete rework")
| When | Where | Change | Source |
| --- | --- | --- | --- |
| 8 Dec | Targets & Allocation | One page, no tabs (was Achievement / Targets / SE allocation). Order: four target KPIs → Target insights → Needs your attention → All targets → change requests → Cohort gates → December targets → target history | User 8 Dec ("focus only on targets… max two… history at the end") / *My call*: zero tabs |
| 8 Dec | Targets · All targets | One table for every level (Cluster / City / Dark store / SE switch) and month (November achievement or December draft), with a cluster filter and search. Replaces Achievement by cluster, November targets and the SE allocation table. City and store figures are scaled so they add up to their cluster | User 8 Dec ("not four divided tables, with filters") / *My call* on scaling |
| 8 Dec | Targets · Needs your attention | Clusters behind on 2+ targets (Nudge CM), one campaign suggestion for the worst customer target (Create campaign), the cluster with the most SEs under 70% (View SEs), pending change requests (Review) | User 8 Dec ("if anybody needs help, if a new campaign should be set") / *My call* on the rules |
| 8 Dec | Targets · Cohort gates | Four cohort cards: SEs, the monthly gate rule, a bar of on track / behind / at risk, weekly gate open; each links to Incentives' at-risk list | User 8 Dec ("cohort-wise… better infographic") |
| 8 Dec | Targets · December targets | Four tiles: December draft per target, change on November, where November is heading; Edit the draft. "Set December targets" stays the header button | User 8 Dec ("anything they can use for next month") |
| 8 Dec | Incentives & Payouts | Two tabs: Overview, Payouts (was three). "New incentive program" button on both | User 8 Dec |
| 8 Dec | Incentives · Overview | 5 KPIs: Earned, Weekly gate open, Earnings at risk, Due in December, Live schemes. Payout share of GMV and "SEs not at risk" removed | User 8 Dec ("4 to 6 KPIs… payout share, how is that useful") / *My call* on the five |
| 8 Dec | Incentives · Overview | Incentive insights (cluster with most SEs at risk, hardest cohort, target that earned most, scheme with low reach); Monthly gate by cluster beside the new Earned by target | User 8 Dec |
| 8 Dec | Incentives · SEs at risk of losing incentives | New list: SE, cluster, cohort, gate state, what they still need by 30 Nov, earnings at stake, Nudge per row and Nudge all; filters for state, cluster, cohort | User 8 Dec ("push to people whose gate is not unlocked") |
| 8 Dec | Incentives · Schemes | Every scheme as a card (type, area, dates, reward, target it counts toward, paid, SEs earning, top earner, earning / not yet / gate not open bar, Nudge locked). Type switch shows each stream's spend (replaces the stream donut); drafts under "Drafts, scheduled and ended" | User 8 Dec ("schemes as cards") / *My call*: donut replaced by the type switch |
| 8 Dec | Incentives · Payouts | Payout KPIs, schedule, Earnings by CM (Read tags and payout share removed), SE earnings, disputes. Monthly gate by cohort chart moved out (Targets' Cohort gates) | *My call* |
| 8 Dec | CM & Team Performance | One page, no tabs. Order: KPIs → AI → Needs your attention (moved up) → CM performance (the All CMs table) → CM working day (new) → Pace changes by CM → SE pace → Clusters by pace status (new) + Team health → Absence → All SEs | User 8 Dec |
| 8 Dec | Team · CM working day | New table: logged in today, logged out yesterday, hours a day, late logins, team checked in by 10:30, flags followed up. Login times are sample until the CM session log exists | User 8 Dec ("when are they logging in, how many hours") |
| 8 Dec | Team · Pace by cohort | One bar of SEs on pace per cohort (tag, average pace and count removed) | User 8 Dec |

### 9 Dec · UX review fixes on the Targets, Incentives and Team rework (user: "publish once the review passes")
| Date | Where | Change | Why |
| --- | --- | --- | --- |
| 9 Dec | Targets · Change requests | Store target and store pace come from the All targets model, so they match the Dark store rows; requests follow the cluster filter | UX review 1, 20 |
| 9 Dec | Targets · Insights | Month-end shortfall is national target minus national projection (₹35.7 L, as on Command Centre); "on pace" uses the one rule (P.vpOnPace) | UX review 2, 10 |
| 9 Dec | Targets · Needs your attention | Campaign suggestion ranks above change requests; Create campaign opens the form set to that cluster and goal | UX review 13 |
| 9 Dec | Targets · All targets | SE-level note says SE targets carry the 15% buffer; December draft below cluster level shows the draft with November beside it (no repeated %); table's cluster picker hidden when the page filter is set | UX review 12, 19, 20 |
| 9 Dec | Targets · Target coverage (new) | Per cluster: SEs with all four targets, dark stores covered, each target's SE split against the cluster target (amber when 5+ points off India's split). Command Centre "Review SE split" opens it | UX review 14; user 8 Dec asked for coverage. *My call* on the form |
| 9 Dec | Targets · Cohort gates | Each card shows priority KPI, weekly gate rule and monthly gate rule from the gate config; Green = total customers, second metric to confirm (not "New SEs"); rules marked illustrative | UX review 15, 16 |
| 9 Dec | Targets · December targets | Warning covers all four targets (cluster targets moving 20%+); duplicate "Edit the draft" button removed (header button stays) | UX review 19, 23 |
| 9 Dec | Targets · History | Versions show all four targets; "By" moved under Published; Change is Retail GMV's | UX review 24 |
| 9 Dec | KPI cards (all VP pages) | With a cluster filter, New and Unique customers' change vs last month is the filter's own, not India's | UX review 20 |
| 9 Dec | Incentives · Schemes | Weekly programs each get their own share of confirmed weeks (Total sales milestones no longer copies Partnr brand milestones); bar and Nudge count the same SEs (weekly gate locked); local cap is the scheme's own cluster; ended schemes hide gate counts; pending schemes get Review | UX review 3, 5, 18 |
| 9 Dec | Incentives · Nudge | New VP nudge pop-up for SEs anywhere in India (summarised by cluster); Nudge all now reaches all 140, not NC1's 13 | UX review 4 |
| 9 Dec | Incentives · KPIs and insights | "140 SEs at risk on the monthly gate"; Due in December footer "After ₹X held at the monthly gate"; middle gate band is "Behind" everywhere; Orange insight no longer claims Partnr is furthest behind | UX review 6, 7, 8 |
| 9 Dec | Incentives · Earned by target | Adds "Other local schemes" so the bars add up to Earned; insight % uses everything earned; on-pace uses the one rule | UX review 9, 10 |
| 9 Dec | Team | Needs your attention right under the KPIs, AI strip after it; pace bands use the one on-pace rule; New customers pace = Targets'; attention lines say leave / new joiners are left out | UX review 10, 11, 22 |
| 9 Dec | Team · All SEs | New customers in whole numbers; "Customers" renamed "Customer book" | UX review 21 |
| 9 Dec | Team · CM working day, Incentives · Schemes | Notes reworded so they show (the page drops sentences with "sample data") | UX review 17 |
| 9 Dec | Team · CM performance | Column gap back to 20px (DS A8); the table fits at 1440 now that it is full width on the page | Design-system check A8 |
| 9 Dec | Targets · Create campaign | Form now opens set to the cluster (Local) and goal (fix had written to the wrong state) | UX re-review 1 |
| 9 Dec | Targets · Coverage, History | Coverage headers shortened ("Retail split" etc., full name in tooltip); History merges Month into Version and keeps the change basis in a tooltip, so both fit at 1440 | UX re-review 2, 3 |
| 9 Dec | Targets · Insights | With one cluster in view, the furthest-behind line no longer names that cluster as "the biggest share" | UX re-review 13 |
| 9 Dec | KPIs · New customers | Month target = sum of the clusters' targets (3,749, as rows and History) | UX re-review 8 |
| 9 Dec | Team · CM performance | Red cells use the same pace as Targets (all four targets) | UX re-review 4 |
| 9 Dec | SE health bands (all pages) | Band from the score at the stated cut-offs: 72+ healthy, 52–71 watch, under 52 at risk (data used 70/50). At risk goes 41 → 46 | UX re-review 15 |
| 9 Dec | Incentives | "Live schemes" waiting count = Needs your decision (3); weekly gate footer "129 at risk · 15 locked"; insight 4 counts match the card; "Behind" on Payouts too; Partnr Share Improvement Drive is North Cluster 1's (Amit's) everywhere; area labels show cluster names, not IDs; cap pop-up in rupees | UX re-review 5, 6, 10, 11, 12, 14 |
| 9 Dec | Command Centre · Needs your attention | Card stretches to the height of Your week beside it at 1440 (was 12px shorter, ending above it) | User 9 Dec screenshot ("Height") |
| next | Targets · SE allocation · Needs your review | White cards kept inside the attention block (differs from the other two blocks, which use plain rows) | User 9 Dec ("Keep white cards") |
| next | SE allocation controls; scheme Review pop-up | Target and split segments wrap on phones (rule now wins over the shared segment style); scheme pop-up footer no longer covers the cap legend on phones | UI re-check (mine) |
| 9 Dec | Command Centre · Needs your attention | Chevron removed at the end of each row (the whole row opens); this card only, other VP tables keep theirs | User 9 Dec screenshot |
| 9 Dec | Command Centre · Your week | Gets the width the chevron freed (360 → 392px) | *My call* (user: "reduce the needs attention width") |
| 9 Dec | Command Centre · Your week | Day cards: one white track with plain segments, selected day light navy (#edf2fc, #1d4590 semibold), today's date in navy; the dot (= day has items) removed. Command Centre only; the Beat plans strip unchanged | User 9 Dec screenshot; look *My call*, from the DS segmented control |
| 9 Dec | Command Centre · Your week | Add follow-up is now a Primary button (only primary on the page) | User 9 Dec |
| 9 Dec | Data (all pages) | Order sample data no longer changes between loads: two shuffles used sort with a random comparator, which Chrome resolves differently as the page warms up; now a seeded shuffle. Cluster totals moved once (e.g. NC1 Partnr GMV ₹11.6 L) and are now fixed | User 9 Dec "fix" |
| 9 Dec | Targets · Target coverage | Lists only clusters with a gap, under a one-line summary; View all shows all 7. Today all 7 are covered, so it reads as one line | User 9 Dec "ok" to UX review 16 |
| 9 Dec | Command Centre · Needs your attention (≤900) | Rows as cards line up: one inset for all cells, no half-width lines, no line after the last row | UI review |
| 9 Dec | Command Centre · Your week (phone) | Add follow-up stays beside the title | UI review |
| 9 Dec | Incentives · KPI footers | Were cut off at 1440 and the first was number-led: now "Others behind or locked", "Held at the monthly gate", "Earned less what is at risk" (counts stay in the tooltips) | UI review · *My call* on wording |
| 9 Dec | Incentives · Schemes (phone) | Scheme-type switch scrolls inside itself; page no longer scrolls sideways at 390 | UI review |
| 9 Dec | CM & Team · Absence and idle time (phone) | Rows restacked: name and "Most: …" on the left, count and chevron right (were drawn over each other) | UI review |
| 9 Dec | Command Centre · Daily changes | Hairline divider between the two insights side by side (≥900px; stacked ones already had one). This card only | User comment 9 Dec |
| 9 Dec | Command Centre · India performance table | GMV and Partnr GMV right-aligned (headers too), room kept for the row chevron so values no longer float mid-row, All India row the same height and inset as the other rows | User comment 9 Dec |
| 9 Dec | Command Centre · Performance by cluster | India performance and Performance by cluster merged into one card with a Table / Map switch. Table: the four targets per cluster, On track, Needs attention, All India footer. Map: click a cluster to open its card (four targets with bars, Open cluster); the list highlights it | User approved 9 Dec |
| 9 Dec | Analytics · tabs and filters | Overview and Territories merged (tabs now Overview, Sales drivers; old Territories links open Overview). Cluster, city and dark store filters now recalculate every section | User approved 9 Dec |
| 9 Dec | Analytics · KPIs | One KPI row with the four targets (Retail GMV, Partnr GMV, new customers, unique customers) | User approved 9 Dec |
| 9 Dec | Analytics · Sales by day | Retail GMV / Partnr GMV switch, plan line; most days near plan with one dip; below-plan days light blue (not red), "below target" in the tooltip; today counts as "so far" and is not judged | User approved 9 Dec · *My call*: light blue shade, today not judged |
| 9 Dec | Analytics · Performance by {level} | Top clusters by pace, Needs your attention, Target progress by cluster, Target pace by cluster, Gap to target and All clusters replaced by one card: level switch (Clusters · Cities · Dark stores) and Table / Map switch | User approved 9 Dec · *My call*: level switch moved from the page header into this card |
| 9 Dec | Analytics · Weekly pace trend | Line chart, 8 weeks, territory dropdown (All India default; a picked cluster shows All India dashed), 100% plan line. Earlier weeks are prototype figures | User approved 9 Dec |
| 9 Dec | Analytics · Campaign sales | Donut bigger (184), centred on top, campaign bars below | User approved 9 Dec |
| 9 Dec | Analytics · Risks and opportunities | Cards tightened, equal height: tag, title, one-line reason, impact on every card (Risk now shows "At stake"), Assign on the impact line | User approved 9 Dec |
| 9 Dec | Analytics · Sales drivers | New driver chain: Retail GMV = SEs selling × visits per SE × orders per visit × order size, each vs last month, vs plan and its ₹ effect; then the same by cluster with what holds each cluster back (only clusters behind are flagged). India figures add up from the clusters | User approved 9 Dec · *My call*: chain layout; plan per driver = equal share of the growth the target needs |
| 9 Dec | Analytics · Sales concentration | Rebuilt: top 10 / top 50 share and how many make 80% of sales for customers, SKUs, dark stores and SEs; Pareto curve for the group picked; dependency by cluster (top 5% of customers, top 3 SEs) with flags when a cluster leans on few | User approved 9 Dec · *My call*: top 5% (clusters hold ~2,000 customers each), flag thresholds 1.4× / 1.3× the median |
| 9 Dec | CM & Team · tabs | Two tabs: Overview and Entire team. Old All CMs / All SEs links open Entire team | User approved 9 Dec |
| 9 Dec | CM & Team · Entire team | New All CMs table: each CM row opens to their SEs (expand all), the four targets, pace, health, Nudge and Call on every CM and SE. Page filters (cluster, city, dark store) apply; cohort, pace and search in the table. All SEs table below | User approved 9 Dec · *My call*: pace filter can be per target when opened from SEs on pace by target |
| 9 Dec | CM & Team · CM performance | 32px between columns (was 20) | User 9 Dec |
| 9 Dec | CM & Team · CM working day | Columns now stand-up done, SEs in by 10:30, nudges sent (acted on), flags acted on; row lines | User approved 9 Dec · *My call*: columns |
| 9 Dec | CM & Team · SEs on pace by target | One row per target, bar split ahead / on pace / behind, "N of 339 SEs on pace"; a row opens Entire team filtered to SEs behind on that target. Replaces the per-CM grid and SEs by pace status | User approved 9 Dec |
| 9 Dec | CM & Team · Clusters by pace status | Removed (repeated SEs on pace and CM performance) | User approved 9 Dec · *My call* |
| 9 Dec | CM & Team · Team health score | Full row: donut left, four bands in a 2 × 2 grid | User approved 9 Dec |
| 9 Dec | All tables | Row lines now visible everywhere: 1px #e8ebf1 (color/border/card), none after the last row. Figma not updated: no edit access to the file | User 9 Dec · *My call*: colour token |
| 9 Dec | Targets · direct fixes | Month switch "Published / Draft"; "Published target versions" → "Version history"; Needs your attention shows every item and scrolls inside after four; Target coverage and change requests in one row; Back buttons removed from the Set targets pop-up; Publish in the review step publishes directly (no second review) | User 9 Dec |

## 9 Dec PM · Incentives & Payouts and Nudges (user feedback list)

| Version | Page | Change | Who |
|---|---|---|---|
| next | Incentives · Overview KPIs | Four KPIs (Due in December moved to Payouts only); the line under each number is the change vs last month / last week, as on every VP page; the old status line is in the tooltip | User 9 Dec |
| next | Incentives · Incentive insights | Bold line stays on one line (ellipsis on desktop, wraps on phones) | User 9 Dec |
| next | Incentives · Needs your decision | Cards in a row (Nudges' attention card build): tag and amount, scheme or SE, who and when, Review, Overdue / Over cap pill; first 3, View all | User 9 Dec |
| next | Incentives · Monthly gate by cluster | Design-system state fills (Progress bar component: green, amber, red) instead of blue / yellow / red | User 9 Dec |
| next | Incentives · Schemes | Type switch without amounts; status switch reads Published / Draft (Draft also holds scheduled and ended schemes) | User 9 Dec / *My call:* scheduled and ended sit under Draft |
| next | Incentives · Payouts | KPI change lines; new AI line on SEs at risk on the monthly gate and the earnings held, with Nudge; order is Earnings by CM, Earnings by SE, Payout schedule, Payout disputes; "SE earnings" renamed "Earnings by SE"; fair workday shows 6/8 | User 9 Dec |
| next | Incentives · Payout schedule | Calendar: one row per week (week, amount, Confirmed / Provisional / Upcoming), today marked, October payout on 7 Nov, monthly schemes closing on 30 Nov, the November payout date in the header | User 9 Dec / *My call:* calendar layout |
| next | Incentives · Payout disputes | In the Needs your attention card (coral wash) | User 9 Dec |
| next | Incentives · Earnings by CM / SE | Wider column spacing (16 each side, 40 between a number and a text column) | User 9 Dec |
| next | All tables | Row arrows removed on every table; row lines a notch darker (#e3e7ef, the stat-tile border) | User 9 Dec / *My call:* darker line |
| next | Nudges · Needs your attention | Coral wash (was the AI fill) | User 9 Dec |
| next | Nudges · Nudge log | From is a dropdown; columns spread evenly across the table | User 9 Dec |
| next | Nudges · Send nudge | To is a dropdown; no Cluster field when sending to SEs (the SE search also matches dark store and cluster); SE rows show the dark store only | User 9 Dec / *My call:* search by cluster replaces the field |

## 9 Dec PM · Scheme cards, incentive program form, Customers (user approved)

| Version | Page | Change | Who |
|---|---|---|---|
| next | Incentives · Schemes | Cards rebuilt on the design system's Item card (the Campaign card build): name and type · who, status pill, "Counts toward", SEs earning out of eligible with one plain blue bar, one line on who is locked out, Reward and Paid this month facts, one foot line with one action on the right (Nudge, Review, View scheme or Edit). The whole card opens a new scheme pop-up (eligible / earning / paid tiles, the SE split bar, top earner, Nudge locked SEs) | User 9 Dec / *My call:* the pop-up, the foot-line wording; DS says item cards carry no buttons, the user asked for one CTA, so the foot keeps one |
| next | Incentives · New incentive program | Rebuilt: PDF/CSV upload at the top that AI reads to fill the form (simulated), sections Program / What it pays for / Payout, every required dropdown starts on "Select", payout slabs (at N% of target pay ₹X, add or remove), cap per SE, weekly-gate checkbox, cohort, start and end dates, reach line; Publish primary (then the launch confirmation), Save as draft secondary; required fields flagged on Publish | User 9 Dec / *My call:* cohort, cap and weekly-gate fields, the reach line |
| next | Customers · KPIs | Six: Total, New, Unique, Reactivated (ordered again after 30+ days), At risk, Customers per SE (average book; how many SEs hold over 100 or under 30) | User 9 Dec |
| next | Customers · Overview order | KPIs, Customer lifecycle, Customer signals (moved below lifecycle), then Customer opportunities, High-value customers missed, New customer pipeline, Customer map, Customer base change, Customer base by territory | User 9 Dec |
| next | Customers · Customer opportunities | The CM page's three cards (recovery, first-order conversion, Partnr brand) for all clusters, naming the two clusters with the most, with Nudge CMs | User 9 Dec |
| next | Customers · High-value customers missed | Top 10% customers by sales with no SE visit in 14+ days or no order in 21+ days, one card per CM (count, monthly value, names), Nudge CM and View customers (book filtered) | User 9 Dec / *My call:* top 10%, 14 and 21 days |
| next | Customers · New customer pipeline | Funnel: added by SEs, KYC submitted, KYC verified, mapped to an SE, first order (same figure as the New customers KPI), share of the step before, three stuck counts and one AI line | User 9 Dec / *My call:* stage names (unconfirmed with the client), sample counts |
| next | Customers · Customer map | Map view / Table view switch; the table lists dark stores with the lowest ordering share first | User 9 Dec |
| next | Customers · Customer book | Customer photo and name; one item per cell (no owner/phone, city, CM, key account, order count, last order, visit count lines); Call and WhatsApp on every row, logged for the CM; "High-value missed" filter chip | User 9 Dec / *My call:* Next step keeps its due line |

## 9 Dec PM · Targets & Allocation restructure (user: "Yes, build it"; "Planning is a pop-up")
- Tabs **Overview · All targets**.
- Overview:
  - KPIs, insights and Needs your attention, with coverage gaps now only as an attention item. The Target coverage card is removed (*My call*, approved in the spec).
  - **Target health** shows SEs by pace for each target, with a verdict. Too hard is under 30% on pace and Too easy is over 85% (*My call* on the cut-offs).
  - **Hit rate by month** is a 6-month line chart. June to October are sample history.
  - **Ask vs result** is a cluster scatter of the Retail GMV growth asked against pace. "Growth asked" is sample until real October bases are wired.
  - Slim **Target change requests** list who, store, change, reason and Approve/Reject. The figures open in the new pop-up `vtChgM`.
  - The December targets card has Edit draft, which opens the planning pop-up.
- All targets:
  - level switch Cluster / City / Dark store / SE;
  - Published / Draft switch;
  - Table / Cards switch (new cards: bar = achieved of target, tick = where it should be today).
  - Every row or card opens the **target pop-up** `vtDet` with: a switch for the 4 targets; tiles for achieved, target, pace and month-end; a daily chart against plan; how it was set; a split one level down (clickable); change history; Nudge CM (primary) and Open CM.
- Planning stays the "Set December targets" pop-up: 4 steps with upload, cohorts, fair-workday gate, review & publish.

## 9 Dec (late) · Incentives, Payouts, Nudges, Targets, Beat plans, Command Centre, SE pages
**Incentives & Payouts**
- Needs your decision: one shared attention list (`P.vpNeed`): tag, what needs deciding, who and when on the line below, amount and Review at the right end, "N more" expander. *My call:* overdue disputes and over-cap schemes sort first, then money at stake, then age.
- Monthly gate by cluster: legend removed, light hover cards on every bar segment (all `P.shareBar` bars now), a row opens an AI pop-up (who is short, on what, what to ask the CM). *My call:* the pop-up wording and its Nudge CM action.
- Earned by target: rows rebuilt to match the gate rows, gradient bars, footnote removed. *My call:* blue gradient bars (data, not state).
- SEs at risk: framed table, cohort as a neutral tag with its dot, definition moved to the Gate column tooltip. *My call:* sorted by distance to the gate.
- Payouts: tables framed with equal header spacing; disputes moved up; payout schedule rebuilt as week tiles with their dates ("Week 48 · 23 to 29 Nov"), status and amount, plus confirmed of total. *My call:* tile design and the confirmed/provisional bar.

**Nudges**
- Needs your attention follows the CM My Team pattern (no photos, Review at the right, coral wash).
- New "Recent replies" (latest 5 replies to nudges); a row opens the conversation with a reply box. *My call:* sample reply texts; the conversation is a pop-up because Communications is not built yet.
- Rules tables: same hairlines as every table; the sticky Actions column has its own background and soft edge.
- Empty selects and all placeholders read light grey everywhere. Send nudge: CM list no longer shows the "CM" label.

**Targets & Allocation**
- Day / Week / Month switch on the tab row. *My call:* Day and Week show each monthly target's share for that period (1/30 and 7/30) with sample pace.
- Needs your attention uses the shared list (title and sub on separate lines, neutral count).
- Target coverage: half-donut of overall coverage with per-cluster bars; sample data at ~72% (one cluster complete). No View all.
- Hit rate by month redrawn in the reference style, one target at a time. *My call:* target switch inside the card.
- Ask vs result: labels never overlap; chart taller.
- Target change requests: store and change first, who, why and age on one muted line, Reject/Approve at the right; figures in the pop-up.
- Cohort gates rebuilt: cohort tag, "Judged on…", weekly gate bar and monthly gate state bar, consistent gradients, no all-caps labels.
- December targets: Draft pill and Edit button in the header; one tile per target comparing November and December.
- Set December targets form: step 1 rebuilt (Start from: AI suggestion / Upload a file that AI reads / November targets; one AI line; December field per cluster with November target and projection as helpers; All India total). Gate step: three fields in one row and two impact figures. Review: "Started from" tile. *My call:* the file upload is simulated (AI fill from sample numbers).

**Beat plans**
- "Plan followed vs pace" scatter replaced by "Plan followed and pace by cluster": two bars per cluster with a goal tick, worst first.
- "Planned-visit funnel": real funnel per visit type (switch), drop between steps, sales below.
- "Weekly plan trend": reference-style line chart (navy line with points and fading area, dashed goal, legend below), switch Planned visits done / Month pace; AI plan changes as tags with hover.
- AI insights renamed "Beat plan insights".

**Command Centre**
- Impact by lever: levers not working come first as rows with one action; working ones collapse into chips (number shown, reason on hover).

**SE pages (VP Today tab, CM Overview)**
- New "Where the day went": the day as one strip (visits, calls, travel, breaks, no activity), a tile per activity and one AI line. *My call:* sample activity split until the SE app's activity log is wired; shared helper `P.seDay`.

**Global**
- Chart hover zones clamped inside the chart (core.js).

## 9 Dec 2026: VP Campaigns and Orders rebuilt (review: campaigns-orders-vp-review-9dec.md)

**Campaigns**
- New create flow (`#/vpcampnew`) in five steps: Goal (each goal names the KPI it moves), Audience (All India, clusters, cities, dark stores, SE cohorts or chosen SEs; search, choose all, CSV upload, customer group, live reach), Offer, Target and budget, Review (checks, Save as draft, Publish). Drafts can be edited, duplicated or deleted.
- New campaign page (`#/vpcampaign/<id>`): KPIs, one AI line with Nudge CM, progress against the expected line, funnel (Targeted, Reached, Pitched, Ordered), by-cluster table with Nudge CM, setup and activity; Pause, End, Duplicate. Campaign rows, Sales impact rows and Campaign results insights open it.
- Campaigns list: Dates column, "Not started" for drafts, Paused in the status filter. *My call:* new "Campaign calendar" (live campaigns on a month timeline, today marked). *My call:* removed the list's own AI strip (Campaign results already says it).
- CM requests: KPI row (waiting for you, budget left this month, return per ₹1); each request shows audience, offer and goal; Approve opens a pop-up to change budget, weeks and goal before approving.
- Sales impact: "Campaign sales by cluster" is a sorted bar list (long cluster names overlapped as columns). *My call.*
- Detail and create pages have no header filters (they are about one campaign).

**Orders**
- Rebuilt with four tabs: Overview, Needs attention, Cancellations and returns, Order log; Last 7 / Last 30 days switch on the tab row. *My call:* that switch replaces the header period.
- Overview: 6 KPIs, Order insights, Orders a day against the week before, Placed with an SE by cluster, Order health by cluster (opens the CM).
- Needs attention: bursts, ₹10k+ cancellations, issues open past 24 h, stuck orders, each with Ask CM. *My call:* thresholds and which issues count; escalation times from the client rules.
- Cancellations and returns: KPIs, reasons for cancellations and returns, by-cluster table.
- Order log: status and placed-by filters, search, 25 a page; each row opens a new read-only order page (items, timeline, customer, dark store, cluster, SE).
- Value lost = the sum of the cancelled and undelivered orders' own values, key-account orders left out.
- *My call:* removed "Orders per SE" (the chart linked to itself). *My call:* sample orders for clusters other than North Cluster 1 are generated (about 4.4k a week, 6–7% cancelled) until real data is wired.

## 9 Dec, Field side chat: lighter bar-chart gridlines (v931)
- User asked: "want them more lighter". The grey lines behind the bar charts (`css/controls.css`, `.dsc-cap .cap-a::before`) changed from `#eceff4` to `#f3f5f8`. The baseline under the bars stays `#e3e8f1`.
- My own call: none. The rule is shared by every chart drawn with these bar components, so the lines are lighter wherever they appear. Whether other bar charts should get the lines too is still the user's open question.

## 10 Dec · CM Beat plans: removed the switched-off edit code (v932)
- User asked: "proceed with 1" (remove CM beat plan editing; kick-off 2, 9 Dec: "no one can edit the beat plan, not even the national head").
- `js/mod-beat.js` only: deleted the draft/edit mode that was already turned off (`ed = false`): startDraft, draft state, planSugs, nearby add-ons, route-swap suggestions, move/priority/reassign/remove stop controls, add stop/call, Review & Publish bar, "Apply suggestion" strip. The SE plan page renders the same as before (smoke: no errors; page text check clean).
- My own call: none. Plan history drawer and the read-only timeline are unchanged.

## 10 Dec · CM Beat plans: leave impact line (v933)
- User asked: "proceed with 2" (show what an SE's leave costs; no one-day reassignment, client 12 Nov).
- `js/mod-beat.js` only: new helpers `lvMove` / `lvTxt`. For an SE on leave (not weekly off), the "no plan" text now says how many visits move and to how many working days, e.g. "No plan that day. Its 5 visits move to the next working day." Three places: Tomorrow / future-day table (Plan column), the day view in the SE plans calendar pop-up, and the SE plan page when the SE is on leave today.
- *My call:* "visits" = the customers due that day (same number as the Customers due column). Days = following working days needed at up to 25 visits a day (client, 12 Nov) minus what is already planned there. Weekly off keeps its old text, since plans skip weekly offs by design.

## 10 Dec · CM Action Centre: failed check-in checks (v934)
- User asked: "proceed with 4" (3 Dec, Gopala: T-shirt must be seen in the check-in selfie; random selfies 2 to 4 times a day, configurable; liveness check).
- `js/mod-actions.js`: new case type `achk` "Check-in check failed", sample data `D.attChecks` (1 T-shirt fail on an SE who hasn't checked in, plus random selfie missed and liveness failed). Category Attendance, listed under "SEs needing attention" next to Not checked in; row action Call; drawer `acChk` with What happened, When, Attendance, Random checks a day, Photo; footer Call, Nudge, Mark reviewed / Reopen.
- `js/mod-overview.js`: `achk` added to the "Call SEs" lane of Needs your attention.
- `js/mod-settings.js`: new setting `rand_checks_day` (default 3, range 2 to 4) and a view-only rule "Check-in checks" under Field discipline (set centrally).
- *My call:* the CM sees these cases at all (assumption, register C12); T-shirt fail = High priority, others Medium; the setting is view only for the CM (central rule).

## v936 (10 Dec) · Action Centre shows every check-in check case
- Ravin: all 5 "Check-in check failed" cases show (T-shirt, 2 liveness, 2 random selfie). They are exempt from the 2-per-type cap in NA.items (js/mod-actions.js). Published over a peer's v935 (Action Centre list-only layout), which the Mac copy now also has.

## v937 (10 Dec) · Check-in checks run between 2 and 4 PM
- Ravin: random selfie and liveness checks happen between 2 and 4 PM. Sample check times now fall in that window (ages match the 15:50 snapshot); case reason and Settings rule text say "between 2 and 4 PM". T-shirt check stays at morning check-in.

## v938–v940 (10 Dec) · Training card on the SE page (easy item 5)
- New "Training" section card at the end of the SE page Overview (after Top brands / Category mix): three tiles (Modules passed x / 6, Retakes, Next re-test with module) and a module table (Module, Result pill Passed/Failed/Not started, Score, Attempts, Next step: re-test or due date, or passed N days ago). Six sample modules, pass mark 70%, seeded per SE (new SEs have more not started). Meta says "Sample data".
- The health score's "Training completion" parameter now reads the same modules (x of 6 passed) so the two never disagree. (My call)
- Code: P.seTraining / P.seTrainCard in js/mod-team.js; called from overview() in js/mod-team2.js. CSS classes vco-tt, vco-tf, vco-tp.

## 21 Dec · Communications and customer map removed (user)
- Communications removed for CM and VP: sidebar item, header Messages button, inbox and page. Old links open the home page. Calling stays.
- (My call) Message buttons open the short "Message SE" pop-up; Reply removed from "From leadership" cards on Nudges; the follow-ups suggestion links to Nudges.
- Customers & Opportunities (CM) and Customers (VP): Map view and the switch removed, table only. VP card renamed "Customers by dark store".
- (My call) Customer and Open pool tables scroll sideways on phones; the old stacked layout overlapped.

## 21 Dec · Reports hidden, beats card, empty cells (user)
- Reports & MIS hidden for now, CM and VP: sidebar items off, old links open the home page. To bring back: NAV_HIDE in core.js, REPORTS_OFF in mod-vp.js, and the links removed from the campaign outcome summary (mod-campaigns.js), the VP data status drawer (mod-vp7.js) and the month-close review date (mod-vp.js, now opens Sales analytics). "Reports & MIS" also came off two "used in" lists in mod-settings.js.
- Customers & Opportunities: table title is "All customers".
- Beat Plans, "Today's beats so far": cleaner. One bar for the SEs, four plain tiles for the work, 20 card padding, 16 between blocks, 12 between tiles. (My call) "SEs on schedule" tile replaced by "Visits done", because the bar already says it; summary sentence, small bars and tick marks removed.
- Empty table cells show "--" in every table (mod-controls.js), instead of blank.
- Fixed: the pop-up listing where each SE stands crashed when an SE had not checked in.
- Beat Plans KPI tiles made bigger (user): number 26 to 30, label 13 to 14, line under it 12.5 to 14, padding 14/16 to 20, 12 between lines.

## 21 Dec · Overview and daily briefings (user)
- Needs your attention: the table fills the card (scrolls inside), no empty space under it.
- Field activity: View All and the Conversion line removed.
- Team health: AI insight names each SE's city. (My call) Cities / Dark stores switch, because a CM owns both; the dark store list scrolls.
- Customer base: the "Most slipping cities" table is replaced by three separate rankings (Stopped ordering, Ordering less, No first order), each by share of that place's customers. Ordering less = spent half or less in the last 21 days against the 21 days before (my definition).
- What's selling by brand: every brand, scrolls. Dots removed from both "What's selling" titles.
- Top and Least selling products: rows share the card height, so the lists line up.
- Briefings: buttons left the greeting; one sun icon in the top bar opens a menu with both (CM only).
- Briefing pop-ups: KPIs 2 × 2 with bigger numbers, attention on a soft red card, AI suggestions as white cards without blue dots, no footer buttons (Publish Agenda, Review Priority Actions, View Tomorrow's Beat Plan, Review Pending Actions). "This week's focus" (old Command Centre) is no longer reachable.

## 21 Dec · Action Centre table (user approved the mock-up)
- One table card, "Issues to act on", replaces a card per issue. Columns: Issue, Who, Waiting, action.
- Grouped by priority with a count of issues; any group opens and closes, Low starts closed.
- Repeated issues are one row that opens (59 issues in 37 rows). It sits under the highest priority inside it.
- Removed: row icons, priority pill per row, Location column, second time line (still in the case panel).
- (My calls) A combined row's button says how many ("Review 5"); an issue with another priority shows its own pill when the row is open; rows and the case panel say "the VP" instead of "National Head".
- Overview, Customer base: "Ordering less" definition confirmed by the user (half or less in the last 21 days against the 21 days before).

## 21 Dec · Team, SE page, nudge rules and Overview batch (user)
- Overview: "Where customers are slipping" shows the top 3 per list with bars; Field activity numbers are larger.
- Every "Needs your attention" card uses the My Team one. It is removed when an SE has nothing to act on.
- Nudge rules set centrally: Threshold, Status, How it's sent, If not fixed and Priority are switched off; only the message can be edited.
- My Team: cohort card wider than attention (60/40); cohort bars blue, red when behind; title and filters stay in view while scrolling (every page that has filters).
- SE page: SE ID is POC ID; Health score card filled; Targets is a long bar with a mark for where it should be by now; attendance says Fair day or Not fair; On leave is grey.
- SE page: Today's activity and Visits, calls & orders are one Activity tab. Today's status has five figures. Visits, Calls and Orders placed are separate lists with their own period.
- Customer book: customer photos; filters are All, Active, New, Reactivated, Inactive, Others. Organic customers is now "New customers added by mechanics", without the sub text.
- (My calls) Red means under 60% of what's expected, the same as "Behind" in the table; "View beat plan" removed from the CM's SE page, the VP keeps the Beat plan tab; a fair day is 8 or more orders (sample data); Others holds At risk and First order pending; lists on Activity show 5 rows at first; "new customers" leaves out anyone whose last order was over 30 days ago; the target mark is worked out per target so it always agrees with "behind".
- (My calls) "National Head" is now the VP everywhere (project rule: VP, CM, SPOC only), and approval steps are CM then VP. The Action Centre count in the menu and bell equals the table (59; it said 49).
- (My calls) Narrow screens: target bars move under their label, the calendar uses ✓ and ✕, the attention list is no longer cut off.
- Action Centre: cases now open as pop-ups that match Figma (Final · Overview › Case pop-ups): leave, can't check in, shop location changed, shop shut, request sent to the VP, no work for 4 hours, visits down, pay claim. Each title says the issue; only what the decision needs is shown; the decision is in the footer. Return is a side sheet (items, customer and SE in one row, reason, notes, photos). "Escalate to VP" is a secondary button in the footer. Text inside cards is 14 everywhere. The "check-in far away" case is removed: the app doesn't allow it.
