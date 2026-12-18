# Part 2: Beat plan & the visit flow

Read `README.md` first. App layer ids: **fix120–fix139**. Existing layers in this area: fix76 (visit flow), part of fix77 (calls unlocked). Notes: `build-notes/fix76-report.md`, `build-notes/fix77-report.md`.

## Owns
- App: Beat plan page (`#/beat`: week strip, day summary, Visits / Calls tabs, past and future days, moved from yesterday, follow-ups, plan changed pop-up); the visit (`#/visit`): navigate, GPS / check-in states, can't check in, pre-visit brief, visit running and tools, order from a visit, garage details + visit photos (AI rejection states), short visit reasons, finish visit, visit saved, next visit.
- Figma: **Beat plan 399:2**, **Beat plan flow 389:2**. Uses Home's Visit card / Call card and Mechanics' Mechanic card (variants, owned by Parts 1 and 3: add variants, log in `globals-log.md`).

## Figma components
- Beat plan: Week day cell 399:26, Month switcher 399:31, Plan summary card 399:75, Plan divider 399:103, More on plan 399:123, Moved from yesterday card 400:78, Moved task row 400:71, Plan empty state 400:117, Follow-up row 400:122, Plan changed pop-up 400:143. Globals instead of locals: Segmented control (Visits/Calls), Status tag (Done/Moved), Visit card State Done/Moved, Home Call card.
- Beat plan flow: GPS check pop-up 389:145, Can't check in sheet 389:150, Location fix chip 389:207, Earn card 392:142, Talk about card 392:177, Open complaint card 392:182, Pitch product card 392:201, Past orders note 392:226, Visit tool 392:234, Visit order card 395:193, PO summary 395:103, Visit action bar 395:244, Buying fact tile 395:257, Buying pattern card 395:262, Past order row 395:280, Finish facts card 396:188, Visit in short card 396:193, Workshop photo card 396:246, Rate visit card 396:277, Visit note card 396:282, Finish visit footer 396:313, Short visit pop-up 397:239, Visit saved sheet 397:358. Mechanic at the top of a visit = Mechanic card Band Visit goal / Reactivation goal; visit type = Unique tag "Visit goal".

## Built on 18 Dec (client list)
- Visit photos: 3 slots: Selfie (required), Shop board, Around the garage; camera only; quality check kept; 6 AI rejection demo states ("Photo not accepted: …") with Retake, Save blocked until fixed.
- Questions on first visit only: number of mechanics, bikes serviced per week, top 3 bike models (placeholder list of 12). Mechanic-app question removed.
- Short visit: exactly 5 reasons, no "Other": Shop was closed / Owner or decision-maker not there / Mechanic busy, asked me to come later / Quick order, nothing else needed / Only dropped off or collected something. Finish disabled until picked.
- Navigate next to "Go to next visit". Calls on the Beat plan Calls tab are no longer locked.
- Demo states: "Garage details and 3 photos", "Repeat visit: photos only", "Photo not accepted: …" (6), "Short visit warning", "Next visit unlocks", "Home with visits done" → Beat plan → Calls.

## Open
- **Figma out of date:** Short visit pop-up 397:239 still shows the old 4 reasons + "Other"; Workshop photo card 396:246 shows 1 photo, the app now has 3 slots and rejection states. Update Figma to match the app.
- Designer decisions pending: should "Around the garage" be required? Rename the "Next" heading on the Calls tab to "Calls to make"? GPS "team will check" copy.
