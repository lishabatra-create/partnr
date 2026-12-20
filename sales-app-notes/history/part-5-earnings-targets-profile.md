# Part 5: Earnings, Targets, Profile (Leave, Requests, Help)

Read `README.md` first. App layer ids: **fix180–fix199**. Existing layer in this area: fix79. Notes: `build-notes/fix79-report.md`.

## Owns
- App: Earnings / Targets (`#/targets`, `#/performance`): earnings hero, weekly schemes, extra schemes, payouts, milestones, queries, incentives earned, target tiles, sales charts; Profile (`#/profile`): profile card, attendance, details, permissions, Requests (Leave, Location reports, returns, complaints), Help and support contacts, sign out; Leave (apply, edit/cancel, rejected, Profile → Leave screen) and the leave card on Home.
- Figma: **Earnings 277:2**, **Targets 314:2**, **Profile 2:2**, **Leave 386:2**.

## Figma components
- Earnings: Earnings hero 277:7, Scheme card 277:110, Earnings summary card 277:115, Weekly payout row 277:170, Query card 277:206, Next milestone card 277:211.
- Targets: Incentives earned card 314:39, Day summary 314:44, Progress row 314:109, Target tile 314:188, Sales chart card 314:193, Sales share card 314:321.
- Profile: (Details row is now the global 449:254; old 2:76 archived), Info box 2:80, Profile card 3:6, Attendance tile 3:23, Request card 3:155, Product row 3:161, Help contact row 3:179, Return card 189:74, Permission row 281:32, Permissions list 281:37, Complaint card 281:148, New complaint pop-up 281:153, Complaints bottom bar 281:192.
- Leave: Leave status card 386:87, Apply for leave pop-up 386:204, Date cell 387:96, Select a date pop-up 387:101, Leave rejected note 387:215. The Leave page copy is the source of truth for leave text.

## Built on 18 Dec (client list)
- Leave: Figma copy used; Edit / Cancel until 8:50 am; leave for today only until 8:50 am ("Leave for today can only be applied until 8:50 am."). Leave-today demo clock 8:20.
- Profile → Requests: new "Leave" screen (apply, upcoming, past incl. rejected with CM note) and "Location reports" (Sent to your CM / Location fixed / Not changed).
- Earnings: "Weekly schemes" plus a separate "Extra schemes" section (daily bonuses on top of regular weekly pay; demo: First order bonus, Engine oil day).
- Help and support: only CM (Amit Joshi), National Head (Vikram Sethi), HR (Neha Kapoor), all demo numbers.
- Demo states: "Leave applied for today", "Apply for leave after 8:50 am: today is locked", "Profile: Leave screen", "Location reports in Profile"; `#/targets`; `#/profile` → Help and support.

## Figma clean-up 18 Dec (rules 1–7)
- Corners 16 → 12: Milestones strip, Scheme card, Query card, Next milestone card, Incentives earned card, Sales share card, Permission row/list, Complaint card.
- Incentives earned card: lock medallion is now an 8px-corner tile; Gate open/locked use the global Unique tag.
- Help contact row: copy is the global Icon button (plain, no grey background).
- Text styles: Earnings hero (₹ Display S, amount uses new Display XL 52/56, kicker/days Body S strong, strip Body M), Scheme card amounts Body S strong (were Inter).
- Spacing snapped to 4/8 scale (10/11→12, 14/15/18→16, 3→4).
- Kept on purpose: coins and progress-track knobs/rings/dots (pictures and charts, not icon holders); brand logo badges in Sales share card (brand logos, not chips); round 52 close under pop-ups (agreed exception); Earnings hero top padding 56 (status bar).

## Improvement round 20 Dec (fix180, fix180js + bundle swaps)
- **One leave card** (Figma 386:87) for every route: `LeaveCard180` in the bundle; `window.SE180.kind(state)` picks the state from the leave itself, else from the demo day; `SE180.only(state)` = Home shows only the card. Start your day opens from the card (`se180-start` event).
- Half days: first half shows no selfie block before 1:30 pm; second half after 1:30 pm shows the card only, with Check out on it (no reasons asked).
- Select a date is its own pop-up (`.se180-date`). Edit can change the type or move today's leave to a later date.
- Profile → Leave and Location reports use the Request card (Type=Leave / Leave rejected / Location report).
- Earnings: "Your cohort" card, "Not final yet" / "Final amount" line, next milestone shows the following goal, history scrolls, Raise a query opens over the page and lands on Your queries; new row "Your queries" under More about earnings.
- Your targets and the targets sheet: tags Done / On track / Behind (yellow, anything under pace) / Missed (red, closed week only). No "At risk" (designer, 20 Dec, round 2).
- Any leave can be changed or cancelled until 8:50 am on the day of the leave, also one for a later date (designer, round 2). `SE79.deadline`; `SE79.today` finds a leave applied earlier when its day comes.
- Demo list: repeats removed (milestone cards, Settings, See it on Profile, half-day leave under selfie).

## Open
- Blue and Green cohort rules are placeholders until the client confirms. Should the extra ₹50 count in the Today total?
- Coordinate with Part 4 on the duplicate "Incentives earned card".
