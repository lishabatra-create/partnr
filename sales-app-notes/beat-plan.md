# Beat plan & Visits
Read `rules.md`, then this page. Layers: fix123–fix139 (yours: fix120, fix121, fix122).
**Owns:** Beat plan `#/beat`, check-in, briefs, visit `#/visit`, calls `#/calls/…`, follow-ups. Figma page Beat plan flow 389:2 (Beat plan parts are in 466:3172).
**Where in the code:** names ending in `121`; follow-up card `Fu121`; follow-up form `SE122Follow`, route `#/followup/new?m=<id>&k=visit|call`, used by the whole app; garage photos `Photo22`; no-summary line `SE121NoSum`; report sent `LocSent121`.
**Decided:** calls never locked. After a call the SE fills in nothing. Wrong location reported: that visit stops, the plan goes to the next visit or call. Rating is required. 5 short-visit reasons, no "Other".

## To do
1. **No check-in on a leave day** (designer, 20 Dec, from the Home chat). On approved full-day leave, weekly off, or first half leave before 1:30 pm, `#/beat` still shows a working "Check in" that opens the visit with the day not started (reachable from the "Today's plan is ready" notification). The SE must not be able to check in. Suggested, designer to confirm the look: keep the plan visible, remove "Check in", show the Leave status card (Figma 386:87, `LeaveCard180`) on top. The leave state comes from `window.SE180.kind(state)`: `on-leave`, `week-off`, `fh-am`. Leave only applied for (`leave-wait`) does not block. Test with the demo states "On leave", "Weekly off", "First half leave · morning".

The earlier 20 Dec list is done (global layer fix82).
Week strip: the blue day with the pin is only today; any other picked day is light blue with its own mark.
fix122 (20 Dec): visit and call cards, tier medal on the 48 photo, Can’t check in and Report wrong location (same centred header), Location report sent, pitch card, all from the updated Figma.
