# Partnr CM dashboard wireframes

Grayscale-style wireframes for the Cluster Manager dashboard. The user is a **designer, not a developer**: use plain words, run everything yourself, and show changes rather than describing them.

Product facts, personas and rules for talking to designers are in `/Users/user/.t3/projects/partnr/AGENTS.md` (the main Partnr project). Read it first. This folder is separate from that project and from the live sites.

## What's here

- `view/`: the wireframes to open and click through. Start at `view/index.html` (a copy of `Main.html`).
- `gen.py`: the current source. All screens are generated from it; edit this, not the generated pages.
- `roster.json`: the 48 SEs with store, cohort, targets and today's figures. Every screen uses it; `gen.py` stops if a name or store isn't on it. The same figures are worked out again inside `pages/Targets.html`, so change both.
- `pages/`: My Team (added 25 Dec 2026), Customers, Offers, Products, Targets & incentives and SE detail. These are hand-built interactive pages (with scripts), merged on 25 Dec 2026 from `~/Downloads/Partnr CM dashboard wireframes`. Edit their content here; `gen.py` adds the shared nav and top bar. Incentives is a tab inside Targets & incentives, and there is no separate Incentives page.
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
- Before calling any screen done, run it against `CHECKLIST.md` and report the result, including every failure.
- Converted on 25 Dec 2026: all screens use the system. The hand-built pages use `pages/pages.css` (tokens only). Extensions approved that day (option cards, calendar day cells, notes) are in `design-system/components/extensions.html`. Layout helpers are in `ds/wf.css`.

## Component guide (preferred, 25 Dec 2026)

`component-guide.md` lists the parts and blocks that exist in the built dashboard code (snapshot of branch `release-0.0.1`). The user prefers reusing its parts (section 4) wherever possible and keeping the design system within them. It's a preference, not a hard rule. The design system still sets the look (Poppins and tokens, not the guide's Inter and hex values). When a screen needs a part the design system lacks but the guide has, propose adding it to the design system first.

Where the code and the design system disagree, the design system wins (user, 25 Dec 2026): toasts sit bottom right (code: bottom centre), tables have no Export button (code has one), and filters read "Status: All" (code: "Status **All**"). Developers need to be told about these three; include them in any change list or handoff.

Block labels (`data-block` IDs) and `WIREFRAME-CHANGES.md`, from section 2 of the guide: don't label everything at once (user, 25 Dec 2026). Settle the pages first. Label a page and write its change-list lines only once the user says its layout is final.

## Check the old prototype first

When the user says "previous designs", they mean the live dashboard, https://partnr-dashboard.vercel.app/ (user, 27 Dec 2026). On that day it ran the same code as `manager-dashboard/`. Check it there, not in `component-guide.md`, which is older: for example, the live SE page has three tabs (Overview, Activity, Customer book), not four.

The wireframe decisions of 24 and 25 Dec 2026 are newer than the old prototype's and win over them. Many were made in an earlier chat, so check there too (`~/.claude/projects/-Users-user--t3-projects-partnr/6ea4eb5d-84eb-4ce8-9bb4-9925eca5f64e.jsonl`).

Before drawing or changing a page, open the matching module in `/Users/user/.t3/projects/partnr/Partnr Management Dashboard/manager-dashboard/` and read the dated user decisions in its code comments. On 25 Dec 2026 the first Orders tab went against several of them. From Orders & Service (approved for Sales, Orders on 25 Dec 2026):

- Return approvals are automatic. They never come to the CM.
- Many orders in a few minutes is about the SE: one order may be split to earn incentives.
- Show one row per kind of problem, not one per case. Problems go up with Escalate to VP.
- The CM approves or rejects warranty claims (still to confirm with the client).
- Left out on purpose: order trend, orders by value, ordering customers, outcomes per day, AI insights.

## Page status

- Sales, Orders: drafted, **not final** (user, 25 Dec 2026). Moved on to other screens; come back to it. Don't label it.
- My Team: the 25 Dec redraw was rejected; the earlier design is back (user, 27 Dec 2026). The user wanted only the SE detail page changed. Don't redesign My Team unless asked.
- SE detail: redrawn on 25 Dec 2026, **not final**. Skipped for now (user, 27 Dec 2026); come back to it.
- Beat Plans, Visit & call results: finished drawing on 27 Dec 2026, **not reviewed yet**.
- Offers: additions drawn and reviewed on 28 Dec 2026, no changes asked for. Not labelled yet: ask whether the layout is final first.
- Reports: left out, no page (user, 28 Dec 2026). The user also hid it on the live dashboard on 21 Dec 2026. To ask the client: do CMs send anyone a weekly or monthly report, or look back at older weeks?
- No page is final yet.

## Finalizing each module (user, 28 Dec 2026)

The user finalizes each module in its own thread. All threads share this one folder, so:

- Change only your module's page. `gen.py`, `pages/wf.js`, `pages/pages.css`, `roster.json` and `se-periods.json` feed every page: keep edits there small, and re-read the file just before editing in case another thread changed it.
- Run `git status` before you start and before you save. Save only the files your change touched (`git add <files>`, never `git add -A`). If a rebuild also changes pages from another thread's unsaved work, leave those for that thread.
- Propose changes in a short table first (what each piece is for, was it on the live dashboard, keep or leave out). Draw after the user agrees. The user often removes things added without asking.
- When the user says a layout is final, update Page status here, label the page and write its lines in `WIREFRAME-CHANGES.md`.
- Known failure on every page: at 820 wide and below the side menu doesn't slide away. The fix is shared, so do it once, in one thread, after the user agrees.

