# Beat plan & Visits
Read `rules.md`, then this page. Layers: fix122–fix139 (yours: fix120, fix121).
**Owns:** Beat plan `#/beat`, check-in, briefs, visit `#/visit`, calls `#/calls/…`, follow-ups. Figma page Beat plan flow 389:2 (Beat plan parts are in 466:3172).
**Where in the code:** names ending in `121`; follow-up card `Fu121`; follow-up form `SE122Follow`, route `#/followup/new?m=<id>&k=visit|call`, used by the whole app; garage photos `Photo22`; no-summary line `SE121NoSum`; report sent `LocSent121`.
**Decided:** calls never locked. After a call the SE fills in nothing. Wrong location reported: that visit stops, the plan goes to the next visit or call. Rating is required. 5 short-visit reasons, no "Other".

## To do (designer, 20 Dec)
1. Week strip: the fade on the left and right edges is missing. A selected day at the edge must be fully visible, not cut or faded.
2. Past months must not show a "current day" (blue with the pin). That marker is only for today.
3. Summary card 399:75 centred in both states: label 12, number 16, gap 4, dividers 1×40 #E9ECF1, corner 8, padding 16.
