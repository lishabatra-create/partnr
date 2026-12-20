# Partnr Sales app: shared context for every part chat

Read this first, then your part's file (`part-N-*.md`). Keep answers short; the designer is not a developer (see `/AGENTS.md`).

## The work is split into 5 parts, one chat each
| Part | Owns (app + Figma) | File | App layer ids |
|---|---|---|---|
| 1 | Home, Notifications & nudges, login/onboarding | `part-1-home-notifications.md` | fix100–fix119 |
| 2 | Beat plan & the visit flow | `part-2-beat-plan-visits.md` | fix120–fix139 |
| 3 | Mechanics | `part-3-mechanics.md` | fix140–fix159 |
| 4 | Orders: place order, order history, returns, battery | `part-4-orders.md` | fix160–fix179 |
| 5 | Earnings, Targets, Profile (incl. Leave, Requests, Help) | `part-5-earnings-targets-profile.md` | fix180–fix199 |

A part chat owns everything for its screens: design, flows, copy, demo states, Figma components and the app code. Don't edit another part's screens or Figma pages; if a change touches another part, tell the designer which chat should do it.

## People and product facts (from /AGENTS.md "Design baseline")
- 3 levels only: VP, CM (Cluster Manager), SPOC = SE (Sales Executive, uses this app). No ASM or other levels. Geography: dark store → city → cluster.
- The SE applies for leave in the app; the CM approves in the manager dashboard. CM reassigns customers. AI makes the beat plan and updates it itself; CM has nudges and a focus day only.
- Exception: the designer explicitly asked for a "National Head" contact in Profile → Help (18 Dec). Keep it.
- Demo data only (the live site is public): made-up names and numbers.

