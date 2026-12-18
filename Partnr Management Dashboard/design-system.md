# Partnr dashboards · Design system

**Source: the Figma file "Partnr design system" (key `1jwi4fhnbSyFFFRXgbTuOF`), read on 8 Dec 2026.**
This is the only design-system document. Every value below was read from Figma: its variables, text styles, effect styles, components and the notes on each page. Nothing here comes from older markdown. If Figma changes, regenerate this file from Figma; never edit values here by hand.

It applies to both dashboards (CM and VP). The archive pages in Figma ("Archive · A to I", first version) are history and are not part of the system.

Where a Figma component and its page note disagree, both are listed under **Open questions in Figma** at the end. Until you decide, the component (the thing people copy) wins.

---

## 1. Colour

Two layers. **Primitives** are the raw palette: 9 hues, each with a 10 (lightest) to 100 (darkest) ramp. **Semantic tokens** give each colour a job and point at a primitive. Components and screens use semantic tokens only, never a primitive directly. Figma holds 126 primitive and 83 semantic variables.

### 1.1 Primitives

| Step | Neutral | Navy | Blue | Green | Orange | Red | Purple | Peach | Yellow |
|---|---|---|---|---|---|---|---|---|---|
| 10 | #f6f7f9 | #eef3fd | #f3f6fb | #f1faf5 | #fef8f1 | #fef6f5 | #f7f3fe | #fff8f1 | #fffbea |
| 20 | #e8ebf1 | #dce6fa | #e8edf5 | #e3f4ea | #fdf1e3 | #fdecea | #ece3fc | #fdeedd | #fdf3c8 |
| 30 | #e1e3e8 | #c9d6f2 | #c9d6f2 | #bae2cd | #fadabc | #f7cac6 | #d8c7f7 | #fadfc1 | #f8e59c |
| 40 | #c3cad6 | #9bb3e5 | #9db7ec | #8fd0b0 | #f5c294 | #eea9a3 | #c5abf2 | #f7cfa5 | #f3d76a |
| 50 | #a3acc4 | #6f8fd6 | #6c8dd2 | #5cb88e | #efa266 | #e3827a | #a788ea | #f2ba88 | #eac64e |
| 60 | #8a93a8 | #4c6fb9 | #3d63b8 | #2fa36b | #e8833a | #d9443a | #8b63e0 | #eda56b | #e0b52a |
| 70 | #687083 | #2a4f9c | #32549e | #1f8e59 | #c56e22 | #c0322a | #724cc8 | #d0854b | #bc971e |
| 80 | #4a5672 | #163a7f | #284685 | #0b7a47 | #a35a00 | #982720 | #5a35b0 | #b4652a | #9a7a12 |
| 90 | #33405e | #112b61 | #1e376c | #075b35 | #784200 | #721c16 | #412589 | #86491b | #71590c |
| 100 | #14224a | #0b1d45 | #152a55 | #043d23 | #4f2b00 | #4e110d | #2a1563 | #5a2e0c | #4a3a06 |

What each hue is for: Neutral is text, surfaces and borders. Navy is brand, selected and links. Blue is data (the measure in charts). Green is success. Orange is warning. Red is danger. Purple and Peach are AI. Yellow is the yellow cohort. Base: White #ffffff, Black #000000.

### 1.2 Semantic tokens

