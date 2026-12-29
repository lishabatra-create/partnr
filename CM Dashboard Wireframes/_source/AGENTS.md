# Partnr CM dashboard wireframes

Grayscale-style wireframes for the Cluster Manager dashboard. The user is a **designer, not a developer**: use plain words, run everything yourself, and show changes rather than describing them.

Product facts, personas and rules for talking to designers are in `/Users/user/.t3/projects/partnr/AGENTS.md` (the main Partnr project). Read it first. This folder is separate from that project and from the live sites.

## What's here

- `view/`: the wireframes to open and click through. Start at `view/index.html` (a copy of `Main.html`).
- `gen.py`: the current source. All screens are generated from it; edit this, not the generated pages.
- `roster.json`: the 48 SEs with store, cohort, targets, today's figures, weekly off (`weekoff`) and coming leave (`leave`). Every screen uses it; `gen.py` stops if a name or store isn't on it. The same figures are worked out again inside `pages/Targets.html`, so change both.
- `pages/`: My Team (added 25 Dec 2026), Roster (added 29 Dec 2026), Customers, Offers, Products, Targets & incentives and SE detail. These are hand-built interactive pages (with scripts), merged on 25 Dec 2026 from `~/Downloads/Partnr CM dashboard wireframes`. Edit their content here; `gen.py` adds the shared nav and top bar. Incentives is a tab inside Targets & incentives, and there is no separate Incentives page.
- `pages/wf.js`: the shared script behind every screen (27 Dec 2026): menus, filters, pop-ups, messages, search, and what each button does. `gen.py` fills in its data and writes `ds/wf.js`; edit `pages/wf.js`, never `ds/wf.js`. What each action does follows the live dashboard.
- `se-periods.json`: each SE's week and month figures, plus today's visits and calls, the same as on their own page. My Team, Sales and Visit & call results read it.
- `project/`: generated screens and `canvas.json` (board layout and sticky notes) for the online version.
- `prev/`: generated preview pages and screenshots.
- `gen_v1.py` to `gen_v47.py`, `ed*.py`, `new.py`, `old/`: earlier versions and one-off edit scripts. Keep; don't run.
- `h.json`, `m.txt`: measured screen heights.

## Design system (required)

The user's rule from 25 Dec 2026: this project must follow the design system exactly. It lives in the main project at `/Users/user/.t3/projects/partnr/design-system/` (this folder has no copy).

- Each branch of the Partnr project has its own design system (user, 25 Dec 2026): `design-system/` is for `dashboard-new`; the older `Partnr Management Dashboard/design-system.md` is for `main`. These wireframes belong to `dashboard-new`, so never use the older one here.
- **Check that the Partnr project is on `dashboard-new` before running `gen.py`** (`git -C /Users/user/.t3/projects/partnr branch --show-current`). `design-system/` isn't on `main`, so switching to `main` removes the folder and the rebuild fails.
- New parts go straight into `design-system/` once the user approves them; they don't have to be in Figma first.
- Before designing or building anything, read `DESIGN_SYSTEM.md` in full, then `tokens.css` and every file in `components/`.
- Use only its tokens and components: no new colours, font sizes, spacing, radii or shadows.
- If a screen needs something the system doesn't cover, stop, tell the user what's missing, and propose an extension built from existing tokens. Never invent it silently.
- Side sheets (user, 28 Dec 2026): everything in a side sheet sits in a card with a heading above it, with nothing loose. Done on Home. Still to do in the side sheets on Beat Plans, Visit & call results, Sales (Orders) and Offers; Customers and SE detail not checked yet.
- Before calling any screen done, run it against `CHECKLIST.md` and report the result, including every failure.
- Converted on 25 Dec 2026: all screens use the system. The hand-built pages use `pages/pages.css` (tokens only). Extensions approved that day (option cards, calendar day cells, notes) are in `design-system/components/extensions.html`. Layout helpers are in `ds/wf.css`.

## Component guide (preferred, 25 Dec 2026)

`component-guide.md` lists the parts and blocks that exist in the built dashboard code (snapshot of branch `release-0.0.1`). The user prefers reusing its parts (section 4) wherever possible and keeping the design system within them. It's a preference, not a hard rule. The design system still sets the look (Poppins and tokens, not the guide's Inter and hex values). When a screen needs a part the design system lacks but the guide has, propose adding it to the design system first.

Where the code and the design system disagree, the design system wins (user, 25 Dec 2026): toasts sit bottom right (code: bottom centre), tables have no Export button (code has one), and filters read "Status: All" (code: "Status **All**"). Number cards (user, 28 Dec 2026): label and number stacked with the icon beside them in the top right corner (code: label and icon on one line, number below). Details rows in side sheets and pop-ups (user, 28 Dec 2026): compact, no lines, 10 apart (code: some have lines). Selected filters (user, 28 Dec 2026): one chip per option on the next line, with Clear all (code: no chips). Developers need to be told about these six; include them in any change list or handoff.

Block labels (`data-block` IDs) and `WIREFRAME-CHANGES.md`, from section 2 of the guide: don't label everything at once (user, 25 Dec 2026). Settle the pages first. Label a page and write its change-list lines only once the user says its layout is final.

## Check the old prototype first

When the user says "previous designs", they mean the live dashboard, https://partnr-dashboard.vercel.app/ (user, 27 Dec 2026). On that day it ran the same code as `manager-dashboard/`. Check it there, not in `component-guide.md`, which is older: for example, the live SE page has three tabs (Overview, Activity, Customer book), not four.

The wireframe decisions of 24 and 25 Dec 2026 are newer than the old prototype's and win over them. Many were made in an earlier chat, so check there too (`~/.claude/projects/-Users-user--t3-projects-partnr/6ea4eb5d-84eb-4ce8-9bb4-9925eca5f64e.jsonl`).

Before drawing or changing a page, open the matching module in `/Users/user/.t3/projects/partnr/Partnr Management Dashboard/manager-dashboard/` and read the dated user decisions in its code comments. On 25 Dec 2026 the first Orders tab went against several of them. From Orders & Service (approved for Sales, Orders on 25 Dec 2026):

- Return approvals are automatic. They never come to the CM.
- Many orders in a few minutes is about the SE: one order may be split to earn incentives.
- Show one row per kind of problem, not one per case. Problems go up with Escalate to VP.
- The CM only looks at battery and warranty replacements, with no Approve or Reject (client, 17 Dec 2026).
- Left out on purpose: order trend, orders by value, ordering customers, outcomes per day, AI insights.

## Page status

- Sales: redrawn on 29 Dec 2026 (see Sales below), **waiting for the user's review**.
- Orders: old draft, **to be redrawn next** (see Sales below).
- My Team: the 25 Dec redraw was rejected; the earlier design is back (user, 27 Dec 2026). Don't redesign it unless asked. Five UX changes agreed and drawn on 28 Dec 2026 (see My Team below), **waiting for the user's review**.
- SE detail: redrawn on 25 Dec 2026, **not final**. Skipped for now (user, 27 Dec 2026); come back to it.
- Beat Plans, Visit & call results: finished drawing on 27 Dec 2026, **not reviewed yet**.
- Beat Plans, Live and Calendar: changes agreed and drawn on 29 Dec 2026 (see Beat Plans below), **waiting for the user's review**. Not decided yet: the month as a list of days on a phone.
- Offers: additions drawn and reviewed on 28 Dec 2026, no changes asked for. Not labelled yet: ask whether the layout is final first.
- Reports: left out, no page (user, 28 Dec 2026). The user also hid it on the live dashboard on 21 Dec 2026. To ask the client: do CMs send anyone a weekly or monthly report, or look back at older weeks?
- Home, Morning briefing and Evening review: UX finished (user, 28 Dec 2026), **only UI is pending**, in the UI thread. Don't change what is on these pages, the wording or the flows unless the user asks. Not final yet: label them and write their change list only after the UI is done and the user says the layout is final.
- No page is final yet.