## The app (code)
- One file: `Partnr Sales (App)/index.html` = compiled React bundle + layers `<style id="fixNN">` / `<script id="fixNNjs">` that patch the DOM (MutationObserver pattern, see fix70js/fix79js). Add your change as a **new layer with an id from your range**, inserted just before the first `</body>`. Small, unique string replacements in the bundle are OK when a layer can't do it; keep each one unique and note it in your part file.
- Several chats edit this same file. Always re-read the exact spot right before editing, edit with exact-string replacement (never rewrite the whole file), and never touch another part's layers.
- Preview: `node "Partnr Sales (App)/tools/serve.js" 5174` → http://localhost:5174, phone size 390×844. If port 5174 is busy another chat is already serving it; just use it.
- Skip login: localStorage `partnr-se-app-v1` = `{"auth":{"loggedIn":true,"onboarded":true}}` and `se-tut-home|mechanics|orders|visit|beat|calls` = `1`.
- Demo states: `#/demo` → "All states" lists every state by label.
- Screenshots: `node "Partnr Sales (App)/tools/capture.mjs" <outdir> <spec.json>` (headless Chrome). Spec items: `{name, state:"demo label", nth, hash:"#/route", clicks:["button text"], eval, scroll, full, text, wait}`. Put output in your session scratchpad, not the repo.
- App design rules: the 15–17 Dec layers (Sparsh's Figma components, Poppins) and `/HANDOFF-partnr-sales-app.md`. The dashboard's design-system.md does not apply here.

## Saving and publishing (git)
- Everyone works in the same folder on `main`. Commit ("save a checkpoint") only when the designer asks. Because all parts share `index.html`, run `git diff` first: if it contains other parts' layer ids, tell the designer their unfinished work would be saved/published too, and ask before going ahead.
- Push ("publish") only when the designer says so; pushing to `main` updates both live sites in about a minute. Then check https://partnr-sales-app.vercel.app.
- Never force-push, never reset pushed work, never commit secrets.

## Figma
- File: "Partnr Sales" `zwOlzvbAPeDidw5jR1G0fX` (https://www.figma.com/design/zwOlzvbAPeDidw5jR1G0fX). Load the figma-use skill (and figma-generate-library for components) before any `use_figma` call; run Figma edits one at a time, never in parallel.
- Pages: Foundations 0:1, **Components 22:3 (globals)**, Archive 382:1888, Home 221:2, Profile 2:2, Typography rules 7:25, Mechanics 271:2, Order history 274:2, Earnings 277:2, Targets 314:2, Leave 386:2, Beat plan flow 389:2, Beat plan 399:2, Notifications 401:2, Place order 408:2.
- Text styles (Poppins): Display XL 52 (Earnings hero total only), Display L 40, Display S 24, Heading L 20, Heading M 16, Heading S 14 Medium, Body M 14, Body M strong 14 Medium, Body S 12, Body S strong 12 Medium, Paragraph 12, Action M 14 Medium, Action S 12 SemiBold, Exception/Beat plan title 20, Exception/Brand badge 12.

### Global components (Components page 22:3): always use these
| Component | Set id | Variants / properties |
|---|---|---|
| Button | 57:98 | Primary / Secondary / Link / Link (Caps) × Normal / Small × Default / Disabled. Label, Left/Right icon + icon swaps |
| Special button | 68:19 | Add follow-up, Swap, Fits 5 bikes, Skip, Sign out |
| Icon button | 97:52 | Normal 40 / Small 32 / X-Small × Default / Muted (no background). Icon swap |
| Icon button (outline) | 97:62 | Colour Default (white) / Red / Green × Normal 48 / Small 36 (rounded square with border). Icon swap, colour follows |
| Unique icon button | 97:96 | **Close (pop-up) 477:2622: the only cross for pop-ups and nudges, 32 under the card**, Close (green outline), Back (on dark), Targets (header), Close (outline on dark), Call (blue round) |
| Input field | 130:758 | Types: Text, Phone, OTP, Search, Description, Dropdown (+ multi-select), Date, Rating (Default/Filled), Upload field (Filled = photo + Retake). Label, Mandatory, Optional, Helper, Error are properties: use them, never hand-made labels or hints |
| Stepper | 131:98 | |
| Segment / Segmented control | 187:238 / 187:290 | Control: Type Default/**Delivery** × Size × Background × Segments 2–4 |
| Status tag | 213:166 | Green, Yellow, Red, Blue, Grey. Label |
| Label | 213:177 | Neutral, Blue, Green, Yellow. Label |
| Count badge | 213:186 | |
| Unique tag | 213:216 | Recording, Gate open, Gate locked, Suggest this instead, Offer on picture, Late, Today, Nudge reason, Visit goal (edit the text layer) |
| Filter chip | 230:196 | Default, Selected. Label |
| Radio option | 240:187 | |
| Pack picker | 250:466 | Default, Selected. Save tag, Pack, Old price, Price (edit in the right panel) |
| Icon tile | 450:1841 | Non-tappable icon square. Colour Blue/Green/Yellow/Red/Grey × Size Large 56/Normal 44/Small 36/X-Small 28. Icon swap |
| Partnr mark | 474:1326 | The Partnr logo mark, blue on transparent. Keep it square; 20 px in push notifications |
| Details row | 449:254 | Divider On / Off. Label Body S 12 grey left, value Body S strong 12 right (wraps). Last row in a card: Divider Off. For details lists in Profile, Orders, Mechanics |
| Cohort tag | 213:235 | (on Components page, Tags frame) |
Icons are components named `Icon/...` (e.g. x 83:33, chevron-right 83:15, truck 187:200).

### Figma rules from the designer (18 Dec, must follow)
1. Reuse globals. If something exists, **add a variant to the existing component**; never wrap a global inside a new local component (the designer can't edit wrapped variants). A new local component only for cards truly unique to a module.
2. Reuse module cards from Home / Mechanics / Orders as variants instead of new look-alikes (e.g. Visit card now has State Done/Moved; Mechanic card has Band Visit goal/Reactivation goal; calls use Home Call card).
3. Corner radius: 12 big cards, 8 small cards, never more. No circular icon holders or buttons (mechanic photo avatars can stay round as on Home).
   **Exception (designer, 18 Dec):** the round close button under a pop-up (52 px, Figma radius 28, white-blue gradient, X) stays round. Use it for Start your day, leave, nudges and every other pop-up. Pop-up cards themselves are corner 12 in the app too (Part 1 did `.sdm` and `.evp` in fix100).
4. Every tappable icon is a global Icon button / outline / unique icon button. No hand-placed icons as buttons.
5. Spacing on 4/8/12/16/20/24/32 (2, 6 allowed); card padding 16. Every text layer uses a text style. Heading L centred in pop-ups, left in cards; Body S for secondary lines. Learn from the Home and Profile pages.
6. Adding a variant to a global changes a shared component: append a line to `context/globals-log.md` (date, part, what) and keep existing variant names working.
7. **Icon tile 450:1841 (global, 18 Dec)**: every non-tappable icon square (pop-up top icon, notification row icon, empty state, list row icon) must be an Icon tile instance. Colour Blue / Green / Yellow / Red / Grey × Size Large 56 / Normal 44 / Small 36 / X-Small 28; swap the icon with the `Icon` property (colour follows automatically). Each part swaps its own hand-made icon squares for it.
8. Colours come only from the colour variables (Color collection: text/*, bg/*, tag/*, border/*, icon/*, brand/*); text only from text styles. No raw hex in any component.

### Who owns the global components
The **Global components chat** (the original setup chat) owns the Components page 22:3, the colour variables and the text styles. Part chats don't create or restyle globals; if a part needs a new global, a new variant on one, or a new style/variable, tell the designer to ask the Global components chat. Module cards that other parts reuse (Visit card, Call card, Mechanic card) stay with their owning part; log variants in `globals-log.md`.

## Open design decisions (ask the designer, don't guess)
- Part-specific ones are listed in each part file.

## Client change list (18 Dec 2026)
Source: client-call summary (APP/DASH ids). All 15 agreed SE-app items are built (commit 0715f58). Not needed: ticket owner and resolution time. No change: onboarding, Fair Work Day, duty/location, iOS, mechanic discovery, complaints, focus day, customer banners, beat-plan adherence, nudges inbox, mechanic profile, manager app.
