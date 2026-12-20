# Part 1: Home, selfie, notifications, nudges. Layers fix101–fix119

## PDF points
| # | Do |
|---|---|
| 1 | Take a selfie: back arrow stays visible through all checks, until "You're checked in". |
| 4 | Random "Quick selfie check": add the "Show your Partnr T-shirt" check. |
| 5 | Demo "Online switch off" must also show the snackbar that appears. |
| 6, 13 | Selfie sent for review, Selfie rejected, Late check-in, Check-in while offline, Selfie check during a visit: all in the **same place**: the card slot at the top of Home on the blue area (where Selfie rejected is), never inside the beat plan. Look = Figma Day card 270:669 (icon tile, title, tag, one line, divider, time row) for info states; with a button when there's an action. |
| 11 | Check rows stay on one line ("Blink your eyes" + reason). Put the error under the label in red Body S if both don't fit. Cases: more than one face, face doesn't match, no T-shirt. |
| 12 | Older phone: don't show "Turn your head" at all. Figma's selfie pop-up 319:671 has exactly 3 checks: Keep your face inside the circle / Blink your eyes / Show your Partnr T-shirt. Use these everywhere and drop "Turn your head" (also rename/remove the demo state "Head turned the wrong way" to fit). |
| 14 | "Already checked in" and "Camera is off": no back arrow. |
| 17 | "3 failed tries, then manual selfie": the screen must say it: e.g. "We couldn't verify your face 3 times. Take a normal selfie and your CM will check it." |
| 18 | "Home with visits done": must show something new (visit counts, done cards on the plan); if it can't differ, remove it from the demo. |
| 19 | Offline snackbar: sits just above the bottom navigation, clear of the round cart button. Same slot for every snackbar. |
| 20 | "Behind on …" lines in the targets card: yellow (behind) and red (at risk) instead of grey, same colours as the Target tile tags. |
| 21, 22 | Targets pop-up: one layout for all cases; only numbers, tag and the one message line change. Visits target done has one design. |
| 23 | Streak: shadow/glow of today's dot not cut. |
| 24 | "Pull to refresh" once in the demo. |
| 81 | "Show self-placed order nudge" must show the nudge on Home (placed visibly, not below the fold). |
| 90 | All caught up: different copy from No notifications, e.g. "You've read everything." vs "Nothing here yet. We'll tell you when something needs you." |
| 91 | Check-in incomplete: heading was white on white. Rebuild as Figma Lock screen notification 401:110: Partnr mark + "Partnr", title "Complete your check-in", line, button "Check in now" with camera. No progress bar, no reporting time. |
| 92 | No work for 4 hours and the other action-required nudges: normal dark blue scrim over the blurred app, not the brown/red background. |
| 93 | Reason sent to your CM: no "Sent" tag on top. Figma: white pop-up, white card with green Icon tile + "Your reason / Mechanic called me", Continue visit. |
| 94 | Manager instruction = a task with a place and time; Manager message = a personal note. Make that clear: tags "Task from your CM" and "Message from your CM"; titles "Amit gave you a task" / "Message from Amit"; task button "Got it", message button "Reply". Rename demo labels the same way and remove the extra duplicate in the demo. |
| 95 | Repeated nudges ignored: full sentence, wraps. |
| 96 | Expired item: e.g. "Partnr 20W40 offer has ended" + "It ended today at 9:00 am." No "Nothing to do". |
| 97 | Answer sent by the SE: not a new notification. Remove it from the list as its own item; the original message stays, shown as read with "You answered: Yes, I will go". See decisions. |
| 101 | Text wrapping on Home cards (visit, call, nudge, campaign, leaderboard). On the Visit card "Shree Ganesh Auto Garage" broke badly: give the name the full width up to the menu. |

## Changes the designer made in Figma (apply all)
- Notification item 401:63: icon tile 36; title and text; time on its own line under the text; blue unread dot top right; unread bold, read regular, expired grey; padding 16.
- Empty states 401:98: white outlined icon tile 36, title Heading M, one line Body S; Failed to load has Try again.
- Nudge pop-up 404:147 and all examples 405:81 (see `figma/nudge-examples-all.png`): yellow / white / pink / action-required tones; Gate still locked rebuilt (7 / 8, tag "1 more to go", segments, Earnings band, button "See who can help"); gate unlocked and target done use Home's Earnings band with notches; target done medal has the **target** icon (app shows a trophy); messages show the text first, then photo + name + time; lists have an Icon tile and a soft-yellow "New" tag; Planned call "Call him today."; offer price order ₹1,575 then old price; "Visit outside the plan" is **pink**, not yellow; Ignored 3 times: five full-width radio fields, not chips, "Send to my CM" off until picked; round close 32 below on all that can be closed.
- Plan changed pop-up is Part 2's. Visit card and Call card looks: Home 246:693 / 262:298, **you own them**: solid divider (not dashed), Done = soft green tag, Moved = soft yellow tag, sentence case; goal tags (FIRST ORDER) stay caps blue gradient; three-dot menu; band under the card. Part 2 uses your classes on the beat plan, so finish the card first.
- Incentive gate card 246:784: locked title "3 more customers unlock incentive gate", tag "5 of 8 new customers", Earnings band, button "See who can open it". Day complete, Campaign, Streak, Leaderboard, Tip: compare with the pictures.
- Today's targets card: tiles light blue, third tile "Orders".
