# Part 3: Mechanics

Read `README.md` first. App layer ids: **fix140–fix159**. Layer: **fix140** (style) + **fix140js** (`window.M14` components, helpers from `window.__m14`). fix77, fix77js and fix67js were folded into it and removed. History: `build-notes/fix77-report.md`.

## Owns
- App: Mechanics list (`#/mechanics`, search, quick filters), mechanic profile (orders, visits and follow-ups, what they buy, details, stage), add a new mechanic (location picker, KYC link), New mechanic requests (`#/mechanics/requests`), opportunities / AI insight, Choose mechanic screen (used when placing an order without a mechanic; Part 4 owns the order flow around it).
- Figma: **Mechanics 271:2**. The Mechanic card is reused by Part 2 (visit header) and Part 4 (Choose mechanic): add variants, don't fork; log in `globals-log.md`.

## Mechanic status colours (single source, all parts use this)
Global Status tag: Body S strong 12 Medium, padding 4/8, corner 8, sentence case, no border, no dot. One activity status per mechanic, same words everywhere (list card, profile, menu sheets, brief sheets; Choose mechanic shows no tags, as in Figma).

| Status | Tag colour | Background | Text |
|---|---|---|---|
| Active | Green | `#E7F6EE` | `#17895C` |
| Lapsing | Yellow | `#FFF7E6` | `#7A5A00` |
| Churned | Red | `#FDECEA` | `#D93025` |
| Dormant | Grey | `#F6F7F9` | `#4B5563` |
| No orders yet | Grey | `#F6F7F9` | `#4B5563` |

KYC is a second tag next to it: "KYC done" Green, "KYC pending" Yellow. Never write "Lapsed", "Inactive" or "At risk" for these.
Day limits come from `window.SELifeBadge` (30 / 60 / 90 days since the last order). `window.SE18Tags({m})` already renders these tags: reuse it, don't build new ones.
New mechanic request statuses: Team checking Blue (`#EEF3FD` / `#2450A3`), Needs correction Yellow, KYC pending Yellow, Added Green, Rejected Red, Duplicate Grey.

## Figma components
Mechanic card 271:90 (Band Off, On, Visit goal, Reactivation goal), AI insight (mechanics) 271:95, Quick action tile 271:124, Opportunity card 271:129, Mechanic profile card 273:32, Stage step 273:75, Customer stage card 288:77, Offer card 289:2, Mechanic card menu 273:120, Mechanic request card 273:213, Location picker 273:218, Added mechanic summary 273:232, Orders summary card 312:204, Visits and follow-ups card 312:209, What they buy card 312:252, Mechanic details card 312:257.

## Built on 18 Dec (client list)
- No CM approval for every new mechanic: Add mechanic assigns straight away ("Mechanic added · Added to your mechanics. We sent the KYC link."). Only a duplicate or a reused phone number goes for a check ("Sent for a check"). Statuses: Added / Team checking / Checking tab / Assigned.
- Entry row on the Mechanics list: "New mechanic requests · 2 need action · 1 being checked".
- Demo states: "List and quick filters", "Added: assigned to you", "Sent for a check".
- Mechanic profile, discovery: no change (client list).

## Built on 20 Dec (improvement round)
- `M14.Card` (list), `Pick` (Choose mechanic, page and sheet), `Req` (request card), `ReqRow` (entry row), `Prof`, `OrdSum`, `VisFacts`, `Stage`, `Buy`, `Pages` (20 at a time), `SendErr`. The bundle calls them directly, no observers.
- List card has no three-dot menu; tapping opens the profile. Demo state "Card menu" removed; "Requests sent" is now "New mechanic requests".
- Live Add mechanic step 1 is the bundle's `ek`; `AddStep1` in the SE module is not used. Step 2 is `AddStep2`.
- Demo drafts can carry `locSt` (fail / denied), `photoBad`, `sendErr`, `see` (what to scroll to), so each state opens ready.
- What they buy (Figma 312:252): brand shares, then under a line the products they buy most (up to 4, most often first): image, name, "Bought 5 times, last 3 days ago", current price. Designer, 20 Dec round 2. "Never bought these" stays gone. No orders = the empty state.

## Open
- Customer stage count: the app shows 01 to 05; Figma 288:77 shows Registered 01/05 and Regular 04/05.