## Finalizing each module (user, 28 Dec 2026)

The user finalizes each module in its own thread. All threads share this one folder, so:

- Change only your module's page. `gen.py`, `pages/wf.js`, `pages/pages.css`, `roster.json` and `se-periods.json` feed every page: keep edits there small, and re-read the file just before editing in case another thread changed it.
- Run `git status` before you start and before you save. Save only the files your change touched (`git add <files>`, never `git add -A`). If a rebuild also changes pages from another thread's unsaved work, leave those for that thread.
- Propose changes in a short table first (what each piece is for, was it on the live dashboard, keep or leave out). Draw after the user agrees. The user often removes things added without asking.
- When the user says a layout is final, update Page status here, label the page and write its lines in `WIREFRAME-CHANGES.md`.

Questions for the client, still open (checked against the 24 Dec call on 28 Dec 2026; the numbers stay the same, so some are missing):

1. Does the CM decide warranty claims? Answered: no, they only see them (client, 17 Dec 2026).
4. Do CMs send weekly or monthly reports, or look back at older weeks?
5. When does a customer count as reactivated: after how many days without an order? The 24 Dec call did not define it: 60 days was only an example filter for a calling list (54:16), and one month was an example for a coupon (1:16). The Welcome back offer uses 30.
6. What counts towards the health score, and what are its cut-offs? On the call our side showed 13 parameters; the client said they can decide them. Answered: the 13 parts and weights are right (user, 29 Dec 2026).
7. Is the SE roster weekly or daily? On the call: the CM uploads the roster and week offs (1:32), but not how often. Answered: weekly for now (user, 29 Dec 2026).
9. How does the product record "Opened the customer app" and "Pitched a product"? On the call: opening the customer app is tracked during the visit recording (1:27); pitching was checked by analysing calls (1:28), nothing said about visits.
11. Does a shop that has never ordered count as an active customer? Every page now shows the 495 as "No orders yet", apart from active (user, 29 Dec 2026).
13. When a CM escalates, how soon should the VP reply, and does it depend on the problem? The live dashboard says 24 hours, on Orders only. The line is off every Escalate to VP pop-up until the client confirms a time (user, 28 Dec 2026).

Answered, so don't ask again (user, 28 Dec 2026, after checking the 24 Dec call):

- 2: a CM can't create an offer. A CM can create daily incentives for SEs.
- 3: customer campaigns always come with an offer.
- 8: both. An SE shows on Home after 2 hours of no activity; the CM is alerted at 4 hours.
- 10: a CM has five targets: retail GMV, Partnr GMV, orders, new and unique customers. Reactivated is shown as a count, with no target.
- 12: automatic nudges go to the SE app, not WhatsApp.

24 Dec client call: the clearest transcript is `~/Downloads/Tower-D 3 - Listening transcript.txt`. Use it before `Tower-D 3 - Transcript.txt`.

## UX first, UI fixes in their own thread (user, 28 Dec 2026)

- The Home thread works on UX only: what's on the page, order, wording, flows, what each button does. UI fixes (spacing, colour, borders, card styling, alignment) go to a separate thread the user will create.
- If the user asks for a UI fix in the Home thread, remind them of this first and offer to add it to the list below. Don't just do it.

UI fixes waiting for that thread:

1. Side sheets: put loose parts in a heading and card on Beat Plans, Visit & call results, Sales (Orders) and Offers. Check Customers and SE detail.
2. Done and approved (user, 28 Dec 2026): the menu shows the Partnr logo, has 12 above Home, and its top row is as tall as the top bar. At 820 wide and below the side menu slides in over the page, opened by the menu button in the top bar (`.ds-top__menu`, `.ds-side.is-open`). Between 821 and 1100 it starts as icons, and the CM can expand it (user, 28 Dec 2026). The expanded menu sets the positions: icons don't move when it collapses to 64 wide, only the avatar moves 9 left (user, 28 Dec 2026). This also stopped Home scrolling sideways at 390.
3. Drawn, waiting for the user's review (28 Dec 2026): on a phone, a table's search takes a full line under the title with the filters below it, so Sales, Orders no longer scrolls sideways at 390. On Home, the six groups in Needs attention are tabs (`.ds-tabs`), not a segmented control (user, 28 Dec 2026; an exception to the design system, which keeps tabs for sub-pages). The tabs have no numbers; the total is a red badge (`.ds-badge--critical`) beside "Needs attention", hidden at zero (user, 28 Dec 2026). The headings in both View all side sheets, SEs and Decisions, have the count in brackets, "No activity (2)", "Waiting (5)" (user, 29 Dec 2026). Always one line: text 14 from 1280 up, 12 just below that, and scrolling sideways on a phone. Tabs in any card: the line runs edge to edge, like a table, and a table right under them starts at that line (user, 29 Dec 2026; in the design system, applies by itself).
4. Design system: decide whether to add Home's 3 + 3 number card layout, all six in the Main size.

## Home (user decisions, 28 Dec 2026)

