# fix79: leave copy and the 8:50 am rule, Profile Leave and Location reports, Earnings weekly and extra schemes, Help contacts

Deliverables: `fix79.html` (layer, goes before the first `</body>`), `fix79-replacements.json` (19 replacements, each checked to occur exactly once in the original `index.html`, applied in order), `fix79-shots/` (before-* and after-* at 390 px wide). No console errors come from the layer. The only warnings are the existing `[demo]` and `[flows]` ones.

The layer needs the replacements, and the replacements need the layer: the bundle hooks call `window.SE79`, and each one falls back to the old behaviour if `window.SE79` is missing.

## 1. Leave: Figma copy and the 8:50 am rule

**Copy (all from leave-figma-copy.md)**
- Home status card, written in the DAYS table (replacement):
  - Applied today: "You have applied for leave today." / "…You can change the leave until 8:50 am today." with **Edit** and **Cancel leave**.
  - Future date: "You have applied for leave on 26 Oct, 2026." / "…until 25 Oct, 8:50 am." This card now also shows **Edit** and **Cancel leave**; before, they were hidden because the day had started.
  - Approved: "You are on leave today." / "Your leave has been approved by Amit Joshi. Enjoy your day."
  - Rejected: "Leave rejected" / "Two sales executives are already off today." with a **Start your day** button.
  - First half, before and after 1:30 pm. After 1:30 pm the card has the **Start your day** button.
  - Second half, morning and the 1:30 pm variant.
  - Weekly off.
- The leave card under "No plan today" on Home (the "Full day leave" state) uses the same Figma titles and bodies.
- The first-half row on a not-started Home now reads "You are on leave for the first half." / "Start your day after 1:30 pm.", and its button says "Start your day" instead of "Start day".
- Already matched Figma, so unchanged: the Apply for leave pop-up, the Select a date pop-up, and the "Leave rejected by your CM" note.
- Kept although the Figma copy doesn't mention them: the pop-up subtitle "Your CM will review your request.", the edit pop-up title "Change your leave" and its button "Save changes".

**Rule**
- Same-day leave can be edited or cancelled until 8:50 am on the leave day. After that, **Edit** and **Cancel leave** disappear and the body ends at "The request has been sent for approval."
- For a future date the cut-off follows the Figma copy: 8:50 am on the day before.
- How "no applying for today after 8:50 am" is shown, in the Apply for leave pop-up:
  - The date opens on tomorrow, without the "Today," prefix.
  - In the Select a date calendar, today is greyed out, struck through and can't be tapped.
  - A note under the calendar says: "Leave for today can only be applied until 8:50 am."
  - This is done with small bundle edits to the pop-up (`Kv`) and the calendar (`Gv`).
- The rule uses the demo clock. It is 10:05 am in most states, so the leave-today demo states now set the clock to 8:20 am. Those are "Apply for leave", "Leave applied for today", "Edit leave…" and the "Full day leave" chip.
- A future leave sent from the pop-up is now saved, and it shows on the Profile Leave screen. Before, it only showed a toast.

