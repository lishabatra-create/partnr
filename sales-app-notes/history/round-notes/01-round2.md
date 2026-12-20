# Round 2: designer's decisions, 20 Dec (final, they replace anything earlier)
Same rules as 00-rules.md (safe-edit.py, own layer ids, browser-slot.py, no commit/publish, no subagents). Do only your part. Update your context/part-N file, your Figma page where it shows the old behaviour, and the demo list. Finish by writing `reports/round2-part-N.md` (short: what changed, how you checked it, anything open), once, at the very end.

**Part 1 (Home, notifications)**
- No "At risk" anywhere: only "Behind" (yellow). Targets card/pop-up message "New customers at risk: 0 of 2 done" becomes "Behind on new customers: 0 of 2 done", ring and line yellow. Rename demo state if needed.
- The call outcome flow is gone (see Part 2): "Call summary ready … Review and confirm" loses "Review and confirm" and opens the call summary. Remove any nudge, card or copy asking for a call outcome.

**Part 2 (Beat plan, visits, calls)**
- Remove the whole "How did the call go?" flow and "Edit outcome": sheet, button, automatic opening, outcome saved, and the demo states (Call not recorded: how did…, Call under 10 seconds: how did…, Edit outcome…, Outcome: no answer, Outcome: wrong number, Outcome saved). After a call ends the SE never has to fill anything in: with a recording the AI summary shows; without one (no consent or too short) the Call done screen says in one line that there is no summary, and the normal button goes on to the next call or back to the plan. The call still counts as done and is in the history. Adjust Figma note 496:923.
- "Report wrong location": the visit does not go ahead. Confirm it's sent ("Location report sent. Your CM team will check it."), then the plan moves on to the **next visit or call**: that one becomes the next card and the button leads to it. The reported visit leaves the "Next" place, is shown as not done with the reason "Wrong location reported", and no longer blocks the visits after it. Don't say it goes ahead and don't show Check in for it. Make the demo state "Location fix sent, in review" show this, and correct the Figma chip/note (389:207).
- Rating stays mandatory to finish a visit. No change.

**Part 3 (Mechanics)**
- "What they buy": list the products again under the brand bars (image, name, how often / last bought, price), as a simple list in the same card style; put it into Figma 312:252 (With orders). Keep the empty state.

**Part 4 (Orders, battery)**
- Battery: no warning and no serial check result (found / not found), no blocking. Another team handles it. The serial number is just a normal field, and the request only shows status tags (Submitted, In review, Approved, Rejected, as they exist) on the cards. Keep the team's rejection reason on rejected cards. Remove leftover copy and demo data of the check.

**Part 5 (Earnings, Targets, Profile, Leave)**
- Your targets: no "At risk" tag or red: everything under pace is "Behind" (yellow). "Missed" for a closed week may stay. Figma Target tile "At risk" variant: leave it, but don't use it.
- Leave on a future date can be edited or cancelled until **8:50 am on the day of the leave** (today's leave: same 8:50 am rule). Change logic and copy everywhere: Home card, Profile → Leave (top text too), demo, and Figma ("You can change the leave until 26 Oct, 8:50 am.").
- Cohort rules stay placeholders for now. No change.