- Number cards: Retail GMV, Partnr GMV, Orders in the top row; New, Unique and Reactivated customers in the second row. All six are the Main size (user, 28 Dec 2026). Reactivated and Customers are one card (user, 28 Dec 2026): the count with "Ordered again today" beside it, then "Total customers" on one line, and active, inactive and no orders yet on the next. No chart: the user found the bar confusing. Customers with no orders yet (495) are apart from active on Home too (user, 29 Dec 2026; they counted as active before), so active is 1,953, the same as on Customers, SE detail and Offers. The design system says 3 + 2 for the main numbers; ask the user before adding this to it.
- Reactivated customers stays on Home because the client asked for it, but shows only the count, with no target (settled, 28 Dec 2026). The target also came off My Team, SE detail and the team targets in Targets & incentives (user, 28 Dec 2026). Still there: the incentive gates and goals (Yellow gate, one Blue goal) and the win-back drives, because the client ties reactivation to incentives. The user chose to leave incentives as they are (28 Dec 2026).
- No "SEs against today's target" bar on Home (user, 28 Dec 2026). My Team shows the three groups.
- "SEs who need you" is white with the red stroke kept; its rows have a grey stroke. Its header is "Needs attention" with "SEs who need you" as the grey line, beside a light red box as tall as both lines with a red icon (user, 28 Dec 2026). It started as a trial on Home and is now the design on every page: see Needs attention card below.
- "SEs who need you" shows only the name, one chip per issue and the button, with no triangle on the rows (user, 28 Dec 2026). Issue chips are filled everywhere: the card, View all, the SE side sheet and My Team (user, 29 Dec 2026; in the design system). Decision results in the Decisions side sheet (Approved, Rejected, Confirmed) are filled too (user, 29 Dec 2026). Other status chips outside tables stay outlined. Clicking a row opens the SE in a side sheet, which replaced the side card (user, 28 Dec 2026); it shows the same six rows for every SE: check-in, last activity, visits, calls and retail today, November. The right column holds Decisions (rows, not a table), then Products that dropped. Row buttons are only Call or WhatsApp (user, 28 Dec 2026; it was Nudge). WhatsApp opens the message to check and send. The message box in every pop-up grows to show the whole message. On Home, today's retail is a red chip for the SEs listed because of it, and Ritu's November chip is left out; My Team shows the same chips, SE detail is unchanged.
- Filters above "SEs who need you" (user, 28 Dec 2026): All, Not checked in, No activity, Behind plan, Behind target. Each SE counts in one group only, the most urgent, and the list follows the same order. Behind plan: under 30% of today's calls or visits. Every group stays visible at zero. An empty group says "all handled" or that nothing came up, with a button to see the other SEs; "Nothing needs you right now" shows only when All is empty.
- "SEs who need you" shows the first 5, with View all at the top right of the card that opens everyone in a side sheet, one section per group (user, 28 Dec 2026). An SE opened from there has a back arrow to the list; close shuts both, and Mark done returns to the list. The red badge counts everyone.
- On Home, an SE who has checked in and done under 30% of today's calls always gets a red calls chip (user, 28 Dec 2026: added for Ritu and Ravi).
- **Safety incidents are removed everywhere (user, 29 Dec 2026):** the SE app has no way to report one, so the dashboard has no safety tab, tag, notification, nudge topic or case page. Don’t add them back unless the SE app gets a way to report one. Ravi Chauhan now needs attention for low productivity (Calls 1 of 10, 7 visits open), with the normal 24 hours.
- Two kinds of message (user, 28 Dec 2026): a **nudge** goes to the SE app (automatic nudges, broadcast, Products that dropped); **WhatsApp** is the CM's personal message to one SE who needs them, as the client asked on the 24 Dec call. Not matched yet: on Customers, one request to pitch goes on WhatsApp only and another to the app with WhatsApp as a tick box. The user confirmed keeping both.
- Bell in the top bar, every page (user, 28 Dec 2026): opens a list of notifications; it used to scroll to "SEs who need you", as on the live dashboard. Only SEs with no activity for 4 hours (the alert in Settings; at 2 hours the SE only gets the automatic nudge) and requests to the CM, newest first, in New and Earlier today; no nudges or routine updates. The red count is what came in since the list was last opened. A row opens its side sheet or pop-up over the page the CM is on, never by going to Home. A handled one leaves the list, and Undo brings it back. Nothing later than the page's own time shows, so Morning briefing is empty. The times are made up to match "waiting" in Decisions (`NEWS` in `pages/wf.js`; keep both in step). Built from the profile menu and the red count badge, no new parts.
- What the CM already did shows only in "History today" in the SE side sheet, never under Issues and never as chips on Home (user, 28 Dec 2026; blue chips were tried on the row and removed, "With the VP" too). Calling, messaging or escalating never marks an SE as done. A call or WhatsApp from another page counts too; a nudge doesn't.
- "History today" uses `.ds-history` from the design system (user, 28 Dec 2026): oldest first, today only: check-in, automatic nudges not opened, and what the CM did, with the reason for an escalation and the note from Mark done. Older days stay out; a pattern over days belongs on the SE's own page.
- Mark done opens the same pop-up everywhere: Home, Sales (Orders) and Visit & call results (user, 28 Dec 2026; it was one click for most of them, which was inconsistent). It is `askDone` in `pages/wf.js`; use it for any new Mark done. The field is labelled Remarks on every page (user, 28 Dec 2026), with an example inside; it never asks "Are you sure?". The note is optional, and shows in My profile, Activity log; for an SE also in History today and Done today. Undo removes it.
- Escalate to VP opens the same pop-up everywhere, over the side sheet (user, 28 Dec 2026; Sales had its own side sheet): who it goes to, and a required Reason. It is `escalate` in `pages/wf.js`.
- Approve and Reject both ask first, in a small pop-up that says what will happen (user, 28 Dec 2026): leave on Home and My Team, warranty claims on Orders until it is redrawn, disputes in Targets & incentives. Rejecting always needs a reason, which the SE sees (user, 28 Dec 2026). Use `approve` and `reject` in `pages/wf.js`.
- Rule for developers (user, 28 Dec 2026; not drawn): an SE leaves "SEs who need you" on their own when the problem is fixed, for example when they check in. One issue fixed removes only its chip; the SE leaves when no issue is left. Put this in the handoff.
- SE side sheet, main button (user, 28 Dec 2026): Call for Not checked in and No activity; WhatsApp for Behind plan and Behind target. The advice line matches. The message is not in the side sheet: WhatsApp opens the same pop-up as on the row, with the message written and editable, and the sent text shows in History today (user, 28 Dec 2026). To mention to the client: on the 24 Dec call they asked for one click; this is two.
- The page button is Morning briefing until noon, then Evening review (user, 28 Dec 2026). Home is drawn at 16:00, so it shows Evening review. Both pages keep their two tabs. Everything above the tabs stays the same when the tab changes: the title is the date ("Tuesday, 10 Nov 2026"), with no line under it (user, 28 Dec 2026; the design system asks for one, so this is an exception). Before 18:00 Evening review opens `EveningNow` ("So far today", Home's 16:00 figures, "still open" and never "missed"); from 18:00 it is `Evening` (user, 28 Dec 2026). From Morning briefing, the Evening review tab returns to the version the CM came from. All three review pages show the numbers in Home's order: Retail GMV, Partnr GMV, Orders, New, Unique (user, 28 Dec 2026). The day is in one heading above the cards ("Yesterday’s results", "Results so far", "Today’s results"; 16, because a group of cards is a section too; in the design system since 28 Dec 2026), not on each card; the cards show the % of target, as on Home (user, 28 Dec 2026).
- Decisions and Products that dropped show 3 rows at most (user, 28 Dec 2026). View all and See all sit at the top right of their cards as blue text buttons (user, 28 Dec 2026). View all on Decisions opens a side sheet with Waiting and Decided; See all on the products opens the Products page. A decided request leaves the page, with Undo, and the next one moves up. Decisions go by longest wait (user, 28 Dec 2026). Nothing on Home may open a side sheet by going to another page, because the page behind it changes (user, 28 Dec 2026): Warranty claims are no longer a decision (user, 29 Dec 2026). In their place: "Customers without an SE: 28", the customers of Manoj Tiwari, who left. Review opens one table: a recommended SE for each customer, with the reason, and a New SE menu in the same row that starts on the recommended one (user, 30 Dec 2026; replaces splitting between 3 SEs or giving all to one). How the SE is recommended is a sample rule: shops nearby first, then the fewest customers. What is reassigned on one page shows on the other (`LEFT` in `pages/wf.js`).
- "Handled by the system today" is one line under "SEs who need you", in the left column; clicking it opens a side sheet with the totals (user, 28 Dec 2026). The side sheet lists the SEs who didn't open their nudges, with how many and the last one, instead of the latest nudges (user, 28 Dec 2026). The counts add up to 26, and all nine SEs are in "SEs who need you". The four totals are small number cards right under the "Nudges sent" heading, with no card around them (user, 28 Dec 2026).
- "Products that dropped" is worked out, not typed in (user, 28 Dec 2026): one row per product, with the change and money lost for all the stores in the filters, so the numbers match the Products page. The line under the name says how many stores had a sharp drop, and where it was biggest ("Sharp drop in 11 stores, most in Okhla"). A row never mixes one store's numbers with a count of other stores. A product shows if it is down 5% or more in total and dropped sharply in at least one store: down 20% or more, over ₹1,000 lost (₹2,000 until 29 Dec 2026, when all sales figures came down to match the SEs'), falling clearly faster than the dark store, not out of stock (the Products page's rule, applied in `gen.py`). Most money lost first, 3 at most. It always compares 1 to 10 Nov with 1 to 10 Oct, whatever the Today / This month switch says. Nudge picks every SE in the stores with a sharp drop (not those on leave), and the CM can remove some in the pop-up. A row opens the product; See all opens the Dropped list (`Products.html#dropped`).
- The user closed the UX work on Home on 28 Dec 2026, so what is drawn now is the agreed version.

## Beat Plans, Live and Calendar (user, 29 Dec 2026)

- Extra calls sent today are one line under the number cards on Live, "Extra calls today: 8 of 20 called, 3 orders", like "Handled by the system today" on Home. It replaced the card. It follows the filters and shows only when there is something to show. It opens a side sheet with each list sent, and each SE's calls and orders. A list just sent shows there, and in Calendar on today and in the month. "Add extra calls" is at the top right of SE progress.
- Live's table is "SE progress", with no line under the title (user, 30 Dec 2026; it was "Visits and calls by SE"). Columns: SE, Visits, Calls, Orders, Last activity, then Status, Needs attention and the buttons, as on My Team. The word is "Needs attention" everywhere, also in the filters, never "Issues" (user, 30 Dec 2026). It has My Team's tabs and names: All, Behind, Slightly behind, On pace, with counts that follow the search and every filter, and a Status column only under All. In the card's header, left to right: Search SE, List / Map, Add extra calls. The tabs and search also apply to the map. The third number card is "SEs not on pace", because Behind is now the name of one group. The groups here go by visits and calls done; on My Team they go by the targets, so an SE can differ between the two.
- There are no priority visits (user, 29 Dec 2026). The column, tags, filter, issue, key target and messages about them are gone on every page. Don't bring them back.
- Each row on Live has Call, WhatsApp and Nudge, as on My Team (user, 29 Dec 2026).
- Map on Live is a real street map with the list of SEs beside it (user, 29 Dec 2026; it was a drawing with rough positions). The list has the table's rows, order, tabs, search and filters. SEs who would overlap share a black pin with their number; choosing it zooms in. An SE who has not checked in has no pin. Choosing an SE shows today's route: numbered stops, done, missed, next and later, with Open SE and Plan history. Lines are straight and show the order, not the roads. The street pictures, Leaflet and the made-up shop positions are in `../map/` (outside `_source`, not made by `gen.py`), cut from the old dashboard's map files. Keep "Map data © OpenStreetMap contributors" on the map.
- Map, the cards and colours (user, 30 Dec 2026): each card is about visits and calls, two numbers with bars, plus a tag only when the SE is idle, absent or not checked in. Everything that needs attention shows once the SE is opened. Pins are only Working or Idle; hovering a pin shows only the name.
- "Your changes" shows only on a day with a change (user, 30 Dec 2026). No empty card.
- Today's visits of an SE come from one place, `visits_` in `pages/wf.js`: the SE's page, the map and the Calendar all read it.
- Plan history is back (user, 29 Dec 2026): what the system replaced or removed in an SE's visits, when and why. It is under Visits in an SE's day in the Calendar (today and past days) and behind a button on the map's route. Today's page in the Calendar also lists all of them in "Changes by the system". `swaps` in `pages/wf.js` makes them up. The only reason is the old dashboard's: the customer ordered before the visit.
- Orders from the beat plan (number and value) are on the SE's page, Performance, Beat plan effectiveness (user, 29 Dec 2026).
- Left out by the user, 29 Dec 2026: first orders won, average sales by plan followed, weekly orders from beats chart, AI insights, today by territory, break time and planned route in km.
- Live works like My Team: a row opens the SE's page (user, 29 Dec 2026); the same issues as Home, all of them (user, 29 Dec 2026); most urgent first in every tab; an SE marked as done reads "Done today" and drops down.
- A plan change shows in the day of every SE in it, on Visits for a focus and on Calls for all, and goes when it is removed. The SEs in the four changes on 11 Nov are `WED` in `gen.py`; `inDay` in `pages/wf.js` works out what an SE is in. A later call change replaces an earlier one for that SE.
- On every coming day, Call mix, Change calls and Set focus at the top start a new change, also on 11 Nov. Edit in Your changes opens an existing one. Set focus and Edit focus both show Incentives, Offers and Custom, so an incentive can become an offer or a custom focus.
- "Duplicate" (user asked for a more professional name, 30 Dec 2026; it was "Use again") opens with that change's own values. They are in the link (`again` in `gen.py`), read by `P.panel`.

## Visit & call results (user approved the plan, 27 Dec 2026)

- The live Visits & Calls page is merged into this tab; there is no separate menu item. Order: number cards, Coaching, all visits and calls, past plan changes.
- The problems card moved to Needs attention as its last tab, Problems to review (user, 30 Dec 2026); it is not on Beat Plans any more. It always covers this week. SEs who already need attention also get "Promise missed" and "Complaint not logged" as tags on every page that shows their issues; other SEs only appear in the tab (`problems` and `tagProblems` in `pages/wf.js`).
- Periods: Today, This week, This month (user, 30 Dec 2026). Last month is only the comparison under Plan followed. 2 to 7 Nov is made up in `older`, with as many visits and calls as the SE's page.
- Problems are one row per kind: orders likely missed, complaints not logged, promises missed, suspicious visits. Rules from the live page: usual order of ₹3,600 or more; check-in over 100 m away; 3 or more visits under 5 minutes by one SE.
- Four number cards: Plan followed, Product pitched, Customer app opened, Order placed. Order asked for is the line under Order placed (user, 30 Dec 2026).
- Plan followed is the first number card (user, 29 Dec 2026): visits and calls done out of planned, today or this week, against the same time in the period before. It uses the same days as Beat plan done on each SE's page (`attend`). At 16:00, 60% of a day's plan is due, so the day before is counted at 60%.
- Who to coach is now Coaching, with Needs coaching and Doing best (user, 29 Dec 2026: top and bottom SEs). Doing best shows only SEs who follow at least as much of the plan as the team, most steps done first, with what they do more than most, and Send well done.
- Left out: orders by SE, products pitched, AI note.
- Every figure is counted from `se-periods.json`. Monday's visits and calls are made up in `pages/wf.js` (`logs`) so they add up to the week on each SE's page.
- "Asked why they stopped ordering" is one more step, only on visits and calls to win a customer back (user, 30 Dec 2026). It is in both checklists on the SE's page too, from the same visits and calls (`askedWhy`).
- The visit checklist has 7 steps (the live 6 plus "Opened the customer app"), the call checklist 6 (the live 5 plus "Pitched a product"). Kept by the user, 27 Dec 2026, because the cards count them. To check with the client: how the product records these two steps.
- The photo (`.ds-photo`) and the recording player (`.ds-player`) are in the design system (approved 27 Dec 2026). The photo stays a placeholder: the live site's `workshop-1.jpg` shows real people and number plates, so don't use it here.

## Offers (user approved the plan, 28 Dec 2026)

- Offers is the live Campaigns page renamed (24 Dec 2026). SE drives are in Incentives.
- Added: "Offers that need you" (one row per kind: ends within 7 days with under half told, most SEs under 25% told, starts within 7 days; when one is handled the next takes its place), and in an opened offer "Is it working?" and the products it covers.
- "Is it working?" compares customers a day during the offer with the 2 weeks before; up 5% or more is Working (the live page's rule). Under 3 days: too early to tell. Under 10 uses: too few orders to tell. The daily figures are made up in `pages/Offers.html` (`ba`).
- Left out: by-status bar, dark stores behind, number cards, result against target, suggested campaigns, Request a campaign.
- A CM can't create an offer (user, 28 Dec 2026), so there is no create or request button.

## My Team and SE detail (user decisions, 25 Dec 2026)

- SE detail has tabs: Activity, Performance, Customers (user, 29 Dec 2026; Activity was Today). The six Targets cards are on Activity only, with Today, This week and This month, starting on Today (user, 29 Dec 2026; week and month were on Performance). The old prototype's health score is back.
- Not on SE detail (user, 27 Dec 2026): Attendance, Training, Orders, Past visits and calls. Attendance opens from the calendar button at the top, orders are in Sales, daily visits and calls are in Beat Plans, Calendar. Training stays as just the count of modules passed, in the health score (user, 27 Dec 2026). Single visits and calls open from Beat Plans, Visit & call results.
- Five targets: retail GMV, Partnr GMV, orders, new, unique. Reactivated shows as a count with no target (user, 28 Dec 2026; it was one of six before). Orders count only those of ₹1,500 or more.
- No cohort numbers on My Team. Its Cohort filter only narrows the list.
- My Team has no number cards, no "Problems to act on now" list, no By place tab, and no progress column (user, 27 Dec 2026). Call, WhatsApp and Nudge are icon buttons on every row (user, 29 Dec 2026). Nudge is switched off only for an SE on leave. The customer columns have full names on two lines: New customers, Unique customers. Reactivated customers is not in the table (user, 29 Dec 2026).
- No line under a page's title, on any page (user, 30 Dec 2026). One alert, one request and one product keep a line of facts there: the SE, the time left, or the brand and offer.
- Pages with one table (user, 29 Dec 2026): Needs attention, Decisions, Nudge log, My Team, Roster, Customers. Three parts, 24 apart: the page header, the tabs, the table. The table is in a card of its own, with the stroke and corners of every card and the pages inside it, but no title and no line above it (`.wf-bare`; user, 29 Dec 2026). Search and filters are one row in the page header, search on the left. Up to three filters each have their own button; more than three go in one Filters button. In `gen.py`: `find`, `flt` (counts the filters itself) and `full`. Pages with several tables (Offers, Sales) keep their cards.
- My Team is sorted most urgent first (user, 29 Dec 2026): Home's SEs in Home's order, then others with an issue, then furthest behind, with leave last. This week and This month go furthest behind first, and the column reads "Needs attention today".
- My Team shows the same issues as Home (`home` on each SE, made in `gen.py`). The whole row opens the SE's page, never the page about an issue (user, 29 Dec 2026). A row for an SE with no issues or on leave opens the SE's page. An SE marked as done reads "Done today" and drops down the list. `team` in `pages/wf.js` connects the page to Home's parts.
- My Team has no title and no line about the order above its list (user, 29 Dec 2026): only the tabs, on the page itself, and the table in a card (`.wf-bare`). Tabs: All, Behind, Slightly behind and On pace, with count badges. Under All, every SE is in one list with a Status column, and Needs attention stays (user, 29 Dec 2026). The other tabs have no Status column. No pages. The search by SE or dark store is in the page header, left of Filters. An empty tab says "No one is behind", with a button to see the others. The counts follow the search, the period and every filter.
- My Team's filters are in one Filters button beside Today / This week / This month: City, Dark store, Cohort, Needs attention (user, 29 Dec 2026). It opens a pop-up like Myntra's: the filters' names on the left, the options of the one picked on the right (user, 29 Dec 2026). Several options can be picked; nothing changes until Apply. The same on Decisions. Up to three filters keep their own buttons and menus. What is picked shows as chips under the header, as everywhere. `filterMenu` in `pages/wf.js`: put `data-filters` on the button and a hidden `data-chip` button for each filter in the header.
- My Team has no Leave requests (user, 29 Dec 2026): they are decided on Decisions only.
- The roster is a page of its own, `Roster.html`, opened from the Roster button on My Team, with the breadcrumb My Team / Roster (user, 29 Dec 2026; it was a side sheet). It lists every SE by name, with columns for Dark store, Weekly off, Approved leave and Edit. Weekly off is the whole day with no date, "Sunday" (user, 29 Dec 2026). It has no line under the page title (user, 29 Dec 2026), no "Days off this week" title and no "Showing all 48 SEs" line. Filters: City, Dark store, Weekly off; City and Dark store go along from My Team and back. Edit opens a pop-up with the days as blocks, Monday to Sunday, no dates (user, 29 Dec 2026). The CM picks Every week (first, and it stays until the CM changes it) or This week (user, 29 Dec 2026). For this week, past days and days of leave are greyed out; for every week they can be picked and start next week. With Undo. Kept in `mem('offAll')` and `mem('off')`; read it only with `WF.weekOff`, as Beat Plans, Calendar and Attendance do. Upload roster is the main button. Its week is picked in a small calendar: any day selects the whole week, Monday to Sunday (user, 29 Dec 2026). Only coming weeks; this week is changed with Edit. It is `F.week` and `pickWeek` in `pages/wf.js`; use it for any week field, and add it to `design-system/` once the user approves how it looks. The roster is uploaded weekly for now (user, 29 Dec 2026). A reminder for when next week's is missing is proposed, not drawn.
- Figures on My Team: red under 40% of the target, yellow under 60%, also for SEs who haven't checked in or are absent (user, 29 Dec 2026). On leave, and targets of 1, stay black.
- My Team and Beat Plans, Live show every issue an SE has, the most urgent first. Never "+2 more" (user, 29 Dec 2026).
- Weekly offs (user, 29 Dec 2026): spread over Wed to Sun from 11 Nov (5, 6, 6, 7 and 24 SEs), made up. No one is off on Mon or Tue, because those days' figures are already drawn. My Team's roster and Beat Plans, Calendar both read `weekoff` and `leave` in `roster.json`, so a change shows in both. Up to 10 Nov everyone had Sunday off. In Call mix, Change calls and Set focus only SEs who work that day can be picked and are counted. Leave approved on Home or Decisions takes the SE off the plan. Not matched yet: Customers can add calls for Wed 11 Nov to an SE who is off, and the week chart on Sales stops at Saturday.
- Header on an SE’s and a customer’s page (user, 29 Dec 2026): photo, name, tags and buttons in one row, with no blue band. It is in the design system. Tell developers: the built dashboard still has the band.
- SE detail, the four tiles at the top (user, 29 Dec 2026): the values are 20. What Fair workday is made of sits in a tooltip on an info icon beside the %, one bullet each: orders, sales, visits, calls. Visits and calls each show against half of that SE's plan for the day; the % still counts the two together, as half the beat plan. The tooltip (`.ds-tip`) and the 20 values (`.ds-facts--lg`) are in the design system (approved 29 Dec 2026). Customers keeps 14, because its tiles are mostly words (user, 29 Dec 2026). Tell developers: the built dashboard has only browser tooltips.
- Top of the SE's page (user, 29 Dec 2026): name with the employee ID beside it, tags, then dark store and joining date. No % of today's retail target and no number of customers there. The Profile card is gone; leave in November is in Attendance.
- SE detail, Customers tab: what Inactive means (no order for 60 days or more) is in a tooltip beside the label (user, 29 Dec 2026).
- SE detail: a line under the group of target cards, 24 above and below it, divides them from the other cards (user, 29 Dec 2026), on Today and Performance.
- SE detail, Visits and calls today (user, 29 Dec 2026): only visits and calls are in the list, joined by a line as in History. Orders a customer placed in the app without a visit or call have no row; the line above the list gives how many customers and the amount, so the day's sales still add up.
- Left out: leaderboard, SEs on pace over time, what the numbers say, team attendance calendar, where the day went, organic customers.
- Every SE opens their own page: `SE.html#Name`, or `SE.html#Name/performance`.
- The % shown for an SE (Home; no longer at the top of their page) is retail GMV against today's target, not an average of the targets (user, 27 Dec 2026).
- Drawn by us, not confirmed: the Behind, Slightly behind and On pace groups still come from the average of the five targets (`progress` and `band` in `roster.json`): behind is under 40%, slightly behind 40% to 59% (at 16:00).
- The health score's 13 parts and their weights are right (user, 29 Dec 2026). The gauge is `.ds-gauge` in the design system (approved 27 Dec 2026).


## One target per SE (user, 29 Dec 2026)

An SE has one November target for each number, the same on My Team, Targets & incentives and the SE's own page. On the 24 Dec call the client described incentives as built on the SE's targets (1:20) and named only the daily incentive as a different, higher amount (1:21).

- The amounts come from `se-periods.json` (`m`, in thousands for money). `own` in `pages/Targets.html` and `incentives` in `pages/SE.html` read them. The cohort decides which goals count and sets the gate, not the money amounts.
- Retail so far on Targets & incentives is the shared figure too, and Partnr so far where Partnr is not the gate. New, unique and reactivated so far, and Partnr for Orange, are still that page's own made-up figures: with the shared ones almost no gate would be unlocked and almost no one paid for week 1.
- Still open: Orange's Partnr gate is ₹56 K for everyone, but each Orange SE has their own Partnr target on My Team. Choosing "Target: Partnr GMV" in the list shows the gate as their November target.
- The team's week and month are the SEs' own figures added up (user, 29 Dec 2026): ₹37.5 L of ₹1.50 Cr retail in November (it was ₹66.7 L of ₹1.86 Cr). `team_` in `pages/wf.js` adds them up for Home and Sales; the first drawing of Sales and the Orders figures in `gen.py`, and `MT` in `pages/Targets.html`, are typed in, so change them too. A month is 25 working days, 8 done.
- Changed to match on that day: Orders (2,388 this month, average ₹1,571), the products' sales, the chart by day (no Sundays), yesterday in Morning briefing (₹4.2 L), and the new customers target for a day (28, it was 17: 700 a month over 25 days).
- Team orders count every order; the SEs' own count only those of ₹1,500 or more. So 9,600 a month for the team and 6,000 added up over the SEs.
- Status on Sales and on Home's This month follows My Team's groups: under 70% of the pace needed is Behind, under 90% Slightly behind.
- Ask the client: does every SE have all five targets, or does it depend on their cohort? On the call: a Blue SE may have no Partnr target (0:35).

## Selected filters show as chips (user, 28 Dec 2026)

On every page, each option picked in a filter shows as its own chip on the line under the filters ("City: Delhi" with an ×), followed by a "Clear all" text button. The chips wrap. One line per set of filters: page filters under the page header, table filters under the table's heading. The line is hidden when nothing is picked. `picked()` in `pages/wf.js` does this for every filter by itself, so a new filter needs nothing extra. It is `.ds-picked` in the design system (approved 28 Dec 2026). The filter button only counts ("City: 2 selected"), because the chips already name the options. Whether a filter takes one option or several is decided case by case (user, 28 Dec 2026): don't change it on a page without asking.

## Card headers (user, 28 Dec 2026)

On every card: View all and See all sit at the top right as blue text buttons, level with the title: the large link, `.ds-link.ds-link--lg`, normal case at 14, not caps, with no number in it (user, 28 Dec 2026). Every large link ends with an arrow (user, 28 Dec 2026): right arrow (`ic("arrow")`) when it opens a side sheet, top right arrow (`ic("arrowup")`) when it goes to another page. Keep the words in a `<span>` so a script can change them without removing the arrow. A switch (segmented control) sits on its own line under the title, never at the right of it. Filters and search stay at the right. In `gen.py`, pass the switch to `card(..., sw=...)`. Switches in page headers, or beside a heading above a group of cards, stay at the right.

## Needs attention card (user, 29 Dec 2026)

Every red "needs you" section uses Home's card: white with the red stroke, a light red box with a red icon, "Needs attention" with the total in a red badge (hidden at zero), the old heading as the grey line, and outlined rows with no triangle. It is `.ds-attn` in the design system. On Sales (Orders), Offers, Visit & call results and a customer's page the badge counts the rows. `attn_head` in `gen.py` draws the header.

## Table footer (user, 29 Dec 2026)

Every table with pages has the same footer: Items per page at the left (10, 25 or 50; 5, 10 or 25 in the Activity log), "1 to 10 of 48" in the middle, the pages with chevron icon buttons at the right. `pager` in `pages/wf.js` (`WF.pager` on hand-built pages) draws it: use it for any new table. The footer hides only when the list has 10 or fewer, so the CM can always switch back.

## The page behind an overlay doesn't scroll (user, 29 Dec 2026)

On every page, while a pop-up or side sheet is open, only it scrolls; the page behind stays still and in place. `.ds-scrim` in the design system does this by itself, so a new overlay needs nothing extra. Tell developers, together with the other differences from the code.

## Every button works (user, 27 Dec 2026)

The user asked for every action in the wireframes to be clickable, following the live dashboard and staying inside the design system. Keep it that way: a new button or filter must do something before a page is shown.

- What the CM does (removed changes, approvals, marked done) stays while the browser tab is open. Undo and new tabs start fresh.
- Added for this, waiting for the user's review: Settings (3 tabs), My profile, any day in the calendar (`BeatCalAny.html#2026-11-13`).
- The Map view on Beat Plans, Live uses `.ds-map` from the design system (approved 27 Dec 2026).
- Left out: New campaign (offers are set by the pricing team) and the VP dashboard.

## Sales (user, 29 Dec 2026)

- **Sales, Products and Targets & incentives must not overlap.** Sales: how much was sold, who sold it, how, and are orders going through. Targets & incentives: all five targets, pace, what is still needed, payouts. Products: brands, categories, products, stock.
- The Sales tab's KPIs are about sales money only (user, 29 Dec 2026): Retail GMV and Partnr GMV with % of target, then SEs selling less and SEs selling less Partnr than last month. The last two sort the SE list by that drop. No dark store KPI: the CM cares about SEs, not dark stores (user, 29 Dec 2026). Orders is a KPI on the Orders tab only; orders and average order per SE are there too.
- Trend charts for Retail GMV and Partnr GMV (user, 29 Dec 2026): the last five months, or weeks, up to the same day, so a part month is never set against a full one. The line chart is `.wf-trend`; add it to the design system once the user approves it. Earlier months per SE are in `se-sales.json`, and the SE page uses the same ones.
- Tabs: Sales and Orders. No status, forecast or needed-per-day on Sales. The target shows only in grey beside Retail GMV and Partnr GMV.
- In Sales and Orders, a card's switch sits at the right end of the title line, not on its own line (user, 29 Dec 2026). On a phone it goes under the title. This is different from the general design-system rule; other modules keep theirs until the user says so.
- "Sales by SE" starts with the most money lost against last month, because an SE with a small month can have a big %. A dark store or city filters the page to it.
- Last month is compared on the same working days, up to the same time today (16:00). Last month per SE, and orders by source, are in `se-sales.json`; the SE page uses the same October figures.
- Orders leave out cancelled and returned ones (client, 23 Dec 2026). On Orders, cancelled (105) and returned (28) come on top, so All orders lists 2,521.
- Orders tab (user, 29 Dec 2026): "Orders by SE" opens on SE, then Dark store and City. All orders has a Flag column and filter: Many in 5 minutes, Problem open, Large cancelled, Repeat cancellation. They are the same orders as in Needs attention (`CASEO` in `gen.py`; the ids are worked out in `orders()` in `pages/wf.js`, so check the panels' order numbers when that changes). Every SE has the same orders and GMV there as on Sales.
- In "Sales by SE" the change sits under its GMV, not in its own column, and follows This week / This month (user, 29 Dec 2026). A GMV column sorts by biggest drop, then highest, then lowest; the subtitle says which. Then Customers who ordered and Products sold (how many different ones; client, 24 Dec 2026). Orders and Average order are only in "Orders by SE", so the two tables don't repeat each other (user, 29 Dec 2026). The switch keeps Dark store (user, 29 Dec 2026).
- "Visits and calls that led to an order" also has a bar for customers visited, and one for customers called, 3 or more times in the last 14 days without ordering. No "See customers" button (user, 29 Dec 2026).
- "Orders by SE" is full width: Orders, Average order, Visits that led to an order, Calls that led to an order, Cancelled, Returned (user, 29 Dec 2026). Calls per SE are `k` in `se-sales.json` and add up to the 2,031 on the card above. Red: visits under 20%, calls under 15%, cancelled over 6.5%.
- Sales row order (user, 29 Dec 2026): KPIs, then Sales by day beside GMV trend, then Sales by SE. Sales by source is removed, so "How orders were placed" stays on Orders. GMV trend is one card with a Retail / Partnr switch. Sales by day is Expected (light) and Achieved (dark), not last month; its axis is Mon to Sat for This week and dates ("2 Nov") for This month. Expected is the month's target over its 25 working days, the same day target as on Home.
- To do on Orders: replacements without Approve and Reject; SEs with many returns. "Why orders were cancelled" stays for now (user, 29 Dec 2026).

## Products (user, 29 Dec 2026)

- Categories and brands is one full-width card (user approved, 29 Dec 2026), built after the client's own tool, Category Brand Pulse: a Categories / Sub-categories / Brands switch, the biggest drops and gains in ₹ (up to 4 each, they open what they name), then every row with sales, share, customers, orders and SEs, and the change under each. No "Show all" button. A click goes category (also sets the page's Category filter) → sub-category → brand → All products.
- The four categories are the client's: Engine oil multibrand, Spares multibrand, Partnr engine oil, Partnr spares. Everything that isn't engine oil is in spares, including gear oil, grease, coolant and combos (our assumption for gear oil, grease and coolant; to confirm).
- A customer or order counts once in each row, so rows add up to more than the total. The sample only has customers per product, so the overlap and the SE counts are estimates; the totals match Home and Sales (761 customers and 2,388 orders this month). Don't copy the client's real figures into the sample.
- All products lists everything, 50 per page, with the standard table footer.
- Products card on Overview: Dropped first, then Selling most and Out of stock, 5 rows each. It sits above Categories and brands. View all opens All products with the same list chosen (the Show filter).
- Dropped is the client's ask from the 24 Dec call (1:10): products from last month's top 200 in the chosen places, down 5% or more, most money lost first, with their October rank. The sample has only 49 products, so all of them are in the top 200, and the rank uses 1 to 10 Oct because the sample has no full October.
- Out of stock is information only (client, 24 Dec 2026). "Sales lost since then" counts from the day the product ran out, against the same number of working days in 1 to 10 Oct, and doesn't change with the period switch. A dropped product that is out of stock says so with the same tag as in All products (user, 29 Dec 2026).
- What one SE sells belongs on SE detail. Products looks at many SEs together.
- Not drawn yet, proposed to the user: products that most SEs in a city sell and some don't. Known problem: sales by dark store here don't match the SEs' own figures (the team total does).

## Making a change

1. Edit `gen.py`, then run `python3 gen.py`. It writes `project/` and `prev/`.
2. If heights changed, run `bash shot.sh` (uses Chrome, makes temporary `u_*` folders), then `python3 gen.py` again.
3. Refresh `view/`: run `python3 refresh_view.py` (it only overwrites files, it deletes nothing).
4. Show the user.

## Other copies

- Online: https://claude.ai/artifact/9KHQoh5c4f3E4pNUjecffY. Update it only when the user asks.
- `~/Downloads/Partnr CM dashboard wireframes`: the newer version of the five screens in `pages/`, merged on 25 Dec 2026.
- `~/Downloads/Partnr CM dashboard wireframes 2`: an old copy, the same as `gen_v20.py`. Ignore it.

- GitHub: a snapshot is in the Partnr repo on `dashboard-new`, in `CM Dashboard Wireframes/` (`view/` at the top, sources in `_source/`). Update it when the user asks.

This git repo is local only. Don't add a remote or publish it without asking.
- My Team's columns (user, 29 Dec 2026): SE, the five targets, then Status, Needs attention and the buttons.
- Under any tabs, 24 before what follows, also inside a card or a side sheet, and also before a table (user, 29 Dec 2026).
- Attendance on the SE's page (user, 29 Dec 2026): one month at a time with arrows, August to November, as a calendar or a list; on a phone only the list. No line explaining a fair workday above it (user, 29 Dec 2026). Earlier months have no orders or sales by day. November's absent days in Payouts come from `WF.absent`, which reads the same attendance (user, 29 Dec 2026); don't type them in. October's absent days and reasons must equal Targets & incentives, Payouts, for every SE. Earlier leave comes from `OFF` and late check-ins from `past` in `pages/wf.js`.
- Needs attention, page (user, 29 Dec 2026): Call, WhatsApp and Nudge are three icons on every row. No "Done today" tab: an SE marked as done leaves the page, with Undo in the message and Put back on their case page.
- Filters, every page (user, 29 Dec 2026): more than three filters on a page, counting the header and its cards together, become one Filters button in the header with the two-column pop-up. `gather` in `pages/wf.js` does this by itself for filter buttons and for `.pg-sel` dropdowns. A dropdown on a page opens our own menu, never the computer's (`own`, same file).
- SE page, Needs attention (user, 29 Dec 2026): before Talk about, the same card as on Home (`caseCard` in `pages/wf.js`): name and dark store, every issue My Team shows as a tag, Call and Nudge, nudges sent, time left. View details is in the heading. What each issue means is in Talk about. No card when nothing is wrong, on leave, or once marked as done.
- Settled (user, 29 Dec 2026): the SE page's first tab stays "Activity". Call and Nudge in the Needs attention cards on Home and the SE page stay text buttons, without WhatsApp.
- SE page, top right (user, 29 Dec 2026): Call, WhatsApp, Attendance and Nudge are all icons.
- The search for SEs says only "Search SE" (user, 29 Dec 2026).
- Writing to someone is always a pop-up, never a side sheet (user, 29 Dec 2026): WhatsApp, nudges and notes on the SE's page, Customers, Targets & incentives and Offers use the same pop-ups as the rest (`WF.wa`, `WF.nudge`, `WF.popup`). On the SE's page the message starts with the topics ticked in Talk about. Side sheets stay for records: attendance, health score, a visit.
- SE detail, Talk about (user, 29 Dec 2026): tick rows on the left, Last spoke, Suggested actions and Add a note on the right, Nudge at the top right. Don't change this structure. The card is light blue so it stands out. The version with chips and a message beside them was turned down.
- SE detail, Performance (user, 29 Dec 2026): no targets. It starts with Health score and Target trend, then Beat plan effectiveness, then the rest. The beat plan is always visits and calls together. The section has the plan done by day, the products the app suggested (suggested, pitched, ordered) and where orders came from, on the plan or in the customer app. The daily % is the one in Attendance, the orders are the ones on Sales (`se-sales.json`), and the health score uses the same totals. The split by day and by product is made up.
- SE detail, Customers (user, 29 Dec 2026): Active, Inactive and No orders yet, then every customer of the SE in one list with search, a Filters pop-up, sort, and Call and WhatsApp on each row. No May stop ordering, Products to pitch, Customer offers or View all. Statuses, tiers, KYC and customer types use the sales app's words ("mechanic" becomes "customer"). The list comes from `pages/customers.js`, which the Customers page uses too: change customers there only.
- Nudges (user, 29 Dec 2026): topics and messages are set centrally. The CM picks one or more topics and sees the message, but can't write their own; there is no "Something else" (the client said on 24 Dec that CMs don't edit nudge messages). Topics are `ABOUT` in `pages/wf.js`; `nudge(names, { items: [[topic, message]] })` ticks them from the start. WhatsApp stays free text. The Expires options are ours; the client has to say which ones, or if one rule is enough.
- Nudges page (user, 29 Dec 2026): filters are City, Dark store and Sent by. No SEs filter and no Response filter. The column is After the nudge: visits and calls the SE app recorded later that day, worked out from `logs()`, never what the nudge caused. "No visit or call yet" is yellow after 60 minutes, as in Settings.
- Every SE's picture has a ring in their cohort colour, as on the current dashboard (user, 29 Dec 2026): `ring` in `pages/wf.js`, `se` in `gen.py`.
- A menu opened from a field is as wide as the field and stays on it when the window changes size (user, 29 Dec 2026).
- Customers (user, 30 Dec 2026): four cards above the list: Total, New, Reactivated and Unique customers, for this month. They are for the whole cluster; filters don't change them, and there is no period switch. New and Unique must equal Home's This month; the figures are typed in `Customers.html`. Search finds a name, owner, customer ID or SE. Tier is a column and a filter. Customers and SEs have photos (`WF.face`, files in `_source/people/`, copied to `ds/face-*.jpg`). A customer's page shows customer ID, shop type and city, and KYC as tags: verified with the date and documents, or what is missing. Ask the client which documents a KYC needs.
- Customers, list (user, 29 Dec 2026): no "Customers overdue for an order" card. Every filter is under the one Filters button and has a column in the table, in the same order (user, 30 Dec 2026), 10 in all: SE, Dark store, Status, Tier, Flags, Opportunity, Last order, Last visit, Category bought, Brand bought. The table was cluttered (user, 30 Dec 2026), so: brand sits under category in one column, a pending KYC is a flag, not a column or filter, the 90-day GMV is only on the customer's page, "Usually 3 days" shows only on an overdue order, and SE photos have no cohort ring here. No filter without a column, so Orders so far is gone; Average monthly GMV and Orders this month only sort. Orders this month sits right after Last order (user, 30 Dec 2026). A category or brand picked in the filter shows first in its cell. 24 between the columns (user, 30 Dec 2026); Customer and Contact stay in place while the rest scrolls. No Special offer and no Order frequency (user, 29 Dec 2026). Opportunity has the sales app's eight, one per customer: New customer, First order, Repeat purchase, Partnr switch, New product line, Reactivation, Service recovery, Transferred; same rule as Customer type on the SE's page. Flags has all the tags of the Flags column, Order overdue and KYC pending included. Category and Brand bought list every sub-category and brand on Products: `gen.py` fills `PROD` in `customers.js` from `RAW` in `Products.html`, so change them there. Column headings only sort. Our own calls, waiting for the user's review: the dark store sits under the SE's name, the SE column goes when one SE is picked, and Flags comes before the dates.
- Decisions also has the requests the SE app sends to the CM (user, 29 Dec 2026): second half leave (`half:`), can’t check in at a shop (`cant:`) and a missed selfie check (`check:`). Approved ones reach the Roster, Attendance and the beat plan. Can’t check in: only the ones where the app’s check of the photo or place failed come to the CM, so more SEs don’t mean more reviews (to confirm with the client). The SE app’s leave form offers full day, first half and second half only, so there is no weekly off request (user, 30 Dec 2026: removed from Decisions, not added to the app). The CM changes a day off in the Roster. What the SE app only tells the CM (short visit reason, off-plan reason, skipped task, unfinished work) is not a decision and stays out.
- Nudges page (user, 30 Dec 2026): "From your VP" is back, below the KPIs. The messages are only to read: no buttons, nothing opens. SEs can reply to the CM's own nudges only (`MINE_` in `pages/wf.js`): a Replies tab with call, message and nudge on each row, and a line in After the nudge.
- Bell (user, 30 Dec 2026; replaces what it lists in the 28 Dec note): only SEs' replies to the CM and messages from the VP (`NEWS`, `VPM`). No SEs without activity and no requests: Needs attention and Decisions have their own counts in the side menu. A row goes to Nudges.
- What the SE app tells the CM (user, 30 Dec 2026): why an SE went off plan is not shown. A task can't be skipped, and an SE can't check out with visits or calls unfinished, so there is nothing to show for either. A very short visit is raised only when it is frequent (3 or more by one SE); the reason the SE gave shows on the visit and in the SE's case.
- No “missed” visits or calls (user, 30 Dec 2026): an SE can’t skip a task or check out with work unfinished, so nothing moves to tomorrow. A visit whose time has passed today is “Overdue”; Evening review says “still open”. The SE app’s End your day lists what is left and has no reasons.
