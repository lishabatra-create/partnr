# New chat context: Global components + Manager app (Partnr Sales app)

Paste this into a new chat, or say "read sales-app-notes/new-chat-context.md".

## Who and how
- The user is a designer, not a developer. Use plain words, show pictures, ask only design questions.
- This chat covers **global components** of the Sales (SE) app and the **Manager app** (`#/manager`).
- Read `AGENTS.md`, `sales-app-notes/rules.md` and `sales-app-notes/globals.md` (plus `home.md` / `beat-plan.md` when a change touches those). Nothing else in that folder.

## The app file
- One compiled file: `Partnr Sales (App)/index.html` (~3.4 MB). Add changes as numbered layers, don't rewrite old ones.
- Edit only through `sales-app-notes/tools/edit.py`:
  - `python3 sales-app-notes/tools/edit.py swap "<old>" "<new>"`
  - `python3 sales-app-notes/tools/edit.py layer style|script <id> <file>`
  - It takes the lock `sales-app-notes/tools/.lock`. Other chats edit the same file at the same time (Earnings chat uses fix181 and up), so always use the lock.
- This chat's layers: up to **fix87** used. **Next free: fix90 to fix99.**
- fix87 CSS selectors use 94× `#root` (third pass 120× `#root`) to win over older layers.
- `fix52js` auto-adjusts font sizes but leaves CSS-set 14/500, 12/500 and 16/600 alone.

## Preview
- `node "Partnr Sales (App)/tools/serve.js" 5174` (run in background) → http://localhost:5174, check at 390×844. Manager app: `#/manager`.

## Design rules now in force (from the 20 Dec round)
- Section spacing on every page: **40 above a section title, 24 below (fix89)**.
- Pop-ups: body padding 24/16/16, icon gap 12, text gap 4, buttons 16 above; "Not now" link under the button.
- One dropdown everywhere: overlaps the page, opens upwards if no room, closes on outside tap; multi-select supports a maximum (top bike models: max 3).
- Targets pop-up shows only the targets that changed; Focus day uses the same pop-up style and flies into the targets icon (no banner).
- Visit saved / Location report sent: "Go to next visit" full width, then Navigate + Back to beat plan 50-50; heading 16 SemiBold left aligned (Figma 496:842).
- Nudge title 16/20 SemiBold. Week strip gap 8. Opportunities map 280 tall.
- Selfie rejected: title "Selfie rejected by your CM", blurred plan below, no tags.
- No check-in without internet: "No internet" pop-up instead of the offline card.
- Card text: leave cards, "More about earnings" rows, "Targets not set" use Body M strong; plan-changed rows Body S strong.
- Repeated demo-menu headings are merged (`mrg87`). Demo states are regrouped, never removed.
- Pop-ups keep the round 52px close under the card; card corners 12. One AI gradient on every AI card. Page titles Heading M.
- Wording: CM (never ASM), no "area" level, no long dashes in app copy, made-up demo data only.

## Figma
- File `zwOlzvbAPeDidw5jR1G0fX`. Reuse global components (buttons, tags, chips, segments); never hand-build them.
- Text style ids: Body S strong `S:3155ae23398c15c9a4c06455c57e59ddfd4ed5bc,`, Body M strong `S:cab777aa4662e3015cb2a180da1f0dcdbefbafa6,`, Heading M `S:b5e28acafc2608d7f47460f21f916a914138d4e0,`.
- Updated on 20 Dec: 400:159, 400:164 (Body S strong), 496:842 (Visit saved buttons).

## Status at hand-over (21 Dec)
- Live: everything up to commit `5a54e4a`.
- **Built and checked but not saved or published:** the full 20 Dec round (27 points, fix87). Files changed: `index.html`, `globals.md`, `home.md`, `beat-plan.md` (this chat) and `earnings-profile.md` + fix181 bits in `index.html` (Earnings chat).
- Check run: all 279 demo states open with no errors; section gaps measured 40/16 (known exceptions: Campaigns dark panel, Self-placed orders after a carousel, Visit saved heading 20/8 per Figma).

## Waiting on the designer
1. Publish? Best after the Earnings chat finishes, since it edits the same file and its changes would go live too.
2. Should managers still be able to check in offline? (Left as is for now.)

## Older open items
- Location permission after sign-in
- Phone frame scaling
- More demo garage photos
- Review of photo field Figma 523:773
- Client question: do managers' own visits show on the dashboard?

## Publishing (only when the designer says so)
- Save a checkpoint with a design-focused message ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, push to `main`, check `gh api repos/lishabatra-create/partnr/commits/main/statuses`, open https://partnr-sales-app.vercel.app and confirm, then share the link.
- No force pushes, no deleting files, no settings changes without asking.
