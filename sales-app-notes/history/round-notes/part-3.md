# Part 3: Mechanics. Layers fix140–fix159

## PDF points
| # | Do |
|---|---|
| 52 | Mobile number field: one field with +91 inside (global Input field, Type=Phone number), one border, no double edge or overlap. Fix in Add mechanic, and anywhere else the same markup is used in your part. |
| 53 | Bike brands label: "Bike brands they repair *" as the label, "Pick all that apply" as a grey helper line, not on the same line in the same style. Same for every field in Add mechanic. |
| 54 | Entry to New mechanic requests: clearly visible on the Mechanics list (row under the filters: icon tile, "New mechanic requests", "2 need action", chevron). |
| 55 | Request cards: arrow on the **right** (Figma 273:213), band in the status colour: blue review, yellow action, green approved, grey rejected, blue duplicate. Status words: Team checking / Needs correction / KYC pending / Added / Rejected / Duplicate. |
| 56 | Active / Lapsing / Churned / Dormant (and No orders yet) show on the list card, profile and menu sheets, the same words and colours everywhere. Part 2 does the brief sheets: write the exact colour mapping in your context file first, as the single source. Active green, Lapsing yellow, Churned red, Dormant grey. |
| 57 | Demo "Weak GPS", "Location off", "Possible duplicate", "Photo fails first" each open Add mechanic **in that state** (message visible, step filled in up to there). |
| 58 | "Submit fails": filled form, clear message "Couldn't send. Your details are saved. Check your network and try again.", Try again button. |
| 76 | "All mechanics" list and its filter must not lag: render in pages (about 20, more on scroll), no re-render of the whole list on each change. |
| 101 | Text wrapping on all cards; names up to 2 lines, owner · pin distance on one line. |
| 104 | Remove the three-dot menu from mechanic cards in the **Mechanics list** (it only had Open profile); tapping the card opens the profile. Also remove its sheet and the demo state "Card menu: call, visit, order, profile" if nothing else uses it. Choose mechanic: also no menu. Cards on Home / Beat plan keep theirs. |

## Match Figma (271:2)
- Mechanic card 271:90: photo 40 with medal, Heading M name, owner · pin distance, soft tags, three facts with light dividers, AI band (blue to cream).
- Profile card 273:32 (photo 56, divider, address and ID rows with icons), Quick action tiles, Opportunity card, Customer stage 288:77 (tag, 5 bars, "01/05", Next: …), Orders summary, Visits and follow-ups (This month / Last visit / Follow-up, Add follow-up special button), What they buy bars, Mechanic details 312:257 (photo on top, Details rows 12 px, Report wrong location), Offer card, Added mechanic summary.
- Choose mechanic (used by Part 4): Figma `figma/order-choose-mechanic.png`: search + Mechanic card with facts Mechanic ID / Last order / Avg order; you build the card, owner and pin on one line.
- Figma itself: "Approved" → "Added", "Under review" → "Team checking" in 273:213 so it matches the agreed flow; remove the three dots on the list card variants Band=Off / On (keep the other bands).