Questions for the client, still open:

1. Does the CM decide warranty claims?
2. Can a CM request an offer, or does only the pricing team create them?
3. Do customer campaigns ever run without an offer?
4. Do CMs send weekly or monthly reports, or look back at older weeks?
5. Is a customer inactive after 30 or 60 days without an order? The Welcome back offer uses 30; the client said 60.
6. What counts towards the health score, and what are its cut-offs?
7. Is the SE roster weekly or daily?
8. Is an SE flagged after 2 or 4 hours of no activity?
9. How does the product record "Opened the customer app" and "Pitched a product"?

## Visit & call results (user approved the plan, 27 Dec 2026)

- The live Visits & Calls page is merged into this tab; there is no separate menu item. Order: number cards, visits and calls that need you, Who to coach, all visits and calls, past plan changes.
- Problems are one row per kind: orders likely missed, complaints not logged, promises missed, suspicious visits. Rules from the live page: usual order of ₹3,600 or more; check-in over 100 m away; 3 or more visits under 5 minutes by one SE.
- Left out: orders by SE, products pitched, AI note.
- Every figure is counted from `se-periods.json`. Monday's visits and calls are made up in `pages/wf.js` (`logs`) so they add up to the week on each SE's page.
- The visit checklist has 7 steps (the live 6 plus "Opened the customer app"), the call checklist 6 (the live 5 plus "Pitched a product"). Kept by the user, 27 Dec 2026, because the cards count them. To check with the client: how the product records these two steps.
- The photo (`.ds-photo`) and the recording player (`.ds-player`) are in the design system (approved 27 Dec 2026). The photo stays a placeholder: the live site's `workshop-1.jpg` shows real people and number plates, so don't use it here.

## Offers (user approved the plan, 28 Dec 2026)

- Offers is the live Campaigns page renamed (24 Dec 2026). SE drives are in Incentives.
- Added: "Offers that need you" (one row per kind: ends within 7 days with under half told, most SEs under 25% told, starts within 7 days; when one is handled the next takes its place), and in an opened offer "Is it working?" and the products it covers.
- "Is it working?" compares customers a day during the offer with the 2 weeks before; up 5% or more is Working (the live page's rule). Under 3 days: too early to tell. Under 10 uses: too few orders to tell. The daily figures are made up in `pages/Offers.html` (`ba`).
- Left out: by-status bar, dark stores behind, number cards, result against target, suggested campaigns, Request a campaign.
- To confirm with the client: can a CM request an offer, or does only the pricing team create them? If yes, add "Request an offer" and a way to follow it.

## My Team and SE detail (user decisions, 25 Dec 2026)

- SE detail has tabs: Today, Performance, Customers. The old prototype's health score is back.
- Not on SE detail (user, 27 Dec 2026): Attendance, Training, Orders, Past visits and calls. Attendance opens from the calendar button at the top, orders are in Sales, daily visits and calls are in Beat Plans, Calendar. Training stays as just the count of modules passed, in the health score (user, 27 Dec 2026). Single visits and calls open from Beat Plans, Visit & call results.
- Keep all six targets: retail GMV, Partnr GMV, orders, new, unique, reactivated. Orders count only those of ₹1,500 or more.
- No cohort numbers on My Team. Its Cohort filter only narrows the list.
- My Team has no number cards, no "Problems to act on now" list, no By place tab, no progress column and no Nudge button (user, 27 Dec 2026).
- Left out: leaderboard, SEs on pace over time, what the numbers say, team attendance calendar, where the day went, organic customers.
- Every SE opens their own page: `SE.html#Name`, or `SE.html#Name/performance`.
- The % shown for an SE (top of their page, Home) is retail GMV against today's target, not an average of the six (user, 27 Dec 2026).
- Drawn by us, not confirmed: the Behind, Slightly behind and On pace groups still come from the average of the six targets (`progress` and `band` in `roster.json`): behind is under 40%, slightly behind 40% to 59% (at 16:00).
- The health score weights are a proposal. The gauge is `.ds-gauge` in the design system (approved 27 Dec 2026).

To confirm with the client: does the CM decide warranty claims? (user, 25 Dec 2026: needs confirming. Drawn as yes, from the old module.)

## Every button works (user, 27 Dec 2026)

The user asked for every action in the wireframes to be clickable, following the live dashboard and staying inside the design system. Keep it that way: a new button or filter must do something before a page is shown.

- What the CM does (removed changes, approvals, marked done) stays while the browser tab is open. Undo and new tabs start fresh.
- Added for this, waiting for the user's review: Settings (3 tabs), My profile, any day in the calendar (`BeatCalAny.html#2026-11-13`).
- The Map view on Beat Plans, Live uses `.ds-map` from the design system (approved 27 Dec 2026).
- Left out: New campaign (offers are set by the pricing team) and the VP dashboard.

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
