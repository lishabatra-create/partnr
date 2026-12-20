# Partnr SE app: improvement round, 20 Dec. Rules for every part chat

Goal: the designer wants this done **once**, with no back and forth. Every numbered point fixed, and every screen in your part matching Figma (the final design).
Folder (outside the repo, private: never copy it into the repo, the app folder is public once published):
- `pdf-pages/pNN.png`: the designer's PDF pages with screenshots. `figma/*.png`: every Figma component as of 20 Dec 14:10. `app-before/*.png`: the app before this round.
- Your brief: `part-N.md`. Read only this file, your brief, `Partnr Sales (App)/context/README.md` and your `context/part-N-*.md`.

## Order of truth
1. Designer's PDF point and the decisions in your brief. 2. Figma now (inspect the node for exact values; pictures for a quick look; transparent pictures show black, that's not a colour). 3. Context notes. Where Figma and a PDF point clash, do the PDF point and report it.
The PDF was written on an older build: some points are already fixed. Check each one on the running app; "already fixed" needs a screenshot you looked at.

## Editing the shared index.html (5 chats work at the same time)
- Only through `python3 /Users/unthinkable-mac/.t3/projects/partnr-improvements-20dec/safe-edit.py` (`layer style|script fixNNN file`, `swap old new`, `drop`). Never Edit/Write/sed index.html, never git checkout/stash/reset/commit/push.
- Use layer ids in your range only. Prefer CSS + small swaps in the bundle over new MutationObservers; any observer must be scoped, debounced and must not write when nothing changed (lag is a complaint: 76, 77).
- Scope selectors to your own screens. Don't touch another part's screens or layers. After every save check there are no console errors on Home.
- The shared layer **fix80–fix99 belongs to the Overall Context chat**, which is doing: section headings with faded lines everywhere (98, 103), asterisk gap (100), pop-ups centred in the phone (15), base padding of `.sdm` pop-ups (lost since fix100), status/label tag look (sentence case, soft colours), disabled button look. Don't do these; just check them at the end on your screens and report misses.

## Design rules
- Use the global components' look (README table). Corner 8 small / 12 big cards; no circular icon holders (allowed: mechanic photos, medals/coins, round 52 pop-up close). Icon holders = Icon tile. Spacing 4/8/12/16/20/24/32. Poppins text styles only. Colours from the variables.
- Every pop-up that can be dismissed: round 52 close, 32 below the card (no x in the corner). Pop-ups that must be answered have none.
- Text wrapping (101): names and titles use the full width and wrap whole words, max 2 lines, never cut with "…" where it loses meaning; chips, buttons and tags never wrap.
- Copy: short, plain English for a field sales person. Write "CM", never ASM. Made-up data only.
- Demo list (`#/demo`): each state must open exactly the screen and state its label says. No duplicates, no labels nobody understands.
- If a fix needs a state that Figma doesn't have, add it as a variant to your own Figma page (reuse globals, never edit the Components page 22:3) and log it in `context/globals-log.md`. Figma file zwOlzvbAPeDidw5jR1G0fX.

## Checking (save tokens)
- Work in one pass: read the code once, build everything, then check. Capture with `tools/capture.mjs` (port 5174 is already served) and put pictures in your scratchpad. Combine them: `<scratchpad>/…` contact sheets of 5–6 screens, not one picture at a time.
- Check at 390×844, and at 360×740 for overflow. Tap through each flow once, not only the demo state.
- For each point compare the app with the Figma picture. Fix until it matches. Don't start subagents.

## When done
- Update your `context/part-N-*.md` (short), then finish with one message: a table `# | what changed | status (fixed / already fixed / needs designer)`, then "Figma match" (component: matched / differs because…), then questions. No pictures in the message, paths only. Save a before/after contact sheet path for the designer.
- Don't ask the designer anything mid-way. Pick the sensible option, build it, and list it.

## Browser runs
Run every capture through `python3 /Users/unthinkable-mac/.t3/projects/partnr-improvements-20dec/browser-slot.py node "<app>/tools/capture.mjs" <out> <spec.json>` (5 slots for all chats). Performance numbers: `browser-slot.py --alone …`. Put many states in one spec instead of many runs. Don't leave browsers or servers running.

## Designer decisions, 20 Dec (final)
- 51: **Remove incoming and missed calls** completely: screens, Call back flow, home cards, notifications and demo states. The app only handles calls the SE makes. (Part 2: call screens, beat plan, demo states. Part 1: any missed-call card, nudge or notification on Home and Notifications.) Point 50 then applies to normal calls only.
- 10: Second half leave from 1:30 pm: Home shows the **leave card only**, like a full-day leave, with check out on the card. (Part 5)
- 84: Raise a query: the form opens over the current page; after sending, Your queries opens with the new one on top. (Part 5)
- 97: No separate notification for the SE's answer; the CM's original message shows "You answered: …". (Part 1)

## Update 15:10
- `browser-slot.py` now has 5 slots; timing runs (`--alone`) stop the others while they measure.
- Shared layer fix80 is done and checked: headings with lines, pop-ups centred and 350 wide, padding, round close, asterisk, disabled button. Don't override it. Headings hidden by older layers stay hidden.
- **When everything is finished and checked, write your final report to `reports/part-N.md`** (same table as your last message, plus the contact-sheet paths). Write it only once, at the very end: the Overall Context chat starts its final check when all five files exist.
