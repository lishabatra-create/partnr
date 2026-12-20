# Part 2: Beat plan & the visit flow

Read `README.md` first. App layer ids: **fix120–fix139**. Existing layers in this area: fix76 (visit flow), part of fix77 (calls unlocked). Notes: `build-notes/fix76-report.md`, `build-notes/fix77-report.md`.

## Owns
- App: Beat plan page (`#/beat`: week strip, day summary, Visits / Calls tabs, past and future days, moved from yesterday, follow-ups, plan changed pop-up); the visit (`#/visit`): navigate, GPS / check-in states, can't check in, pre-visit brief, visit running and tools, order from a visit, garage details + visit photos (AI rejection states), short visit reasons, finish visit, visit saved, next visit.
- Figma: **Beat plan 399:2**, **Beat plan flow 389:2**. Uses Home's Visit card / Call card and Mechanics' Mechanic card (variants, owned by Parts 1 and 3: add variants, log in `globals-log.md`).

## Figma components
- Beat plan: Week day cell 399:26, Month switcher 399:31, Plan summary card 399:75, Plan divider 399:103, More on plan 399:123, Plan empty state 400:117, Follow-ups use Home Visit card State=Follow-up 472:472 / late 472:538, Plan changed pop-up 400:143. Globals instead of locals: Segmented control (Visits/Calls), Status tag (Done/Moved), Visit card State Done/Moved, Home Call card.
- Beat plan flow: GPS check pop-up 389:145, Can't check in sheet 389:150, Location fix chip 389:207, Earn card 392:142, Talk about card 392:177, Open complaint card 392:182, Pitch product card 392:201, Past orders note 392:226, Visit tool 392:234, Visit order card 395:193, PO summary 395:103, Visit action bar 395:244, Buying fact tile 395:257, Buying pattern card 395:262, Past order row 395:280, Finish facts card 396:188, Visit in short card 396:193, Visit photo card 396:246 (was Workshop photo card), Rate visit card 396:277, Visit note card 396:282, Finish visit footer 396:313, Short visit pop-up 397:239, Visit saved sheet 397:358, Brief footer 496:841, No AI summary note 496:923. Mechanic at the top of a visit = Mechanic card Band Visit goal / Reactivation goal; visit type = Unique tag "Visit goal".

## Built on 18 Dec (client list)
- Visit photos: 3 slots: Selfie (required), Shop board, Around the garage; camera only; quality check kept; 6 AI rejection demo states ("Photo not accepted: …") with Retake, Save blocked until fixed.
- Questions on first visit only: number of mechanics, bikes serviced per week, top 3 bike models (placeholder list of 12). Mechanic-app question removed.
- Short visit: exactly 5 reasons, no "Other": Shop was closed / Owner or decision-maker not there / Mechanic busy, asked me to come later / Quick order, nothing else needed / Only dropped off or collected something. Finish disabled until picked.
- Navigate next to "Go to next visit". Calls on the Beat plan Calls tab are no longer locked.
- Demo states: "Garage details and 3 photos", "Repeat visit: photos only", "Photo not accepted: …" (6), "Short visit warning", "Next visit unlocks", "Home with visits done" → Beat plan → Calls.

## Done 18 Dec (consistency pass)
- Figma: Short visit pop-up now 5 reasons, centred, primary "Finish visit" (off until picked). Can't check in: "Other reason" removed. Visit photo card: Title / Hint / Required / Optional properties, states Empty / Added / Not accepted ("Retake photo"), plus a 3-photo example. Rate stars are global Icon buttons (Small, Muted); Visit note text area is the global Input field (Description). GPS link buttons back on their Button text style; distance lines and Location fix chip use Body M / Body M strong. Icon tiles: all swapped to the global Icon tile 450:1841, Large 56 for pop-up / sheet / empty-state icons, X-Small 28 for small icons inside cards and rows; colours Blue/Green/Yellow/Red/Grey by meaning. Plan changed copy: "Your plan was updated at 9:50 am."
- App (string replacements, no new layer): plan changed sub in fix75 -> "Your plan was updated at 9:50 am."; bundle check-in reasons list `yp` lost "Other reason"; finish hint -> "Take your selfie to finish".
- Designer asked: Home Visit card "Reason band" padding 10 -> 8 (logged in globals-log).
- Designer asked: "Moved from yesterday" removed everywhere. Figma: Moved from yesterday card 400:78 and Moved task row 400:71 deleted. App: fix75 `SE23Roll` now returns null, demo state "Tasks moved from yesterday" removed.
- Follow-ups: local Follow-up row 400:122 deleted. Figma now uses Plan divider + Mechanic card **Band=Follow-up** 450:1846 (new variant, Today/Late Unique tag) + Special button Add follow-up. App button label "Schedule a follow-up" -> "Add follow-up" (fix75). App: follow-up rows in fix75 `SE23BeatFU` now render the Mechanic card markup (mc3 classes) + a Follow-up band with a Today/Late tag; "Add follow-up" is the light-blue special style. Styles in layer **fix120** (next free: fix121). fix120 also makes the "Plan not made yet" icon a square 56 tile.

## Built 20 Dec (improvement round)
- Layer **fix121** (styles only, next free: fix122). Markup is changed by string swaps in the bundle, marked `fix121` or with class names ending in `121`.
- Beat plan: square week markers, labels above numbers, light "more visits" block, calls never locked. Follow-up card `Fu121` (Home Visit card State=Follow-up / late) with Reschedule (bottom sheet) and Navigate or Call. Replaces the fix120 Mechanic-card version.
- Check-in pop-ups: one failed design (Get directions / Try again / Report wrong location). Brief: `SE121Tags` shows Active / Lapsing / Churned / Dormant or No orders yet, plus KYC. Navigate shows next to Check in when the mechanic is more than 300 m away.
- Garage details and photos: `Photo22` is the Upload field, `Pick121` the pick-up-to-3 sheet. New rejection "floor or wall". Finish visit shows the photos taken (`SE121FinPhotos`, each with Retake); a rating is now needed to finish.
- Short visit pop-up: must be answered, no "Back to visit". Demo time 3 min.
- Calls: incoming, missed and call back removed. After a call the SE never fills anything in (round 2): AI summary when recorded, otherwise `SE121NoSum` says in one line why there is no summary; Continue opens Call saved with the next call. The outcome sheet and "Edit outcome" are gone.
- Report wrong location (round 2): the visit does not go ahead. `LocSent121` confirms it and leads to the next visit, or the next call if no visits are left. The reported visit shows under Completed today as Not done, "Wrong location reported", and its brief has no Check in.
- Demo list: see the fix121 block just before `return { AddStep1`. Flows 6F Visit photos and 7B Call without a summary are new.

## Follow-up form (one for the whole app, round 3)
Open it with the route **`#/followup/new?m=<mechanic id>&k=visit|call`** (both optional: without `m` the form asks for a mechanic, without `k` it's a visit). In code: `nav("/followup/new?m=" + id)`. It goes back to where it was opened after saving. Component: `window.SE122Follow` in the bundle. Form field wrapper for other forms: `window.SE122Fld({label, req, opt, err, help, children})`.

## Open
- Designer decisions pending: should "Around the garage" be required? Rename the "Next" heading on the Calls tab to "Calls to make"? GPS "team will check" copy.