| Token | Points at | Used for |
|---|---|---|
| **Text** | | |
| color/text/ink | Neutral/100 #14224a | Titles, values, names, KPI numbers |
| color/text/ink-2 | Neutral/90 #33405e | Sentences, AI text, descriptions |
| color/text/muted | Neutral/70 #687083 | Meta lines, labels, captions |
| color/text/inverse | White | Text on dark fills (primary and danger buttons) |
| color/text/disabled | Neutral/50 #a3acc4 | Disabled labels, values, placeholders |
| color/text/link | Navy/80 #163a7f | Links, View All, selected tab and menu text |
| **Icon** | | |
| color/icon/default | Neutral/80 #4a5672 | Icons in buttons, sidebar, toolbars |
| color/icon/muted | Neutral/60 #8a93a8 | Chevrons, search and clear icons |
| color/icon/inverse | White | Icons on dark fills |
| **Surface** | | |
| color/bg/canvas | Neutral/10 #f6f7f9 | Page canvas |
| color/bg/card | White | Cards, pills, buttons, tooltip, toast |
| color/bg/subtle | Neutral/10 #f6f7f9 | Hover rows, tiles, fact tiles, open group headers |
| color/bg/hover | Neutral/20 #e8ebf1 | Hover on ghost buttons, skeleton shapes |
| color/bg/disabled | Neutral/20 #e8ebf1 | Disabled buttons and fields |
| color/bg/inverse | Neutral/100 #14224a | Dark surfaces (rare) |
| color/bg/overlay | Neutral/100 at 40% | Scrim behind pop-ups and drawers |
| **Border** | | |
| color/border/card | Neutral/20 #e8ebf1 | Cards, pop-up sections, tooltips, toasts |
| color/border/control | Neutral/30 #e1e3e8 | Buttons, inputs, dropdowns |
| color/border/pill | Neutral/30 #e1e3e8 | The one pill |
| color/border/strong | Neutral/40 #c3cad6 | Hover border on controls, checkbox and radio rings |
| color/border/focus | Navy/50 #6f8fd6 | Keyboard focus ring and open fields (2px, outside) |
| **Selected** | | |
| color/select/navy | Navy/80 #163a7f | Selected, you, today, links. Never "big" in charts |
| color/select/tint | Navy/10 #eef3fd | Selected item fill (tabs, toggles, sidebar, options) |
| color/select/ring | Navy/30 #c9d6f2 | Selected item 1px ring; checked checkbox and radio fill |
| **States** | | |
| color/state/success-text / fill / tint / dot | Green 80 / 50 / 20 / 60 | Words: On pace, Met, Completed, Paid, Gate open |
| color/state/warning-text / fill / tint / dot | Orange 80 / 50 / 20 / 60 | Words: Slightly behind, Due soon, Pending, High |
| color/state/danger-text / fill / tint / dot | Red 70 / 50 / 20 / 60 | Words: Behind, At risk, Missed, Overdue, Critical |
| color/state/neutral-text / fill / tint / dot | Neutral 80 / 30 / 20 / 50 | Words: Not started, Draft, Scheduled, Upcoming, Low |
| **Data** | | |
| color/data/primary | Blue/60 #3d63b8 | The measure in every chart and plain progress bar |
| color/data/second | Blue/40 #9db7ec | Second series or last period |
| color/data/ramp-2 | Blue/30 #c9d6f2 | Magnitude ramp, step 2 |
| color/data/track | Blue/20 #e8edf5 | Remaining, ramp step 1 |
| color/data/target-line | Neutral/60 #8a93a8 | Dashed target line on line charts |
| color/data/target-column | Neutral/20 #e8ebf1 | Target column in target vs achieved |
| **Cohort** (dots only; cohort colours appear nowhere else) | | |
| color/cohort/green · blue · yellow · orange · no-target | Green/60 · Navy/50 · Yellow/50 · Orange/60 · Neutral/50 | |
| **AI** | | |
| color/ai/purple | Purple/60 #8b63e0 | AI border and sparkle |
| color/ai/fill-start → fill-end | Purple/20 #ece3fc → Peach/20 #fdeedd | AI fill, left to right |

---

## 2. Typography

**Inter for all words. Geist for all numbers, with tabular figures.** There are 35 text styles in Figma, and nothing is set by hand. Colour comes from the text tokens.