**Where to see it (#/demo → 3. Starting the day & attendance)**
- Apply for leave, at 8:20 am: today can be picked.
- **New:** "Apply for leave after 8:50 am: today is locked" opens the calendar.
- Leave applied for today, at 8:20 am, with Edit and Cancel.
- **New:** "Leave applied for today · after 8:50 am": no buttons.
- Leave rejected by your CM.
- Edit leave…
- Kinds of day: On leave, First half leave (morning and after 1:30 pm), Second half leave (morning and 1:30 pm), Weekly off, Leave on a future date.
- Attendance: Full day leave, First half leave.

## 2. Earnings (#/targets, Earnings tab)

- All 5 existing schemes are weekly: Order incentive, Partnr brand sales, Total sales, Order target and New customers. Every one reads "this week".
- Their heading "Schemes" is now "Weekly schemes", with the line "Your regular incentives. Paid every week."
- A new **Extra schemes** section sits right after the weekly schemes, on the Today and This week tabs. It has the line "Daily bonuses on top of your regular weekly pay. Each one runs only on its date." and 2 demo cards in the scheme card look:
  - First order bonus, "Today only · Thu, 22 Oct": "₹50 extra on every first order today", earned today ₹50.
  - Engine oil day, "Fri, 23 Oct": "Starts tomorrow".
- The extra cards carry a date chip, and they can't be tapped because there is no detail page for them.
- The hero numbers are unchanged. Extra-scheme money is **not** added to the hero total; see open questions.

## 3. Help and support (#/profile → Help and support)

- Only 3 contacts remain:
  - Amit Joshi (CM), +91 98110 00000 (the existing number).
  - Vikram Sethi (National Head), +91 98110 00001.
  - Neha Kapoor (HR), +91 98110 00002.
- The names and numbers are made up. The 4 team lines are removed. This is one replacement in the contacts array.
- No other support-contact list exists in the app.

## 4. Coordinator additions

**Profile → Leave**
- A new row at the top of Profile → Requests opens a full-screen Leave page. It uses the app's top bar, cards, list rows and pills.
- An intro line states the 8:50 am rules.
- **Apply for leave** opens the existing pop-up straight on the leave step. This uses a new demo-store value, `lv23: 2`.
- **Upcoming** lists today's leave from the app state, plus future leave from the demo list. The 26 Oct leave is always there.
  - Each leave shows a pill: "Waiting for approval", "Approved" or "Rejected".
  - Each leave uses the Figma title and body.
  - A rejected leave shows "Leave rejected by your CM" and the CM's note in quotes.
  - Edit and Cancel leave appear only until the cut-off. Cancel uses the existing "Cancel this leave?" approval pop-up. Edit opens the pop-up filled in, including for a future date.
- **Past leave** has 4 demo rows; the rejected one shows the CM's note.
- Demo states, under 3 → Apply for leave:
  - "Profile: Leave screen"
  - "Profile: Leave screen, leave applied for today"

**Profile → Location reports**
- A new row in Requests opens a list of 4 demo garages. Each shows its area, the date it was reported, and a pill: "Sent to your CM", "Location fixed" (with "Fixed by Amit Joshi on …") or "Not changed" (with Amit Joshi's short reason).
- Demo state: 15. Profile & settings → **Location reports → "Location reports in Profile"**.

## Open questions and notes

- **Future-date cut-off.** The Figma copy says "until 25 Oct, 8:50 am" for a 26 Oct leave, so a future leave locks at 8:50 am the day before. That means leave applied after 8:50 am for tomorrow can't be changed at all. The brief's rule says "until 8:50 am on the leave day". Please confirm which one is right; it is one line in `SE79.deadline`.
- **Leave applied today, after 8:50 am.** Figma has no copy for this. I used the first sentence only: "The request has been sent for approval."
- **"National Head".** This was used as requested, but the design baseline says there is no level other than VP, CM and SPOC. Consider "VP Sales" instead if the client means the VP.
- **Extra-scheme money is not in the Today or This week hero totals.** The scheme logic wasn't touched. Should today's ₹50 count in the "Today" hero?
- **Hidden row subtitles.** Profile request rows hide subtitles through an existing CSS rule, so the new rows' subtitles ("1 waiting for approval") don't show. That matches the other rows.
- **Card highlight.** The first card in any scheme list gets the gold highlight and star from existing CSS, so "First order bonus" is highlighted too.
- **Stored leave.** Future leaves are kept in localStorage `se79-leaves`. They are reset to the single 26 Oct demo leave every time a demo state is opened.
- **Two leave sources.** Real today's leave still lives in the app state (`state.leave`). Future leave lives in the layer's list, because putting a future date in `state.leave` would make other screens treat today as leave.
