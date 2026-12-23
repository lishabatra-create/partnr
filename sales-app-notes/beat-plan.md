# Beat plan & Visits
Read `rules.md`, then this page. Layers: fix126–fix139 (yours: fix120, fix121, fix122, fix123, fix124, fix125js).
**Owns:** Beat plan `#/beat`, check-in, briefs, visit `#/visit`, calls `#/calls/…`, follow-ups. Figma page Beat plan flow 389:2 (Beat plan parts are in 466:3172).
**Where in the code:** names ending in `121`; follow-up card `Fu121`; follow-up form `SE122Follow`, route `#/followup/new?m=<id>&k=visit|call`, used by the whole app; garage photos `Photo22`; no-summary line `SE121NoSum`; report sent `LocSent121`.
**Decided:** calls never locked. After a call the SE fills in nothing. Wrong location reported: that visit stops, the plan goes to the next visit or call. Rating is required. 5 short-visit reasons, no "Other".

## To do
Nothing open.

The earlier 20 Dec list is done (global layer fix82).
Week strip: the blue day with the pin is only today; any other picked day is light blue with its own mark.
fix122 (20 Dec): visit and call cards, tier medal on the 48 photo, Can’t check in and Report wrong location (same centred header), Location report sent, pitch card, all from the updated Figma.
fix123 (20 Dec, second designer round). Decided: selfie rejected shows the plan blurred and not tappable (changed later on 20 Dec, fix87); always "CM", never a name, except Profile "Reporting to"; second half leave after 1:30 pm has no Check out and keeps the remaining plan; "Mechanic not at the workshop" needs a workshop photo, only "Can't reach the workshop" asks what happened; garage details and visit photos are part of the one Finish visit screen (`SE121FinPhotos`), empty on the first visit, filled in after that, no separate garage screen; "What you can earn" sits right above Talk about; "Resume order" has no number; pre-call brief follows the pre-visit brief; "Call not picked up".
Figma components made 20 Dec: More opportunities to earn 554:1265 and Opportunity card 554:1234 (in 466:3172); global Screen header 553:388 (globals 382:9520).
Designer edited these in Figma the same day, app matches: opportunities pop-up (title 16/20, scheme card without its name, tag-only reason box, Visit without icon) and day cards 270:669 (icon box 36, icon 18).
Leave day (designer, 20 Dec): no Check in on full-day leave, weekly off, first half leave before 1:30 pm, or while today's leave waits for approval; check-in comes back only when the leave is rejected. `#/beat` opens only when Home shows the plan (day started, not on leave, selfie not rejected); any other way in goes to Home (`shut123` in `BeatPage`). `SE180.block(state)` stops check-in from the mechanic profile and the brief with a short message. Moved card: no icon (app and Figma). Check-in successful: no close button (app and Figma). No three-dot menu on visit, call and follow-up cards (app and Figma). Leave waiting for approval: Home has no "Start my day" either, only the leave card with Edit and Cancel leave.
Screen header = Figma 553:388 as edited by the designer (20 Dec): `.topbar` rule in fix123, applies to every inner screen: title 14/16 Medium, subtitle 12/16 Regular, back button 32, side padding 12, height 50 or 54. Visit in progress shows the mechanic's name.

Main tabs without a back arrow (Mechanics, Order history, Your earnings, manager SEs and Visits) use the same Screen header type, in fix123: 54 high, title 14/16 Medium, lined up with the cards at 16.

Demo menu, modules 5 to 7 (20 Dec): regrouped in the order an SE works by `set1(m, [[group, [[old step, name]]]])` in the last fix123 demo block. Beat plan: Today's plan, Past and coming days, Can't do a visit, Platinum mechanic missed an order, Beat plan done. Visits: brief, Check in, During, Finish, Photo not accepted, After. Calls: Make a call, After the call. One state sits in one place; step ids are made from the position. `show` scrolls Finish visit states to the part they name. Add a new state there.

Designer rule (20 Dec): re-organise demo states, do not remove them. Put back: Report wrong location form, Beat plan after the report, No products to recommend. "Today's plan is ready" notification is hidden whenever `SE180.block` is set (leave, weekly off). Call and navigate from a mechanic profile stay allowed on leave (designer's decision).
fix87 (designer, 20 Dec): Visit saved and Location report sent: Go to next visit full width, then Navigate and Back to beat plan half each; Figma 496:842 updated. Plan changed rows Body S strong, Figma 400:143 updated. Follow-up cards follow Figma 472:472 and 472:538. Opportunities map is 280 high.

fix124 (designer, 23 Dec): Report wrong location form (`vp`) brings back the location check from story SE-13: 'Checking your location…' for about a second, then 'You are N m from the saved location', 'Checked at <time>. This is sent with your report.' and the saved address. Send report waits for the check. Raw coordinates stay hidden (global GPS text rule).

- 23 Dec (SE-100 demo data): plan types now match order history. Visit m12 Khodiyar first_order → reactivation (last order 69d); calls m16 Vishwakarma and m39 Guru Kripa first_order → repeat (4d / 40d). Stops "FIRST ORDER" + Gold on mechanics who already order.
- 23 Dec (fix125js, BAD76.reused, SE-19): AI reused-photo check on Finish visit: "Photo used before. AI found this photo in an earlier visit. Take a new one now." Demo: flow 6E "Garage: reused photo" (Finish visit › Photo not accepted: reused photo).