| Style | Font · size / line height · tracking | Job |
|---|---|---|
| Display/L | Inter Semi Bold · 32/40 · −1% | Hero greeting, empty-page headline |
| Display/M | Inter Semi Bold · 30/34.5 · −3% | Page title |
| Heading/H1 | Inter Semi Bold · 24/32 | Large pop-up and drawer titles, report title |
| Heading/H2 | Inter Semi Bold · 20/28 | Pop-up title, section heading on long pages |
| **Heading/H3** | **Inter Medium · 18/26 · −1.2%** | **Card, table-card and chart-card titles** |
| Heading/H3 Medium | Inter Medium · 18/23.4 · −1.2% | Same job, tighter line (used inside dense headers) |
| Heading/H4 | Inter Semi Bold · 16/24 | Sub-card and pop-up section titles |
| Heading/H5 | Inter Semi Bold · 14/20 | Names in lists and tables, AI insight title, form labels, tile values |
| Heading/H6 | Inter Semi Bold · 13/18 | Group headers inside dense lists |
| Heading/Pop-up | Inter Semi Bold · 17/24 · −1.5% | Pop-up header title |
| Body/L | Inter Regular · 16/24 | Long-form text, report summary |
| Body/M | Inter Regular · 14/22 | Default sentences, AI text, field text |
| Body/M Medium | Inter Medium · 14/22 | Emphasis inside sentences |
| Body/S | Inter Regular · 13/20 | Dense tables, secondary sentences |
| Body/S Medium | Inter Medium · 13/20 | Dense emphasis |
| Label/L | Inter Medium · 14/20 | Large control labels |
| Label/M | Inter Medium · 13/18 | Dropdown values, filter labels |
| Label/S | Inter Medium · 12/16 | Chips, small controls |
| Label/KPI | Inter Medium · 12/17 · +6% | KPI card label |
| Label/Tile | Inter Medium · 11.5/17 · +6% | Tile label |
| Label/Field | Inter Bold · 12/17 | Form field label |
| Label/Pill | Inter Semi Bold · 11.5/16 | The one pill |
| Label/Nav | Inter Medium · 13.5/20 | Sidebar items and tabs (Semi Bold when active) |
| Label/Overline | Inter Semi Bold · 12/16 · +4% · uppercase | Table header, sidebar group, tile label |
| Caption/M | Inter Regular · 12.5/18 | Second lines, times, helper text, breadcrumb, legend |
| Caption/S | Inter Regular · 11.5/16 | Chart annotations, footnotes |
| Link/M | Inter Semi Bold · 14/22 | Links in text, View All (navy) |
| Link/S | Inter Semi Bold · 13/18 | Small links |
| Button/M | Inter Semi Bold · 13/18.85 · +2% | Buttons 32 and 40 |
| Button/S | Inter Semi Bold · 12/16 | Buttons 28 |
| Number/XL | Geist SemiBold · 36/44 · −1% | Hero number, gauge centre |
| Number/L | Geist SemiBold · 30/33 · −2.5% | KPI value |
| Number/M | Geist SemiBold · 18/24 | Stat tiles, fact tiles, summary counts |
| Number/S | Geist Medium · 14/20 | Table and list values |
| Number/XS | Geist Medium · 12/16 | Axis and data labels (muted) |

The unit (K, L, Cr) and the "/ total" part sit one step down, in Muted.

**Type rules (Figma)**
- Sentence case everywhere, except Label/Overline (table headers, sidebar groups, tile labels).
- Subtexts are one line and **never start with a number**. AI text says why, in at most 3 lines.
- One style per job: a card title is always Heading/H3, a name in a table is always Heading/H5, a second line is always Caption/M.
- Numbers are always in Geist. Never mix Inter digits into KPI values or tables.
- No text below 11.5px.

---

## 3. Spacing and layout

A 4-based scale: 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48 (64 and 80 are for documentation only).

| Token | Value | Job |
|---|---|---|
| Space/2 | 2 | Sidebar items, split-bar gaps |
| Space/4 · spacing/xs | 4 | Icon to text in tight places |
| Space/6 · spacing/inline | 6 | Pill dot to word |
| Space/8 · spacing/sm | 8 | Between controls in a toolbar |
| Space/12 | 12 | Tile padding and tile gaps; control side padding |
| Space/16 · spacing/card-gap | 16 | Between cards; title to content |
| **Space/20 · spacing/card** | **20** | **Card padding, all four sides** |
| Space/24 · spacing/section | 24 | Between page sections |
| Space/32 · spacing/page | 32 | Page padding |
| Space/40 | 40 | Large pop-up padding |
| Space/48 | 48 | Empty-state breathing room |

**Page layout:** sidebar 256 (collapsed rail 64), top bar 56, page padding 32, content on a 12-column grid with 16 gutters, sections 24 apart. Designed at 1440 wide. Cards reflow to 2 columns under 1280 and to 1 column under 900.

