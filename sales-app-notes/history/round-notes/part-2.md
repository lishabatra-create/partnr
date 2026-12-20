# Part 2: Beat plan, calls and the visit flow. Layers fix121–fix139

## PDF points
| # | Do |
|---|---|
| 25 | Week strip: shadow behind the current day not cut. Also: a selected day other than today shows dark text on blue (see `app-before/bp_tom.png`): must be white. |
| 26 | Next visit: Navigate on the brief footer next to Check in (Navigate secondary, Check in primary) when the mechanic isn't where you are; also on the Visit saved sheet's next visit. |
| 27 | Calls are never hidden or locked: all of today's calls show, no "17 more calls" block. |
| 28 | Past day: no white surface behind the cards, Visits and Calls. |
| 29 | "Tasks moved from yesterday" was removed on 18 Dec: make sure the demo state is gone too (it's still in the list). |
| 30 | "Call task: missed usual order" opens Calls tab at a call card whose band says the missed order; "Next day: must-visit" opens the next day showing that visit with its must-visit reason. |
| 31 | Show more opportunities sheet: carousel dots not cut; respect the safe area. |
| 32 | Remove "Show/Hide Next on your plan bar" from the demo (nobody knows what it is); keep the default behaviour. |
| 33 | One GPS check in the demo, then one entry per result. |
| 34 | Recording chip: fixed width, tabular digits, never changes with the time. Figma Unique tag Recording. |
| 35 | Garage details and 3 photos: match Figma Garage details form 471:1128: labels sentence case Body S strong, global fields, bike models as one dropdown "Pick up to 3" (multi-select sheet, picked ones shown), then Selfie (required), Shop board, Around the garage (optional) as Upload fields with the helper under the box; 24 between fields. Wrong photos (floor, wall, etc.) are rejected: add that to the demo ("Photo not accepted: floor or wall"). |
| 36 | Finish visit: one heading style for all sections; Rate, Note, Photo fields have the label inside their card on the left as in Figma (no caps centred labels). |
| 37 | Wrong saved location: button copy. Figma now: Get directions (primary), Try again, link "Report wrong location". |
| 38, 45 | Button spacing in Fix sent and Check-in unsuccessful: 8 between buttons, 16 above the link, 24 bottom. |
| 39 | Short visit warning: photos already filled behind the pop-up. |
| 40, 41 | Demo "Short visit warning" opens the "This visit took only 3 min" pop-up directly; "Short visit: back to the visit" is removed or really shows the visit after going back. |
| 42 | Demo "New mechanic" (brief): no "Off the plan" pop-up on top; that mechanic must be on today's plan in the demo. |
| 43 | Pre-visit and pre-call briefs: smaller text. Titles in cards Body M strong 14, body Body S 12 as in Figma. |
| 44 | "More about …": 12 above, 16 below. |
| 46 | "Out of range" and "Outside the area" are the same: keep one. |
| 47 | Remove "Photo missing" and "Photo fails first" from Finish visit (photos are taken before it and checked there); the six "Photo not accepted" states cover it. |
| 48 | "AI steps picked" and "Follow-up date changed": rename so they're understood ("Next steps picked from AI", "Follow-up moved to another day") and open exactly that; if the flow no longer has it, remove. |
| 49 | "Call card on the plan" opens the Calls tab. |
| 50 | "How did the call go?": opens when a call ends without an AI summary (no recording consent, or under 10 s) or from "Edit outcome" on the summary. Make that the real flow for normal calls, incoming and call backs, and make demo states walk through it. |
| 51 | Incoming and missed calls: see decisions. |
| 56 | Every brief sheet shows the status tags (Active / Lapsing / Churned / Dormant or No orders yet) + KYC, soft sentence-case tags as on the Mechanic card. |
| 102 | Follow-up card: new Figma design on the Home Visit card, State=Follow-up 472:472 / Follow-up late 472:538 (`figma/beat-followups.png`): photo, name, distance, "Follow-up" + task, Reschedule + Navigate (or Call), due-time band, Today / Late tag; late = red band. Replace the fix120 Mechanic-card version everywhere incl. Today, future days. |
| 101 | Text wrapping on all cards in this part. |

## Changes the designer made in Figma (apply all)
- Beat plan: week day markers are 8-corner squares (done green tick, upcoming outline, weekly off dashed), selected day blue gradient corner 8; summary card left-aligned "Visits done 2 / 20 · Calls done · Orders placed"; dividers caps with faded lines; Plan not made yet: shorter line, white outlined icon tile; Plan changed pop-up 400:143: blue rows with white icon tiles, "2 visits have been added", round close; "16 more visits" lock chip on light grey card (visits only, calls are open).
- Visit cards on the plan: Done = soft green, Moved = soft yellow, sentence case (Part 1 builds the card look; reuse its classes, don't restyle).
- GPS pop-ups 389:145: white outlined icon tiles (red / green for results), centred, round close 32 below, one failed design with Get directions / Try again / Report wrong location; success card with You are at / Distance from mechanic.
- Can't check in: centred title, garage with pin, line "This won't count as a visit." above Send to CM; no x.
- Earn card: light yellow, icon tile, ₹ amount bold. Talk about card: same blue-to-yellow card with numbered dots in the brief **and** in the visit (replace the solid blue one). Open complaint: "Talk about this first" with sparkle on top, title, text, Raised 2 days ago. Pitch product: grey image box, price then old price, Why pitch this, Add to cart.
- Past orders note with outlined icon tile. Visit tools: outlined icon tile + label. Visit order card: white (not yellow), green icon tile; Not placed yet has View cart. Action bar: "Place another". Buying facts: "Usual order" light yellow with brown text (not orange); Buying pattern: outlined labels.
- Finish facts left-aligned with divider; Visit in short regular text; Photo added = thumb, file name, "Location matched", Retake; Not accepted = red dashed field with "Retake photo" and the reason under it; stars in small tiles; footer "Take your selfie to finish".
- Short visit pop-up 397:239: red clock tile, 5 radio fields. Last reason: keep "Only dropped off or collected something" (Figma text is cut short). Reason saved: no spinner.
- Visit saved 397:358: green soft tile, garage with pin, "Next on your plan" left heading, next visit card, Go to next visit, Back to beat plan.
