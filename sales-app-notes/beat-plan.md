# Beat plan & Visits
Read `rules.md`, then this page. Layers: fix124–fix139 (yours: fix120, fix121, fix122, fix123).
**Owns:** Beat plan `#/beat`, check-in, briefs, visit `#/visit`, calls `#/calls/…`, follow-ups. Figma page Beat plan flow 389:2 (Beat plan parts are in 466:3172).
**Where in the code:** names ending in `121`; follow-up card `Fu121`; follow-up form `SE122Follow`, route `#/followup/new?m=<id>&k=visit|call`, used by the whole app; garage photos `Photo22`; no-summary line `SE121NoSum`; report sent `LocSent121`.
**Decided:** calls never locked. After a call the SE fills in nothing. Wrong location reported: that visit stops, the plan goes to the next visit or call. Rating is required. 5 short-visit reasons, no "Other".

## To do
1. **No check-in on a leave day** (designer, 20 Dec, from the Home chat). On approved full-day leave, weekly off, or first half leave before 1:30 pm, `#/beat` still shows a working "Check in" that opens the visit with the day not started (reachable from the "Today's plan is ready" notification). The SE must not be able to check in. Suggested, designer to confirm the look: keep the plan visible, remove "Check in", show the Leave status card (Figma 386:87, `LeaveCard180`) on top. The leave state comes from `window.SE180.kind(state)`: `on-leave`, `week-off`, `fh-am`. Leave only applied for (`leave-wait`) does not block. Test with the demo states "On leave", "Weekly off", "First half leave · morning".

The earlier 20 Dec list is done (global layer fix82).
Week strip: the blue day with the pin is only today; any other picked day is light blue with its own mark.
fix122 (20 Dec): visit and call cards, tier medal on the 48 photo, Can’t check in and Report wrong location (same centred header), Location report sent, pitch card, all from the updated Figma.
fix123 (20 Dec, second designer round). Decided: selfie rejected hides the plan; always "CM", never a name, except Profile "Reporting to"; second half leave after 1:30 pm has no Check out and keeps the remaining plan; "Mechanic not at the workshop" needs a workshop photo, only "Can't reach the workshop" asks what happened; garage details are always step 1 of Finish visit, filled in on repeat visits; "What you can earn" sits right above Talk about; "Resume order" has no number; pre-call brief follows the pre-visit brief; "Call not picked up". Check-in successful has no close button in the app (Figma still has one, designer to confirm).
Figma components made 20 Dec: More opportunities to earn 554:1265 and Opportunity card 554:1234 (in 466:3172); global Screen header 553:388 (globals 382:9520).
Designer edited these in Figma the same day, app matches: opportunities pop-up (title 16/20, scheme card without its name, tag-only reason box, Visit without icon) and day cards 270:669 (icon box 36, icon 18).
