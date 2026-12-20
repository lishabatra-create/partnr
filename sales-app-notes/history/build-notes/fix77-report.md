# fix77 report (mech): calls unlocked, new mechanics without CM approval, requests entry row

Delivered: `fix77.html` (style + script layer, inserted before the first `</body>`), `fix77-replacements.json` (16 replacements, each checked to occur exactly once in the original `index.html`, applied in order), `fix77-shots/` (before-/after- PNGs at 390x844).

## 1. Calls are never locked

- **What was locked:** only the Beat plan page (#/beat), Calls tab, today. It showed 2 "Next" calls and then a locked placeholder, "17 more calls on today's plan" (`Bh29Lock` in `Bh25Today`). Home's Calls segment already let you call every card; it only shows 3 calls plus "View all calls", which opens #/beat?tab=calls. "Call task: missed usual order" had no lock.
- **Change:** one replacement in `Bh25Today`: `next = open.slice(0, 2), more = …` becomes `next = open, more = 0`. Every open call now shows with its own Call button and can be called in any order. Completed and skipped calls still show under "Completed today".
- **Visits are unchanged.** The visit lock stays ("Check in after …" and the locked placeholder). See after-beat-visits.png.
- **Where to see it:** demo state "Home with visits done", then Beat plan, then the Calls tab. Shots: before/after-beat-calls.png and after-beat-calls-full.png. Home and the call task are unchanged: after-home-calls.png, after-calltask.png.
- **Open point:** the section header still says "Next", even though it now lists every open call. Renaming it (for example "Calls to make") is a design call I left open.

## 2a. No CM approval for new mechanics

All of this is bundle replacements, because it is submit logic, seed data and status labels.

- **On submit:**
  - A normal add is saved as status `approved` with KYC `sent`, so it belongs to the SE straight away.
  - Only a possible duplicate (name looks like one already listed, or the SE confirmed "different mechanic" on an exact match) or a mobile number already used by another mechanic goes to `review`, with KYC not started.
- **Success sheet:**
  - Normal add: "Mechanic added · Added to your mechanics. We sent the KYC link."
  - Flagged: "Sent for a check" with the reason ("It may already be in the list. The team is checking." or "This number is used by another mechanic. The team is checking.").
  - Fixes sent again: "Sent again for a check".
- **Labels:** "Approved" is now "Added" (list tag and "Added · KYC pending" on the detail page), and "Under review" is now "Team checking".
- **Request lines:**
  - Flagged requests now say "Possible duplicate · team is checking" or "Number already used · team is checking".
  - The detail note shows only while the request is under check.
- **Other request-list changes:**
  - The "Pending" tab is now "Checking".
  - The onboarding step "Verified" is now "Assigned".
- **Demo data:** the seed request "Shree Krishna Auto" (NSR-2041) is now a possible duplicate with KYC not started, so the only request under check has a reason.
- **Mechanic profile:** the "request pending" note now reads "New mechanic, added by you. You can call now. Orders open after KYC."
- **New demo states** under 8. Mechanics, "Add new": "Added: assigned to you" and "Sent for a check". Both are also added to the All states lists.
- **Not changed, still valid as team-check results:** "Needs correction / Fix and send again", "Rejected" (workshop closed), "Duplicate".
- **Where to see it:**
  - Requests list: "Requests sent, being checked" (after-mech-reqs.png).
  - Request details: #/mechanics/requests/NSR-2041 (flagged) and NSR-2033 (added).
  - Success sheets: "Added: assigned to you" and "Sent for a check".
  - The add form still opens from "Possible duplicate" and "Duplicate".
- **Tested end to end:** "Submit fails", pick a brand and bikes per day, Submit twice. Result: "Mechanic added". The request is first in the list as "KYC pending", and the listing row then shows 3 need action.

## 2b. Entry row on the Mechanics listing

- **What it is:** a layer adds a white card row at the top of the list on #/mechanics, under search and filters and above the AI banner.
- **Look:** same card border and radius as the app's cards, blue icon tile, title "New mechanic requests", and a subline such as "**2 need action** · 1 being checked" with the first part in orange. Tapping it opens #/mechanics/requests.
- **Counts:** they come from `window.SE77Reqs`, a small helper exposed by one bundle replacement, reading the saved app state.
- **When it hides:** while a search is typed, and when there are no requests.
- **Where to see it:** demo state "List and quick filters". Shots: before/after-mech-list.png and after-mech-list-search.png.

## Checks

- No console errors or exceptions in any captured state.
- Other screens look the same as before: Home calls, call task, beat visits.

## Open issues and assumptions

- A newly added mechanic is not inserted into the Mechanics list itself (demo data is fixed). It shows in New mechanic requests as "Added · KYC pending".
- Still possibly "approval" flavoured, left alone:
  - Add form, no-GPS hint: "No GPS. The team will check this location."
  - Detail GPS row: "Not found · team will check".
  - Missing GPS is not one of the agreed check reasons, so this copy may need a design decision.
- The demo label "Requests sent, being checked" (Flows 8C-3) is kept.
- The old bundle demo item "Add · Mechanic sent for review" isn't shown in All states. I left it as it is.
- On the flagged detail page, the status repeats itself: "Team checking" / "Possible duplicate · team is checking". It's acceptable, but could be trimmed.
