# Communications: analysis and proposal (20 Nov 2026)

Scope: `#/comms`, which covers the Messages and Calls tabs, plus the header Messages drawer (`js/mod-comms.js`). Nothing here has been built yet.

## 1. What the page is for

The CM works from the office and has up to 50 SEs. Communications is where they keep in touch with those SEs one to one. On this page the CM asks three questions, in this order:

1. **Who is waiting on me?** This covers unanswered SE messages and missed calls I haven't returned.
2. **What did we agree, and is it done?** These are the commitments from calls, with who owns each and when it is due.
3. **Who haven't I spoken to?** These are SEs with no contact in 7 days, especially those behind on the 4 KPIs.

Everything else (chat history, recordings, transcripts) is reference material that the CM opens when needed.

## 2. What is wrong today

| # | Problem | Evidence |
|---|---|---|
| 1 | **The page doesn't show exceptions first.** The exception strip (`exStrip()`: unanswered > 2 h, missed calls not returned, overdue commitments, not contacted 7 days) exists but is never rendered. The only way to reach exceptions is through the "Show" dropdown. | mod-comms.js:229, never called |
| 2 | **The list is mostly empty rows.** 48 SEs are listed but only 4 have any history, so 44 rows say "No messages yet". | browser check |
| 3 | **The right side is empty on arrival.** "Select a conversation" takes up two thirds of the screen. | chats() |
| 4 | **The AI summary squeezes the thread.** The card sits above the thread and expands in place, which pushes messages into a small scroll box. Its follow-up line is cut off ("Pitch Partnr 20W40 at every visit this week · Ankit · due…"). | sumCard() |
| 5 | **Commitments are stored in two places.** Call next steps go to `D.cmTasks` and follow-ups go to `D.tasks`. So "overdue" can differ between Communications, Nudges and the SE page. | field-ops audit 17 Nov |
| 6 | **There are three different unread totals.** The header badge, the Messages tab count and the sidebar badge each count something different. | audit 17 Nov |
| 7 | **The Calls tab has its own one-off layout.** It is a hand-built list rather than the shared table. The filter sits on the right in the header, but the counts are text, and rows repeat "no recording / no AI summary". | callLog() |
| 8 | **The rows are noisy.** Each list row has 3 lines (name, store · city, preview) and gives no reason it is near the top. | listRow() |
| 9 | **Chat and nudge have no clear division.** Free-text chat sits beside a separate Nudges module. Nothing tells the CM when to message and when to nudge, and the page has no "Nudge" action. | audit 17 Nov |
| 10 | **Leftovers from the prototype.** It still has demo actions (`cmDemoIn`, `cmDemoMsg`). About 170 lines of CSS are injected from JS through `P.css(...)` instead of living in a CSS file. The AI headings use purple outside the AI surface. | mod-comms.js:512, 516–759 |

## 3. Proposed structure

**Header row:** the title, then the City and Dark store filters, all on one line as today.

**A. Four exception KPIs.** Each card is clickable and filters the list.
- Waiting on you: SEs whose last message is unanswered for more than 2 h, shown as x / 50
- Missed calls to return
- Overdue commitments, from a single list that merges D.tasks and D.cmTasks
- Not contacted in 7 days, with "behind on KPIs" in red as the subtext

**B. Workspace with three columns.** It is always filled, never empty.
- **Left: the inbox, grouped.** It has three groups: *Needs you* (exceptions), *Recent* and *No conversation yet*. The last group is collapsed to a single line with a count, such as "41 SEs", and opens to the list.
  - Each row has two lines: the name with the time, and the preview.
  - Exception rows also carry one reason pill, such as "Waiting 3 h" or "Missed call 09:42".
  - Store and city move into the conversation header.
- **Middle: the thread.** It has day separators, with calls, voice notes and nudges inline as today.
  - Header actions are **Call** (primary) and **Nudge** (secondary). Nudge opens the existing nudge flow, so chat and nudge sit together.
  - Short quick replies sit above the composer, for example "Call me when free", "Share stock update" and "Good work today". These cut typing and keep messages consistent.
- **Right: the context rail.** This replaces the in-thread AI card.
  - It covers **Today**: attendance and current activity, plan progress, and the 4 KPIs against target.
  - It lists **Open commitments**, with owner, due date, Mark done, and overdue items in red.
  - It shows the **last call summary** and a link to the recording and transcript.
  - It ends with **one AI suggestion** and its action, for example "Ask about Partnr 20W40 stock; 2 customers waiting".
- **On arrival** the first "Needs you" conversation opens automatically, so the page is never empty.

**C. Calls tab.**
- It moves to the shared table (`P.table`) with these columns: SE, type (pill with dot), time, duration, and recording / AI summary. Each row has a Call back button.
- Missed calls that haven't been returned stay pinned at the top.
- The filters are dropdowns on the right, and the table uses the shared pagination.

**D. Housekeeping.**
- Use one commitments source.
- Use one unread rule: unread SE messages plus missed calls not returned, applied to the header, tab and sidebar alike.
- Move the CSS into a `css/comms.css` file and remove the demo actions.
- Follow the design-system AI style: gradient with 8px corners, and no purple text outside it.

## 4. What it won't do

These follow the client's 12 Nov decisions:
- no broadcasts (bulk messages belong in Nudges);
- no manual beat-plan inserts;
- no leave handling.