**Spacing rules (Figma)**
- Every card, table card, AI card, attention card and pop-up section has **20 on all four sides**. No card has different top and bottom padding.
- Tiles inside cards: 12 on all sides, 12 apart.
- Title to content inside a card: 16. Between cards: 16. Between page sections: 24.
- Tables: rows 18 top and bottom, 20 between columns, header 12. Max two items per cell.
- Needs your attention: summary strip and table 16 apart, 20 to every card edge.
- Sidebar: items 36 tall, 2 apart; group label 16 above and 8 below. Rail: 40px buttons, 4 apart.
- The primary action sits just left of the filters on the filter row.

---

## 4. Radius and elevation

Flat by default: surfaces sit on the canvas with a 1px border and no shadow. Shadows only lift things that float above the page.

| Radius | Value | Used on |
|---|---|---|
| None | 0 | Table cells, full-bleed areas |
| XS | 2 | Bars, columns, progress |
| SM | 4 | Checkbox, small chips |
| MD | 6 | The pill, segment buttons |
| **LG** | **8** | **Cards, buttons, inputs, menus, tooltips** |
| XL | 12 | Pop-ups and drawers (see §9 for the pop-up note) |
| Full | full | Avatars, dots, toggles |

| Elevation | Value | Used on |
|---|---|---|
| 0 Flat | No shadow, 1px card border | Cards, table cards, tiles, page surfaces |
| 1 Floating | 0 6 18, ink at 10% | Tooltip, toast, dropdown menu, popover |
| 2 Overlay | 0 16 40, ink at 16%, over a 40% ink scrim | Pop-ups and drawers |

Focus: 2px ring outside, color/border/focus. **No left strokes or coloured edges on cards and rows, ever.**

---

## 5. Iconography

One outline set: 1.6 stroke, round caps, drawn on 16 (scaled to 20 in the rail and chips). Icons take the icon tokens and turn navy inside a selected item. An icon always comes with a label or a tooltip. Icon chips: 28 (KPI cards) or 32 (attention strips), 8 corners, light navy fill with a navy icon. Feedback uses the state tint with the state icon. Icons in tables and toolbars sit in 32px icon buttons.

---

## 6. Components

### 6.1 Buttons and links
All radius 8, Button/M 13/600, disabled at 45% opacity. **One Primary per view.**

| Type | M · 32 | S · 28 | L · 40 | Toolbar · 36 |
|---|---|---|---|---|
| Primary | Dark radial gradient, #5a5e68 border, soft shadow, white text; padding 0 12, gap 6 | White, #c9d6f2 border, navy text; padding 0 10 | Padding 0 16 | As M, 36 tall |
| Secondary | Light radial gradient, #e1e3e8 border | As Primary S | | As M, 36 tall |
| Ghost | Navy text; hover #eef3fd, pressed #dce6fa | As Primary S | | As M, 36 tall |
| Danger | Red gradient, #b5372f border | White, #f1c7c0 border | | As M, 36 tall |
| Icon button | 32 × 32, secondary style | | | |

States: Default, Hover, Pressed, Disabled, Loading (spinner inside).

**Toolbar · 36** (Figma Button, Size=Toolbar, added 8 Dec 2026): any button in the page header row beside the 36px filter dropdowns and segmented period control, so the row has one height on every page.

**Usage:** the page's one primary action sits just left of the filters. In pop-up footers, secondary actions go left of the primary, with no Cancel when the × closes it. Inside AI cards, buttons are Secondary (white). Table and card actions are Ghost or icon buttons. Whole rows and cards open their item, so there are no View buttons.

### 6.2 Form controls
Fields are 40 tall in forms and 32 in toolbars. The label sits above (Heading/H5) and the helper or error below (Caption/M). One column, 480 wide in pop-ups. Selected states use the light navy tint; nothing is filled dark.
- **Text field / Textarea:** Default, Hover, Focus (2px focus ring), Filled, Error (red border, red helper that says how to fix it), Disabled.
- **Select:** opens the dropdown menu; muted chevron.
- **Search:** toolbar search, 240 × 32, at the right end of the toolbar. Clear (×) appears once there is text.
- **Checkbox:** checked = light blue fill with a navy tick; mixed = navy dash. **Radio** likewise.
- **Toggle:** for settings that apply at once. On = primary blue track.
- **Option card:** choices in pop-ups. Selected = light navy tint, 1px ring, navy title. Never a dark fill.
- **Date field + Calendar:** single date or a range ("21 to 30 Nov"). In a range, the ends are filled in ink, the days between in light navy, and today is outlined in the focus colour.
- **Number field:** right-aligned Geist, unit in the label, helper gives a sensible range.
- **File upload:** dashed drop area, progress while uploading, green when done, with remove.

