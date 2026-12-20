# fix76: visit flow (photos, profile questions, short visit, next visit Navigate)

Files: `fix76.html` (style-only layer, before the first `</body>`), `fix76-replacements.json` (8 replacements, each `old` occurs once in the original index.html, apply in order), `fix76-shots/` (before-*/after-* at 390 wide).
Why replacements: everything changed here is React markup and state inside the bundle module (Garage22 step, finish-visit pop-up, Visit saved sheet). None of it can be reached from a layer: `y`/React, the demo store and hooks aren't global. Replacements 1 and 2 swap two readable blocks of the injected "SE22" code (photo slot + garage step). The other 6 are small edits in the minified bundle. The layer only adds CSS.

## 1. Visit photos (max 3, camera only, AI rejection states)
- The photo step that opens on **Finish visit** (the old "Garage details" step with 3 identical workshop photos) now has 3 labelled slots: **Selfie** (required, "Shows you were at the shop"), **Shop board** (optional, "Skip it if the shop has no board"), **Around the garage** (optional, "The bikes being worked on"). "Save and continue" stays off until the selfie is taken; hint: "Take your selfie to continue".
- Camera only: the visit photo step never had a gallery/upload option (only "Take photo"). Nothing to remove, and none was added. No example pictures were added.
- The photo quality check (`Lp`, "Photo not clear. Try again." on the Finish visit screen, demo "Photo fails first") is untouched (screenshot `after-photo-fails-first-unchanged`).
- **Rejection states (designer's extra request):** a rejected slot turns red, shows the photo thumbnail (darkened for "Too dark", blurred for "Photo is blurry"), the reason in red with an alert icon, a one-line fix, and **Retake photo**. Optional slots also get **Remove photo**. Save stays off while any photo is rejected (hint "Retake the photo that was not accepted"). Retake runs the same flow as any photo: "Checking photo…", preview, Retake / Use photo. It borrows the look of the existing "Photo not clear" error (red border, `pj-photo-err`).
  Reasons: Selfie "No face found" / "Face doesn't match your profile"; Shop board "No shop board in this photo"; Around the garage "No bikes or workshop in this photo"; any slot "Photo is blurry" / "Too dark".
- New demo states (All states, Finish visit group): "Photo not accepted: selfie, no face", "…: selfie, face doesn't match", "…: no shop board", "…: shop board too dark", "…: no bikes or workshop", "…: garage photo blurry". Each opens the photo step with that slot already rejected (for non-selfie cases the selfie is already accepted).
- After saving, Finish visit shows "Visit photos · N photos added" with thumbnails and the slot names (`after-finish-with-photos`).
- Assumption: only the selfie is required. "Around the garage" is optional because the brief marks only the selfie as required. Change `req` in `PH76` if it should be required.

## 2. Profile questions (first visit only)
- Removed "Do they use the Partnr app?". Also replaced "Bikes serviced per day" with **Bikes serviced per week** and "Bikes they repair" (brands) with **Top 3 bike models at this shop**. Added **Mechanics working at the shop**.
- Answers: mechanics "Only 1 / 2 / 3 to 4 / 5 or more", bikes per week "Up to 25 / 26 to 50 / 51 to 100 / More than 100" (both placeholders, same dropdown as before). Models are chips, up to 3; the rest grey out at 3, with "N of 3 picked". No typing.
- **Bike list is a PLACEHOLDER** for the client's city-specific list (12 models: Hero Splendor+, Honda Activa, Bajaj Pulsar, TVS Jupiter, Hero HF Deluxe, Honda Shine, TVS Apache, Bajaj Platina, Royal Enfield Classic 350, Suzuki Access, TVS XL100, Yamaha FZ), `G76_MODELS`.
- First vs repeat visit: the app already tracks whether a mechanic's garage data is saved (`g22Known`). No saved data means a first visit: title "Garage details", questions plus photos. Saved data means a repeat visit: title "Visit photos", photos only, questions not asked again. In the demo, every mechanic counts as "known" except in the brief state "Garage data missing", as before. Demo states: "Garage details and 3 photos" = first visit; "Repeat visit: photos only" (renamed from "Garage details known"). The normal flow (Visit running, then Finish visit) opens the photos-only step.
- The pre-visit brief "Garage data" card now shows Mechanics / Bikes serviced (a week) / Top bike models.

## 3. Short visit pop-up
- Reasons are now exactly the 5 given, with no "Other" and no text box. Tapping a reason only selects it (radio). A new **Finish visit** button (off until a reason is picked) saves the reason and finishes, keeping the old "Reason saved" step. Clock icon, title, "Pick a reason. Your CM will see it." and "Back to visit" are unchanged. Demo: "Short visit warning", then add the photo, then Finish visit.
- Note: the same reason list (`Tv`) also feeds an older finish-visit component (`wC`) that seems unused. It has an "Other / Tell us briefly" input that now never shows, and an optional "Anything to add?" input there was left alone.

## 4. Visit saved: Navigate
- "Navigate" (ghost/secondary button, navigation icon) now sits left of "Go to next visit" (this sheet's check-in action; label unchanged). It opens the same Navigate pop-up as the beat-plan cards (distance, "Open in Google Maps", "I've reached the mechanic"). Demo: "Next visit unlocks", or finish any visit.

## Checks
- No console errors or exceptions across all captured states. Home, Visit running, Finish visit and Plan list match the original pixel for pixel, apart from animated sparkles and timers.

## Open issues
- When the photo step is skipped (demo states "Finish visit", "Photo missing/added/fails first", "Short visit warning"), the Finish visit screen still shows the old single "Workshop photo" slot. In the real flow the photo step always runs first, so that slot is replaced by the "Visit photos" summary. Left as is so the quality check stays exactly as it was.
- The rejection reasons only show via the demo states. A real build needs the AI check result.
- Answer ranges for mechanics and bikes per week are placeholders, and so is the bike list.
