# Part 5: Earnings, Targets, Profile, Leave. Layers fix180–fix199

You also own the leave cards on Home and the leave pop-ups (Part 1 owns the rest of Home).

## PDF points
| # | Do |
|---|---|
| 2 | Apply for leave: structure as Figma 386:204; Select a date 387:101 is its own pop-up, not stacked under the form. Check it, incl. after picking a date and Edit. |
| 3, 16 | One design for leave applied and one for first-half leave, used in every demo state and route (also after sending a request in the flow, "First half leave" / "Second half leave" / "Full day leave" in the selfie section). Remove the old ones and duplicate demo states. |
| 7 | First half leave, morning: no "Selfie check-in pending" block. Only the leave card (and below it the afternoon plan preview or nothing); Start your day appears at 1:30 pm. |
| 8, 9 | Copy from Figma Leave status card 386:87, tidy: first half after 1:30 "You were on leave for the first half. / Start your day now." ; second half morning "You are on leave from 1:30 pm. / Finish your targets before 1:30 pm." Put the same copy into Figma. |
| 10 | Second half leave after 1:30 pm: see decisions. |
| 83 | Earnings history scrolls fully. |
| 84 | Raise a query: see decisions. |
| 85 | Cohort demo states: open Earnings at the cohort card with its name and rule visible (Yellow / Orange / Blue / Green: what counts for this cohort), so the difference is clear. |
| 86 | Next milestone reached: tick on the progress bar like other states; "You now" and "Next goal (done)" overlap: merge into one when equal, show the next goal. |
| 87 | "Provisional" → label "This week: not final yet"; "Confirmed (week closed)" → "Last week: final amount". On screen a tag and one line explain it ("Can change until the week closes on Friday." / "Final. Paid on 25 Oct."). |
| 88 | No queries: e.g. "No queries yet" + "Something wrong with your earnings? Raise a query and your CM will check it." + button Raise a query. Square icon tile. |
| 89, 99 | Remove repeated demo states (Next milestone done, Maximum potential, Settings = Profile: settings and help). |
| 98 | Section headings with faded lines: shared layer does it; check Profile, Earnings, Targets, Requests. |
| 101 | Text wrapping: request card titles ("Front brake cable, Splendor…") wrap to 2 lines; all cards. |

## Changes the designer made in Figma (apply all; pictures `leave-*`, `earn-*`, `target-*`, `prof-*`)
- Leave status card 386:87: white card, outlined 36 icon tile left, title and text right of it, buttons full width under; "Your leave has been rejected"; "Today is a weekly off. / Your plan resumes tomorrow."
- Select a date: centred title, no sub line, outlined month arrows, date cells corner 8, blue gradient selected, dot on today. Leave rejected note: red box corner 12, square tile.
- Earnings hero 277:7: track On dark, ₹ small + amount 52, milestone strip corner 12; Scheme card 277:110: kicker tag in the corner (text only, no star), track with tick, total band, AI band; three-row slab table; Earnings summary with split bar; payout rows; Query card with grey reason box; Next milestone.
- Incentives earned card 314:39: coin picture, square lock tile, Gate open / Gate locked tag; Day summary, Progress rows, Target tiles (tags sentence case), Sales share rows.
- Profile card: solid yellow "Yellow cohort" tag; attendance tiles 3:23 (check-in time 24, pin + area; check-out "–" with time-since tag, no "--:--" look); Request cards with facts in two columns and grey reply box; Help row with copy icon; Permissions with tags / Allow button; Complaint cards; New complaint pop-up (close x in the header as in Figma is replaced by the round close); Complaints bottom bar.
- Figma: add components for the Leave screen rows, Location reports and Extra schemes (variants of Request card / Scheme card).
