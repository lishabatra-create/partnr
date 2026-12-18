# Part 5: Earnings, Targets, Profile (Leave, Requests, Help)

Read `README.md` first. App layer ids: **fix180–fix199**. Existing layer in this area: fix79. Notes: `build-notes/fix79-report.md`.

## Owns
- App: Earnings / Targets (`#/targets`, `#/performance`): earnings hero, weekly schemes, extra schemes, payouts, milestones, queries, incentives earned, target tiles, sales charts; Profile (`#/profile`): profile card, attendance, details, permissions, Requests (Leave, Location reports, returns, complaints), Help and support contacts, sign out; Leave (apply, edit/cancel, rejected, Profile → Leave screen) and the leave card on Home.
- Figma: **Earnings 277:2**, **Targets 314:2**, **Profile 2:2**, **Leave 386:2**.

## Figma components
- Earnings: Earnings hero 277:7, Scheme card 277:110, Earnings summary card 277:115, Weekly payout row 277:170, Query card 277:206, Next milestone card 277:211.
- Targets: Incentives earned card 314:39, Day summary 314:44, Progress row 314:109, Target tile 314:188, Sales chart card 314:193, Sales share card 314:321.
- Profile: Details row 2:76, Info box 2:80, Profile card 3:6, Attendance tile 3:23, Request card 3:155, Product row 3:161, Help contact row 3:179, Return card 189:74, Permission row 281:32, Permissions list 281:37, Complaint card 281:148, New complaint pop-up 281:153, Complaints bottom bar 281:192.
- Leave: Leave status card 386:87, Apply for leave pop-up 386:204, Date cell 387:96, Select a date pop-up 387:101, Leave rejected note 387:215. The Leave page copy is the source of truth for leave text.

## Built on 18 Dec (client list)
- Leave: Figma copy used; Edit / Cancel until 8:50 am; leave for today only until 8:50 am ("Leave for today can only be applied until 8:50 am."). Leave-today demo clock 8:20.
- Profile → Requests: new "Leave" screen (apply, upcoming, past incl. rejected with CM note) and "Location reports" (Sent to your CM / Location fixed / Not changed).
- Earnings: "Weekly schemes" plus a separate "Extra schemes" section (daily bonuses on top of regular weekly pay; demo: First order bonus, Engine oil day).
- Help and support: only CM (Amit Joshi), National Head (Vikram Sethi), HR (Neha Kapoor), all demo numbers.
- Demo states: "Leave applied for today", "Apply for leave after 8:50 am: today is locked", "Profile: Leave screen", "Location reports in Profile"; `#/targets`; `#/profile` → Help and support.

## Open
- Designer decisions pending: future-leave cut-off (built: 8:50 am the day before; or on the day?). Should the extra ₹50 count in the Today total?
- Figma: Profile has no Leave screen / Location reports components yet; Earnings has no "Extra schemes" section: add them (as variants of Request card / Scheme card where possible).
- Coordinate with Part 4 on the duplicate "Incentives earned card".