### 6.3 Dropdowns and menus
- **Filter dropdown:** reads "Label Value" in one 36px control, radius 10, 1px #e6e9ef. "City" is 12.5/600 muted, "All" is 12.5/600 ink, then a chevron. Applied: light navy with the value in navy.
- **Menu:** floats (Elevation 1). Options are 32px, hover in subtle grey, the selected option in light navy with a tick. Search appears for 8 or more options; Clear and Apply for multi-select.
- **Segmented control:** a white track 36 tall with 12 corners, 3px inset and 2px gaps. Segments are 28 tall with 9 corners, 13 Medium #3a4256. Selected: #edf2fc with #1d4590 Semi Bold.
- **Context menu (⋯):** actions with icons, with a divider before destructive ones, which are in danger text.
- **Popover:** a small floating panel anchored to a control: title, 1–3 lines, optional link. Closes on outside click.

### 6.4 Pills, badges and tags
- **Pill (status, gate, category):** 22 tall, 6 corners, padding 0 8, 6px dot, 6 dot-to-word, Label/Pill 11.5/600, in the state text colour.
  - Success: fill #f6fdf9, border #bfe5cf, dot #3fa274, word #0b7a47.
  - Warning: fill #fffaf2, border #f5dcb0, dot #e08a3c, word #a35a00.
  - Danger and Neutral follow the same pattern with their state colours.
  - Success words: On pace, Ahead, Met, Target met, Completed, Approved, Paid, Confirmed, Gate open, Active, Checked in.
  - Warning words: Slightly behind, Behind pace, Due soon, Pending, Pending approval, Provisional, On hold, Gate at risk, High.
  - Danger words: Behind, At risk, Missed, Missed target, Overdue, Rejected, Absent, Locked, Failed, Critical.
  - Neutral words: Not started, Draft, Scheduled, Upcoming, Too early, No data, Closed, On demand, On leave, Medium, Low.
- **Cohort tag:** the same pill, white with a #e1e3e8 border, the dot in the cohort colour and the word in ink.
- **Count badge:** 22 tall, full radius, Geist Bold 12. Danger for things that need the CM today, Neutral otherwise, Selected on the active tab. In the collapsed rail a count becomes a red dot.
- **Chip:** a removable selection, 28 tall, radius 8, #f6f7f9 fill, #e8ebf1 border, Label/S, × icon.
- **Delta:** change against the comparison period, coloured by whether it is good, not by direction. Geist SemiBold 14 with the arrow: good #12a150, bad #c0322a.
- **Priority pill (the standard for priority):** tinted, no dot, Inter Medium 12. Critical: fill #fffbfa, border #fecdca, word #b42318. High: fill #fffaf2, border #f5dcb0, word #a35a00.

### 6.5 Avatars and people
Round photos, or initials on light navy when there is no photo. In SE lists the ring shows the cohort colour. A person cell is always photo, name (Heading/H5) and one Caption line (store, or cohort · store). Avatar stacks for groups.

### 6.6 Navigation
- **Sidebar item:** 38 tall (selected 40), radius 8 (selected 12), 13.5 Regular #1f2533 with a #4b5263 icon. Selected is light navy with navy Medium text. Count pill on the right.
- **Rail item (collapsed):** 40 × 40, 4 apart, radius 10. Counts become a red dot; the name shows in a light tooltip.
- **Tab:** 13.5 Medium muted when off, Semi Bold ink when on, with a 2px ink underline, 4 apart. The count pill is a coral gradient when it needs the CM today, light-navy otherwise.
- **Breadcrumbs:** only above a page title when you are inside an item.
- **Top bar:** 56 tall, white with a hairline under it. Global search (left, 360), data freshness ("Updated 15:50" with refresh), then icon buttons with a red count on notifications.
- **Profile menu (Switch view):** opens from the photo at the bottom of the sidebar. Current view ticked in navy; Log out in danger text.
- **Notifications:** a 380 panel (Elevation 1). Unread items have a navy dot and a light tint. Mark all as read at the top, View All at the bottom.
- Selected is always light navy with navy text: never a dark fill, never a left stroke.

