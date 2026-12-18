# Part 1: Home, Notifications & nudges, login/onboarding

Read `README.md` first. App layer ids: **fix100–fix119**.

## Owns
- App: Home (`#/`): header, duty switch, Start your day / selfie, Today's targets, visit and call cards on Home, Day complete, earnings band and incentive gate on Home, campaigns (`#/campaigns`), streak, leaderboard / rank; Notifications centre; nudge pop-ups (all tones and demo nudges); lock-screen notification; login (`#/login`), onboarding (`#/onboarding`) and first-run tutorials.
- Figma: **Home 221:2**, **Notifications 401:2**. Home is the designer's reference page; changing a Home card changes other parts (Visit card and Call card are used by Part 2), so add variants and log them in `globals-log.md`.

## Figma components
- Home: Duty switch 246:619, Home header 246:631, Start your day 393:1445, Target ring tile 222:129, Today's targets card 222:140, Visit card 246:693 (Default, Locked, Done, Moved), Day complete card 223:162, Call card 262:298, Earnings band 223:1168, Incentive gate card 246:784, Campaign card 223:1228, Streak card 223:1253, Rank badge 246:821, Leaderboard row 227:152, Leaderboard section 259:150, Take a selfie pop-up 319:671, Day card (redesign) 270:669.
- Notifications: Notification item 401:63, Notifications empty state 401:98, Notification loading row 401:103, Lock screen notification 401:110, Nudge content 402:18 … 403:65 (Progress, Target pace, Message, List, Why now, Offer, Gate progress, Reward, Question, Next on plan, Reason chips, Sent), Nudge medal 403:74, Nudge pop-up 404:147. Nudge close = global Icon button (outline) Small with X.

## State on 18 Dec
- No client-list changes for these screens (banners, nudges inbox, onboarding: no change).
- Figma rework done: radius 8/12, no icon circles, spacing snapped, text styles, nudge close now global.

## Open
- The README's "Icon tile" question (notification row icons, empty-state icons live here).
