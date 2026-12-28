# New screen checklist

Go through this before you call any CM dashboard screen done. Every "no" is a fix. Details are in DESIGN_SYSTEM.md (section numbers in brackets).

## Structure
- [ ] Side nav 272 + top bar 60 + main area with 24 side padding and 40 at the bottom (§6).
- [ ] One page title (24/36 500) with one grey sentence 6 under it; 28 above the title, 24 from the subtitle to the first section; header controls centred on the title block (§6).
- [ ] Header controls in order: filter chips → period segmented control → pipe → buttons, 8 apart (§6).
- [ ] Breadcrumb shown only if the page was opened from another page (§7.12).
- [ ] Every section title is 16 (Heading M), inside a card or above a group of cards, with 16 under it when it is above cards (§3, §6).
- [ ] Cards 16 apart, side by side and down the page; 24 under the page header, tabs and page filters; cards in a row the same height, with head rows the same height (§6).

## Cards and tables
- [ ] Every block is a section card: 16 padding, 8 radius, `#e8ebf1` outline, **no shadow**; KPI cards the same (§7.5).
- [ ] No card inside a card; no coloured left stripes.
- [ ] Tables sit in a card, end to end, pale-blue header, left aligned, rows 16 above and below, **no line after the last row**, no Export button (§7.6).
- [ ] Every list, table and chart has an empty state that says what to do next (§7.13).

## Controls
- [ ] At most one Primary button in the view, and it's last (§7.1).
- [ ] 40 controls in headers, forms and footers; 32 buttons in rows, card heads, top bar and AI strips; segmented controls and top-bar icon buttons always 40 (§7.1).
- [ ] Tabs only for sub-pages; segmented control for period or view, in a card on its own line under the title row; filter chips read "City: All" or "City: 2 selected" (§7.3).
- [ ] Every picked filter option shows as a chip on the line under the filters, followed by Clear all; the line wraps (§7.3).
- [ ] Pop-ups: 400 / 560 / 800 / 1040 wide, radius 20, × to close, **no Cancel** (Log out included), main action last (§7.9).
- [ ] Side sheets: 640 (880 only for a table that does not fit), square corners, everything in the body in a section with a title + bordered card, nothing loose (§7.9).
- [ ] With a pop-up or side sheet open, the page behind doesn't scroll (§7.9).
- [ ] Required fields have a red `*`; errors show a red border plus a reason under the field (§7.2).

## Type and colour
- [ ] Only tokens: no raw hex, px font sizes or shadows in the screen's CSS (§1).
- [ ] Words in Poppins; every number in Geist, count badges included; no third font (§3).
- [ ] Only sizes 12, 14, 16, 20, 24 for words; weights 400, 500 and 600 only (§3).
- [ ] Second lines `#4b5563`; subtitle, captions and "/ target" `#6b7280` (§4).
- [ ] Hover `#f4f8ff`, selected `#eef3fd`, links and selected text `#2450a3` (§4).
- [ ] No old navy (`#14224a`, `#111a33`, `#687083`, `#6b7385`, `#8a91a1`) and no Inter; use palette greys by role (§10).
- [ ] Status shown as a tag word from the status map: fill in tables, line + dot elsewhere (§4, §7.4).
- [ ] Green, yellow and red used only for things judged against a target (§7.7).
- [ ] "At risk" is yellow, amounts included; red only for what's already lost or missed (§4).
- [ ] Cohort colours are the same in tags, dots and rings (§4).
- [ ] Every icon has stroke 1.9; destructive buttons are flat red (§7.1, §8).
- [ ] AI content on the AI fill with the sparkle; reason in at most 3 lines; one button per insight (§7.8).

## Copy
- [ ] Sentence case everywhere (§9).
- [ ] No subtext starts with a number (§9).
- [ ] Money as ₹66.7 L / ₹1.86 Cr / ₹61.7 K; "vs Oct"; "N days ago" (§8).
- [ ] Buttons are verbs; attention rows say "Review"; no View buttons, the row itself opens the detail (§9).
- [ ] Only SE, CM and VP roles; dark store → city → cluster (§9).
- [ ] Demo data only: no real names, numbers or personal details (§8).

## Behaviour
- [ ] Icon-only buttons have an `aria-label` (§8).
- [ ] A toast confirms each action (past tense) (§7.11).
- [ ] Checked at 1440, 1100 and 820 wide: pairs stack at ≤ 1100, nav slides in at ≤ 820 (§5).
- [ ] Nothing used that's listed under Open questions (loading, focus ring, tooltip…) without a decision (§14).
