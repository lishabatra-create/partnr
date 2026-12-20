# Part 1: Home, Notifications & nudges, login/onboarding

Read `README.md` first. App layer ids: **fix100–fix119**.

## Owns
- App: Home (`#/`): header, duty switch, Start your day / selfie, Today's targets, visit and call cards on Home, Day complete, earnings band and incentive gate on Home, campaigns (`#/campaigns`), streak, leaderboard / rank; Notifications centre; nudge pop-ups (all tones and demo nudges); lock-screen notification; login (`#/login`), onboarding (`#/onboarding`) and first-run tutorials.
- Figma: **Home 221:2**, **Notifications 401:2**. Home is the designer's reference page; changing a Home card changes other parts (Visit card and Call card are used by Part 2), so add variants and log them in `globals-log.md`.

## Figma components
- Home: Duty switch 246:619, Home header 246:631, Start your day 393:1445, Target ring tile 222:129, Today's targets card 222:140, Visit card 246:693 (Default, Locked, Done, Moved), Day complete card 223:162, Call card 262:298, Earnings band 223:1168, Incentive gate card 246:784, Campaign card 223:1228, Streak card 223:1253, Rank badge 246:821, Leaderboard row 227:152, Leaderboard section 259:150, Take a selfie pop-up 319:671, Day card (redesign) 270:669.
- Notifications: Notification item 401:63, Notifications empty state 401:98, Notification loading row 401:103, Lock screen notification 401:110, Nudge content 402:18 … 403:65 (Progress, Target pace, Message, List, Why now, Offer, Gate progress, Question, Next on plan, Reasons, Sent), Nudge medal 403:74, Nudge pop-up 404:147. Nudge close = global Unique icon button, Close (pop-up) 477:2622. Reward nudges use the Home Earnings band 223:1168.

## State on 18 Dec
- No client-list changes for these screens (banners, nudges inbox, onboarding: no change).
- Figma rework done: radius 8/12, no icon circles, spacing snapped, text styles, nudge close now global.

## Done 18 Dec (app layer fix100, not saved yet)
- Pop-ups match Figma: Start your day (393:1445) centred title and facts; Apply for leave (386:204) centred title, no back arrow or sub line, calendar icon right, radios gap 6; Select a date (387:101) shows alone with back arrow left of title, day cells corner 8, month arrows 36/10; nudge pop-ups (404:147) padding 32/16/16, content box corner 12 with thin border, progress bar 8 yellow; celebration nudges use the square Nudge medal (403:74), no rays/confetti, plain reward strip (403:41).
- All `.sdm` and `.evp` pop-ups: corner 12. Round close (52, the agreed exception) under Start your day, leave and every `.evp` pop-up (nudges and other event pop-ups).
- Figma not changed: the designer is fixing the Figma audit items (round shapes, hand-built You pill / Tip tag, spacing 10/14/3, Streak text styles, missing Leaderboard card main). The Nudge examples now use the round close (19 Dec).

## Done 20 Dec, improvement round (layer fix101 + small bundle edits marked `fix101`, not saved or published yet)
- **Shared classes other parts can use:** Visit and Call card look lives on `.vc2` (solid divider, 14/12 text, band; `.bh25-st.done/.resc/.skip/.miss` are the soft Done / Moved / Not done tags). `p1-tile` = Icon tile, `p1-tag` = Status tag (blue, green, yellow, red, grey).
- **Day card slot** (`P1Day`, `p1Kind`, `P1_CARDS`): selfie in review / rejected / approved, late, saved offline, selfie check waiting. Always the top of Home, replaces the nudges while it shows; leave cards (Part 5) win. Late goes away when the first visit starts.
- **Selfie** (`Capture`): 3 checks (circle, blink, T-shirt) for every selfie, no head turn, reason in red under the failed check, back arrow until checked in. After 3 fails: "Take a normal selfie".
- **Targets pop-up**: one layout (Sales, Partnr sales, Orders + one message line: blue, green, yellow = behind). Designer, 20 Dec round 2: never "At risk" or red, under pace is always "Behind".
- **Visits done strip** (`p1-vd`) above the Visits / Calls switch; the Visits count shows what is left.
- **Notifications**: time under the text, full titles, no missed calls, an answer shows on the CM's original message ("You answered: ...").
- **Nudges** = Figma 405:81: normal dark scrim for all, task vs message from the CM, radio reasons, Earnings band with notch.
- **Demo**: Part 1 labels are renamed / de-duplicated in one block (`fix101`, after fix31); raw keys stay the same.

- **Round 2:** the "Call summary ready" notification has no "Review and confirm"; tapping it opens the call summary. No call outcome is asked for anywhere in Part 1.

## Open
- Notifications: the All / Unread switch is in the app but not in Figma (kept).
- The README's "Icon tile" question (notification row icons, empty-state icons live here).