### 6.7 Cards
White, 8 corners, 1px card border (#e8ebf1), no shadow, **20 padding on all four sides**, title to content 16. A card never sits inside another card; tiles inside cards use the canvas grey instead.

- **Section card:** the container for every block. Heading/H3 title, optional actions on the right (View All in Link/S navy with a chevron, a dropdown, icon buttons), then the content. Vertical auto-layout, padding 20/20/20/20, gap 16.
- **KPI card** (the Overview card, used everywhere). Vertical, **padding 20 all sides, gap 8**, radius 8, white, 1px #e8ebf1.
  - Row 1: label (Inter Medium 12, muted) on the left; 34px icon chip (#eef2fa, 10 corners, navy 16 icon) on the right.
  - Row 2: value in Geist SemiBold 30 ink, then "/ total" in Geist Medium 15 muted, gap 4.
  - Row 3 (the foot, gap 6): "68%" (Geist SemiBold 14 ink), "of target" (Inter Regular 13 muted), then the delta (Geist SemiBold 14, green or red).
  - Kinds: **Default**; **With bar**, which adds the pace bar (8 tall, radius 4, #edf1f7 track, 2px ink "expected by now" tick, used on Targets); **No target**, with value and change only.
  - The KPI foot is a figure line ("68% of target" + change). It is the one place a line under a value may start with a number; every other subtext must not.
- **Stat tile:** goes inside cards. See Open questions for its padding and fill. The tile holds an Overline/label, a Number/M value (component: Geist 26 with "/ 50" in 15 muted), and one Caption line. Tones: Neutral, Success, Warning, Danger.
- **Fact tile:** in pop-ups and drawers. Caption over Number/M.
- **Item card:** for drives, campaigns, schemes and nudges. One pill that names the state, one Caption line, the number against its target, one bar, two money facts. No buttons: the whole card opens the item. States: On pace, Behind pace, Pending approval, Target met, Missed target.
- **Chart card:** a section card holding one chart. Title, optional period control on the right, the chart, then the legend below with markers that copy the marks.

### 6.8 Tables
A table always lives in a **table card**: title and tools on one row (search, filters, view toggle, download on the right), the table full width below, never a card inside a card. Table card padding is 20/20/0/20, gap 16, with pagination at the foot (padding 12 16).
- **Header cell:** rounded grey header (#f7f8fb) in Label/Overline (Inter Semi Bold 12, muted), padding 10 20. Numbers are right-aligned. Sortable columns show a faint arrow; the sorted column is ink with its direction.
- **Cell:** padding 18 top and bottom, 20 between columns, max two items per cell. Second lines in Caption/M. Dates as "N days ago".
- **Row:** hover subtle grey, selected light navy (with the bulk bar showing). A 1px line between rows, **none after the last**.
- **Bulk action bar:** appears above the header when rows are selected. Light navy fill, #c9d6f2 border, radius 8, padding 8 16. Count on the left, actions on the right, then Clear.
- Whole rows open their item; actions are icons or Ghost buttons. Totals sit in a footer under a 1px ink rule.

### 6.9 Lists and timeline
Lists are lighter than tables: one item per row, a 1px line between rows and none after the last, the value or state on the right.
- **List row:** person or item, one Caption line, value or pill on the right.
- **Ranked row:** five or more items compared on one measure, largest first. Ranks 1–3 in ink, the rest muted. Replaces the podium.
- **Timeline item:** state dot, thin rail, Heading/H5 event, Caption time. Sits in a pop-up sub-card.
- **Collapsible group:** groups by period. The newest is open; the header shows the period, when it was ready and the count, with Download all.

### 6.10 Feedback
Say what happened and what to do next, in one line. All light: white or the state tint, never dark boxes.
- **Toast:** bottom right, 4 seconds, one line, optional action link. White with a coloured state chip.
- **Alert banner:** at the top of the page or card while a condition holds. State tint, no border, no left stroke. Title, one line, optional action.
- **Inline message:** next to a field or number. A dot and one Caption line in the state text colour.
- **Empty state:** centred in the card. Icon chip, Heading/H5, one Caption line; the primary action only when there is something to do.
- **Skeleton:** grey shapes in the layout of the real content. No spinners on whole pages.
- **Spinner:** inside buttons (Loading) and small areas only.

### 6.11 Overlays
- **Tooltip:** light: white, 1px border, Elevation 1, a Caption label over a Heading value. Never the dark box.
- **Pop-up:** 20 corners, the app's soft navy shadow. Header padding 18/20/12 with a Heading/Pop-up (17/600) title and a round grey ×. Footer 12/20 with a hairline. Widths: 480 (confirm, short forms), 720–784 (forms, details), 1040 (documents, wide tables). Body sections sit in sub-cards. Secondary actions go left of the one primary.
- **Drawer:** 640 wide from the right edge, full height, 12 corners on the left, 18/500 title. Same header and footer as pop-ups; fact tiles, then sections.
- **Report document pop-up:** a report opens as its document (what the PDF looks like):
  - a 1040 pop-up;
  - a header line: period · geography · generated;
  - one summary paragraph;
  - plain print tables with thin rules, with status as a coloured word;
  - a footer with Download Excel and Download PDF.
- **Scrim:** ink at 40%.
- **Morning and evening review:** 720 pop-ups that open once a day from a prompt on Overview, and again from a button there. Not in the sidebar.

### 6.12 Charts and infographics
One job, one chart. Primary blue is the measure; state colours appear only when a chart judges against a pace or target. Flat fills, 2px corners, 8px bars, 2px lines. The target is a 2px ink tick on bars, a dashed line on lines, a grey column on columns. The legend sits below, with markers that copy the marks. Tooltips are light. Every chart has an empty and a loading state.

| Question | Chart |
|---|---|
| How far along against target or pace? | Bullet bar (bar + 2px ink "expected by now" tick) |
| How much is done (no judgement)? | Plain progress bar: primary blue, 8px, 2px corners |
| A score out of 100? | Tick gauge (the only semicircle) |
| What is a headline total made of (2–4 parts)? | Donut, total in the centre, legend below with values |
| Parts of a total inside a row or card? | Split bar with key (all states or all blues, 2px gaps) |
| How do 5+ items compare? | Ranked bar list, largest first |
| How did each day or week go? | Column chart (primary, 2px top corners, ≤ 28 wide) |
| Did each week meet its own target? | Target vs achieved (grey target column behind, achieved in its state, no hatching) |
| Where is the month heading? | Line chart (cumulative, 2px primary with a 12% area, dashed target, light comparison line) or area chart |
| How does each group split by state? | Stacked columns (counts per state, total above) |
| How many drop off at each step? | Funnel (stepped primary bars, share of the step before on the right) |
| Who sits where on two measures? | Bubble matrix |
| Short trend of one number? | Sparkline (primary line, dashed last period, "now" dot) |
| How did an SE's day unfold? | Day playback bar |
| What moved GMV from last month to this? | Waterfall |
| Which days were strong or weak? | Calendar heatmap |
| Strong or weak by place × metric? | Heatmap table: Danger tint below −2%, white within ±2%, Success tint above +2% |
| Where on the map? | Map with the 4-step blue legend |

### 6.13 AI
AI content always has the AI fill (purple to peach) and the sparkle, so it is never mistaken for data.
- **AI card:** AI fill, 1px #8b63e0 border, radius 8, padding 16, gap 16. A sparkle and title (Inter Semi Bold 15). The insights sit in white inner cards (92% white, #e8ebf1 border, padding 16, gap 6), two side by side, 12 apart. Each insight has:
  - a Heading that names the finding;
  - one Body line that says why (at most 3 lines, usually 2, not number-led);
  - one white Secondary button.
  - At most two insights per card; the rest go behind View All.
- **AI strip:** one row, AI fill, 1px purple border, radius 8, padding 12 16, gap 10. Sparkle, one Body/M sentence in ink-2, one Secondary button.
- **AI line:** a purple sparkle with one Body/S line in ink-2, gap 6.
- **KPI AI note:** AI fill, radius 8, padding 10 12, gap 8. Sparkle with a Caption/M line in ink-2.
- **Writing rules:**
  - The heading names the finding in plain words; the line says why.
  - At most 3 lines, usually 2. Never starts with a number.
  - One action per insight: a white Secondary button named for what it opens.
  - No "Why" label.

### 6.14 Module components
- **Checklist card (Visits & Calls):** the goals an SE should cover and how often they were met. State dot, step name, a count and one reason line, worst first.
- **Conversation list and thread (Communications):**
  - inbox on the left: person, last message, time, unread count; selected in light navy;
  - thread on the right: their messages on light grey, yours on light navy, calls and nudges as small cards in the flow.
- **Map with side panel (Customers, Beat, Team):**
  - district shades from the 4-step blue ramp and primary bubbles;
  - the selected area outlined in navy;
  - legend under the map;
  - a 320 side panel listing what is selected.
- **Heatmap table (Products):** place × metric, each cell a heatmap cell.

---

## 7. Patterns

- **Page header and filters:** every page opens the same way.
  - Left: breadcrumbs (only inside an item) and the title in Display/M.
  - Right, first row: the period control, when the page has one.
  - Right, second row: the page's one primary action, just left of the filters (City, Dark store).
  - Tabs sit under the header with a hairline.
- **Needs your attention:** the first block on every module, holding only what needs the manager, most urgent first.
  - **G1 (list)** when items are few and varied; **G2 (summary strip + table)** when they share columns.
  - Coral wash from the top-left, 20 padding on all sides, title Heading/H3.
  - In G2, the summary strip (white, bordered, radius 8, cells padded 12 16) and the table (header #f6f7f9 padded 12 16, rows 16) sit 16 apart.
  - No line after the last row; 8 rows at most, with View All.
- **Reports:** Weekly reports, then Monthly reports. Each section has the title on the left and search at the right end, and one collapsible group per week or month, newest open. A report opens as its document. Generate report is the page's primary action.
- **Empty, loading and error:** every card and page has all three.
  - Empty says why and offers the next step.
  - Loading shows skeletons in the shape of the content.
  - Error is a banner that says what is affected and until when, with Retry, while the last good data stays on show.

---

## 8. Content rules (from Figma, kept with the system)
- Sentence case everywhere except Overline labels.
- Subtexts are one line and never start with a number. The KPI foot ("68% of target" + change) is a figure line, not a subtext.
- AI says why, in at most 3 lines, never number-led, with one action.
- Max two items per table cell; dates as "N days ago".
- No line after the last row of any list or table.
- No left strokes or coloured edges, ever.
- A card never sits inside a card; a table always sits in a table card.

---

## 9. Open questions in Figma (component and page note disagree)

Until you decide, the component wins in code.

| # | Where | Page note says | Component is | Used in code |
|---|---|---|---|---|
| Q1 | Heading/H3 | Typography page: Inter **Semi Bold** 18/26 | Text style and Section card: Inter **Medium** 18/26 | Medium (also your 24 Nov call: 18/500) |
| Q2 | Stat tile | Cards page: canvas grey, **12** padding | Component: white, 1px #e3e7ef border, padding **14 16**, gap 6, value Geist 26 | Component |
| Q3 | Tile padding | Spacing page: tiles 12 on all sides | Stat tile component 14 16 | Component for stat tiles; 12 for other tiles |
| Q4 | Pop-up corners | Radius page: XL **12** for pop-ups and drawers | Overlays page: pop-ups **20** corners; drawers 12 on the left | 20 pop-ups, 12 drawers |
| Q5 | Sidebar item height | Spacing page: items **36** tall | Navigation page: **38** (selected 40) | 38/40 |
| Q6 | AI card padding | Spacing page: every AI card 20 on all sides | AI card component: padding **16** | Component |
| Q7 | KPI icon chip | Icon page: chip **28**, 8 corners | KPI card: chip **34**, 10 corners | 34 |
| Q8 | Progress bar fill | Charts rule: "**Flat** fills" | Progress bar component (41:24): **gradient** state fills (green #a3dcc0→#5cb88e, amber #f9cfa6→#efa266, red #f3bcb6→#e3827a) | Component (8 Dec, Beat plans KPI cards) |
