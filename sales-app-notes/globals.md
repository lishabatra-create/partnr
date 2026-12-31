# Global components (and what the old "Overall Context" chat knew)
Read `rules.md`, then this page. App layers: fix80 (headings, pop-ups, round close, asterisk), fix81 (buttons, chips, fields, menu text, page colours), fix82 (designer list of 20 Dec, all areas), fix83 (photo field: one size, 96, in every state; waiting for review in Figma 523:773), fix84 (all global components matched to Figma), fix85 (Manager app, see manager.md), fix86 (page titles, AI gradient, no lifecycle tags), fix87 (section spacing, pop-up spacing, day states, dropdowns, targets pop-up), fix91 (pop-up spacing), next free fix93–fix99.
**Owns:** Figma Components page 22:3, the colour variables and text styles, and the shared look of these in the app. Module cards and screens belong to the five area chats. A change here shows on every screen, so check one screen per area, not all.

## Globals in Figma (file `zwOlzvbAPeDidw5jR1G0fX`)
Button 57:98 · Special button 68:19 · Icon button 97:52 · Icon button (outline) 97:62 · Call control 97:75 · Unique icon button 97:96 (round pop-up close 477:2622) · Input field 130:758 · Stepper 131:98 · Segment 187:238, Segmented control 187:290 · Status tag 213:166 · Label 213:177 · Count badge 213:186 · Unique tag 213:216 · Cohort tag 213:235 · Tag on dark 213:241 · Tier medal 213:256 · Map pin 223:81 · Filter chip 230:196 · Radio option 240:187 · Pack picker 250:466 · Details row 449:254 · Icon tile 450:1841 · Partnr mark 474:1326 · Tooltip 815:450 (31 Dec: `brand/blue` #2450A3, white Body S 12/16, padding 8 and 12, corner 8, pointer 8 x 4, 4 above the info icon; opens on tap, one at a time). Icons are `Icon/...`.

## How the designer wants it
- Add a variant to the existing component, never a new look-alike or a wrapper that can't be edited.
- Every text uses a text style, every colour a variable. Icon holders use Icon button (outline), not Icon tile.
- Form fields are always the full Input field with its own label, error and helper.
- Keep existing IDs and variant names, so placed copies stay linked.

## Figma traps already hit
- Setting an icon swap to the icon it already has turns it black: place a fresh copy instead.
- Cloned variants lose the icon-swap link and icon colour: set both again.
- Binding a colour variable resets see-through fills to solid: set the opacity again (on-dark track 14%, tag 12%, back button 14%).
- After changing a size, check that nothing overlaps on the page.

## State, 20 Dec
- Checkpoint 1f55f5a saved, not published. The app opens without errors.
- Every component on page 22:3 was measured against the app on all 247 demo states and matched (fix84). Cohort tag is final (designer, 20 Dec): colour at 14%, 6px dot, ink text. Different on purpose: gold gate lock, call screen Recording tag, scheme corner tags.
- Figma still has the old Mechanic card Band=Follow-up 450:1846 (unused) and an empty duplicate frame 466:3516 on Notifications. Delete only if the designer says so.

- Card shadow (20 Dec) = Figma Shadow/Card, one value `--sh-card` in `ps-tokens`; change it there only. Coloured cards (nudge, AI, tip, streak backing, targets) keep their own shadow.

- Page titles (designer, 20 Dec, later than the 14/16 note in beat-plan.md): Heading M 16/20 SemiBold on every page, both apps, and in Figma Screen header 553:388. Layer fix86.
- AI gradient = Figma style "AI graident", in the app `var(--ai-grad) center/100% 100% no-repeat`. Use it for AI cards; don't type the colours.
- Mechanic tags (designer, 21 Dec, replaces the 20 Dec rule): Active (green), Inactive (red, no order 60+ days = Win back), No orders yet (grey), KYC done, KYC pending; same in SE and Manager apps. No Lapsing, Churned or Dormant.

- fix87 (designer, 20 Dec): **section spacing is 40 above a section title, 24 below (fix89), on every page**. A carousel keeps 6 or 20 of its own below, so the title after it gets 34 or 20. New pages follow it.
- fix87: pop-ups with an icon on top: 24 top, 16 sides; icon 48, 12, title, 4, text, 16, content, 16, button. Buttons 8 apart. fix91 (designer, 21 Dec): location, short visit, order, voice, Visit saved and Mechanic added pop-ups now follow it too, in the app and Figma. Celebration pop-ups keep their own layout. Every pop-up heading is Heading M 16/20 (designer, 21 Dec).
- fix87: one dropdown everywhere, `window.SE38Dd` (`multi`, `max`). It opens over the page, never pushes it down. No sheets for picking.
- fix87: demo menu groups with the same heading are merged (`mrg87`).

## To do
Nothing open from the designer.

- 21 Dec (designer): cash on delivery only, no payment picker; no incoming or missed calls; Leaderboard My Cluster and India only; Quick wins and Close today's gap removed from the code; lifecycle demo states removed; no "Your CM checks every return" note; Help = CM, VP Sales, HR; demo module 15 is "Profile"; Reply to a CM message opens a reply box in the same pop-up (fix88js), never a chat.
- fix88: search bars corner radius 8 (Figma 258:238), 21 Dec.
- fix89: section title to content gap 24 (padding-bottom 8 on .pj-label, .ds-head, .section-head, .pf3-head, .pj-ogroup), 21 Dec.
- fix90 (designer, 21 Dec): one card shadow everywhere, Figma 246:695 = 0 0 8 rgba(17,19,24,.06), visit cards too (coloured AI cards, pop-ups and nudges keep theirs); leave cards and Sign out corner 8; link rows 14/16 padding. Figma sizes: Button Normal 48 / Small 40, Segmented Normal 48 / Small 44; both are valid, check Size before calling a mismatch.
- fix92 (designer, 22 Dec): ONE corner, 8, for every card, button, chip, input, toast and pop-up; bottom sheets 8 at the top. Only exceptions: phone system pop-up (Android look), map, Manager bottom bar, small Fits tag. Only weights 400/500/600 (streak numbers were 700). Figma: no size 13 text, use 12. Tech: Chrome breaks above about 120 repeated #root, and very long comma lists in one rule stop working past a point; write one short rule per class.
