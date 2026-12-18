# Part 3: Mechanics

Read `README.md` first. App layer ids: **fix140–fix159**. Existing layer in this area: fix77 (add mechanic, requests). Notes: `build-notes/fix77-report.md`.

## Owns
- App: Mechanics list (`#/mechanics`, search, quick filters), mechanic profile (orders, visits and follow-ups, what they buy, details, stage), mechanic card menu, add a new mechanic (location picker, KYC link), New mechanic requests (`#/mechanics/requests`), opportunities / AI insight, Choose mechanic screen (used when placing an order without a mechanic; Part 4 owns the order flow around it).
- Figma: **Mechanics 271:2**. The Mechanic card is reused by Part 2 (visit header) and Part 4 (Choose mechanic): add variants, don't fork; log in `globals-log.md`.

## Figma components
Mechanic card 271:90 (Band Off, On, Visit goal, Reactivation goal), AI insight (mechanics) 271:95, Quick action tile 271:124, Opportunity card 271:129, Mechanic profile card 273:32, Stage step 273:75, Customer stage card 288:77, Offer card 289:2, Mechanic card menu 273:120, Mechanic request card 273:213, Location picker 273:218, Added mechanic summary 273:232, Orders summary card 312:204, Visits and follow-ups card 312:209, What they buy card 312:252, Mechanic details card 312:257.

## Built on 18 Dec (client list)
- No CM approval for every new mechanic: Add mechanic assigns straight away ("Mechanic added · Added to your mechanics. We sent the KYC link."). Only a duplicate or a reused phone number goes for a check ("Sent for a check"). Statuses: Added / Team checking / Checking tab / Assigned.
- Entry row on the Mechanics list: "New mechanic requests · 2 need action · 1 being checked".
- Demo states: "List and quick filters", "Added: assigned to you", "Sent for a check".
- Mechanic profile, discovery: no change (client list).

## Open
- Figma Mechanic request card / Added mechanic summary: check they show the new statuses and copy above; update if not.
- A newly added mechanic doesn't appear in the list itself (demo data is fixed).
