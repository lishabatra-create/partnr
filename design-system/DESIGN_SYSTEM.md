# CM dashboard design system

The single source of truth for the Partnr **Cluster Manager (CM) dashboard**: a desktop web dashboard that a sales manager uses to run a team of about 50 field sales executives (SEs).

Every value here was measured from the finished prototype as it renders at 1440 × 900, or copied from its final style layer. Nothing is rounded or "improved". Where the prototype contradicted itself, or was changed on purpose, section 13 lists what was decided. What isn't defined yet is in section 14.

## Contents

1. How to use this package
2. Fonts
3. Type styles
4. Colour
5. Spacing, sizes, radius, shadow, layers, motion, breakpoints
6. Layout
7. Components
8. Patterns
9. Copy and tone
10. Rules
11. Common mistakes
12. When something is not covered
13. Decisions
14. Open questions

---

## 1. How to use this package

| File | What it is |
| --- | --- |
| `DESIGN_SYSTEM.md` | This document. Read it before designing or building any screen. |
| `tokens.css` | Every token as a CSS variable, named by job (`--color-text-secondary`, not `--grey-600`). |
| `tokens.json` | The same tokens as JSON (`value`, `type`, `css` name, `description`). |
| `components/base.css` | Reset, text-style classes (`.t-*`, `.n-*`) and the page shell (`.ds-app`, `.ds-main`, `.ds-page`, grids). |
| `components/*.html` | One file per component family: a header comment (what it is, when to use it), the CSS, then example markup for every variant and state. |
| `components/components.css` | All component CSS in one file. Generated, so don't edit it. |
| `reference.html` | One page that renders every token and every component. Open it in a browser. |
| `CHECKLIST.md` | The review checklist for any new screen. |
| `build.py` | Rebuilds `components.css` and `reference.html` after you change tokens or components: `python3 build.py`. |

**To build a screen:** load the fonts, then `tokens.css`, `components/base.css`, `components/components.css`. Copy markup from the component files. Use only `var(--…)` tokens for colour, type, spacing, radius, shadow and motion. If you need a value that has no token, stop and read section 12.

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Poppins:wght@400;500;600&display=swap">
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="components/base.css">
<link rel="stylesheet" href="components/components.css">
```

Class prefix: `ds-`. Modifiers use `--` (`ds-btn--primary`), parts use `__` (`ds-kpi__value`). States use real attributes where one exists: `aria-pressed` (segments), `aria-selected` (tabs, rows, options), `aria-current` (nav item, breadcrumb, menu item), `aria-expanded` (open chip or select), `aria-checked` (switch), `aria-invalid` (field error), `aria-sort` (sorted column), `:disabled`.

---

## 2. Fonts

| Token | Value | Use |
| --- | --- | --- |
| `--font-text` | `Poppins, sans-serif` | **Every word**: titles, labels, body, buttons, tags, table text. Never numbers. |
| `--font-number` | `Geist, sans-serif` | **Every number, no exceptions** (decided 25 Dec): KPI values and targets, big card numbers, table numbers, row values and %, summary counts, ring %, chart values, changes, legend numbers, all count badges. |
| `--font-weight-regular` | `400` | Body, second lines, helper text. |
| `--font-weight-medium` | `500` | Titles, names, labels, buttons, tags, the selected nav item. |
| `--font-weight-semibold` | `600` | Numbers only (KPI values, table numbers, row values, summary counts), keyboard hint, % in a ring. |

Poppins weights 400, 500 and 600 and Geist 400–700 load from Google Fonts. No other font is used. No 700 or 800 on words.

---

## 3. Type styles

Each style is a composite token. Always set both: `font: var(--text-x); letter-spacing: var(--tracking-x);`. Classes with the same names are in `base.css` (`.t-heading-m`, `.n-kpi-l`, …).

### Words (Poppins)

| Token | Weight / size / line | Tracking | Default colour | Where it's used |
| --- | --- | --- | --- | --- |
| `--text-display-l` | 500 24/36 | −0.04em | text-primary | Page title (one per page). |
| `--text-heading-l` | 500 20/28 | −0.02em | text-primary | The date or week between the arrows above a calendar, and numbers and times in large fact tiles (`.ds-facts--lg`, 29 Dec 2026). Not for section titles (28 Dec 2026). |
| `--text-heading-m` | 500 16/20 | −0.01em | text-primary | Every section title, inside a card or above a group of cards; table titles, AI card title, AI insight heading, Needs your attention title, person name in a profile header (tracking 0 there). |
| `--text-popup-title` | 500 16/20 | 0 | text-primary | Pop-up and side-sheet header title. |
| `--text-heading-s` | 500 12/16, UPPERCASE | 0.05em (0.6px) | text-secondary | KPI labels, table headers, side-nav group labels (text-muted there). |
| `--text-body-strong` | 500 14/20 | 0 | text-primary | Names, list item titles, buttons, tabs, menu options, toast message, empty-state title, fact-tile value. |
| `--text-body` | 400 14/20 | 0 | text-primary | Table cells, input text, sentences, nav items (text-secondary), page subtitle (text-muted), confirm pop-up text (text-secondary). |
| `--text-paragraph` | 400 14/22 | 0 | text-secondary | AI reasons and the AI strip message (text-primary there). |
| `--text-small-strong` | 500 12/18 | 0 | text-primary | Field labels, filter chips, tags, segments, status words, side-sheet section titles (text-secondary), menu footer links. |
| `--text-small` | 400 12/18 | −0.01em | text-secondary | Second lines, helper text, pop-up subtitle, legends, captions, details-row labels, "Updated 15:50". Tracking is 0 in table second lines, details rows, fact tiles and the side nav. |
| `--text-action-s` | 500 12/16, UPPERCASE | 0.04em | text-brand | Link caps. Not for View all since 28 Dec 2026. |
| `--text-badge` | 500 12/16 | 0.05em | text-secondary | Count badges on nav items and tabs (Geist: the only number style in this words table). |
| `--text-figure-s` | 600 12/16 | 0 | text-primary | Keyboard hint, avatar initials. |
| `--text-caption-tight` | 400 12/16 | 0 | text-secondary | Sub-line under a name in progress rows ("13 SEs"). |
| `--text-caption-loose` | 400 12/20 | 0 | text-secondary | The place name in an issue cell ("Noida Sector 63"). |

### Numbers

| Token | Weight / size / line | Family | Tracking | Where it's used |
| --- | --- | --- | --- | --- |
| `--number-hero` | 600 32/38 | Geist | −0.01em | Big number in a card, e.g. "3,626" in Field activity. |
| `--number-kpi-l` | 600 26/36 | Geist | −0.02em | Main KPI value. |
| `--number-kpi-m` | 600 24/32 | Geist | −0.02em | Small KPI value; gauge centre. |
| `--number-summary` | 600 20/normal | Geist | 0 | Counts in the Needs your attention summary strip. |
| `--number-tile` | 600 18/24 | Geist | −0.01em | Cohort number tiles. |
| `--number-of` | 500 14/20 | Geist | 0 | "/ 1.86 Cr" beside a KPI value (text-muted; text-secondary in Main and Number cards). |
| `--number-table` | 600 14/20 | Geist | 0 | Numbers in table cells. |
| `--number-row` | 600 14/20 | Geist | 0 | Values and % in progress rows, ranked rows, pace cells. |
| `--number-figure-s` | 600 12/16 | Geist | 0 | % inside a progress ring, numbers printed on split-bar parts. |
| `--number-caption` | 500 12/18 | Geist | 0 | "/ 1,289" in progress rows, units after ranked values, chart axis values. |
| `--number-badge` | 500 12/16 | Geist | 0 | The count on the red top-bar alerts badge . |
| `--number-small` | 500 12/18 | Geist | 0 | Changes (↗ 6%), legend numbers. |

**Type rules**
- **Every number is Geist.** When a number sits in a place styled for words (a fact-tile value, a bold number inside AI text, a count beside a label), add the `.ds-num` class: it switches the font to Geist and keeps the size and weight.
- Only the sizes above: 12, 14, 16, 20, 24 for words; 12, 14, 18, 20, 24, 26, 32 for numbers. No 11, 13, 13.5 or 15.
- Sentence case everywhere except `--text-heading-s` and `--text-action-s`, which are set in uppercase by CSS (write them in sentence case in the markup).
- One page title (Display L) per page.

---

## 4. Colour

All colours are in `tokens.css` with a comment on where each is used. Summary:

### Text and icons
| Token | Value | Role |
| --- | --- | --- |
| `--color-text-primary` | `#111318` | Titles, values, names, body text, input text. |
| `--color-text-secondary` | `#4b5563` | Second lines, labels, KPI labels, table headers, helper text, tabs and nav items that aren't selected. |
| `--color-text-muted` | `#6b7280` | Page subtitle, "/ target", axis labels, side-nav group labels, captions, empty-state line. |
| `--color-text-placeholder` | `#9ca3af` | Placeholders, disabled text, empty-state icon. |
| `--color-text-inverse` | `#ffffff` | Text on primary, danger and brand fills. |
| `--color-text-brand` | `#2450a3` | Links, View all, the selected tab / nav item / option / breadcrumb. |
| `--color-icon-primary` | `#111318` | Icons in buttons, inputs, chips, icon buttons. |
| `--color-icon-secondary` | `#4b5563` | Side-nav icons. |
| `--color-icon-muted` | `#6b7280` | Close ×, collapse button, profile-card chevron, menu icons. |
| `--color-icon-brand` | `#2450a3` | AI sparkle, KPI icon chip, selected nav icon. |

### Surfaces
| Token | Value | Role |
| --- | --- | --- |
| `--color-surface` | `#ffffff` | Cards, inputs, menus, pop-ups, side sheets, toasts. |
| `--color-surface-hover` | `#f4f8ff` | Hover on nav items, table rows, menu items, links. |
| `--color-surface-selected` | `#eef3fd` | Selected nav item, selected table row, applied filter chip, selected menu option, KPI icon chip. |
| `--color-surface-subtle` | `#f1f3f7` | Close button, disabled input, grey tag fill. |
| `--color-surface-tile` | `#f4f8ff` | Fact tiles, table header band, total row. |
| `--color-surface-empty-icon` | `#f6f7fa` | Empty-state icon circle (only use). |
| `--color-avatar-fill` | `#eef2fa` | Initials avatar background. |
| `--color-page` + `--gradient-page` | `#ffffff` + three soft blue radial glows | Page background behind the cards. The column under the top bar carries the glow; the side nav and top bar are white. |

### Lines
| Token | Value | Role |
| --- | --- | --- |
| `--color-border-control` | `#e1e3e8` | Outline of buttons, inputs, chips, icon buttons; chart baseline. |
| `--color-border-control-hover` | `#cfd6e2` | Chip hover, clickable KPI card hover. |
| `--color-border-icon-hover` | `#9ca3af` | Icon-button hover. |
| `--color-border-subtle` | `#e9ecf1` | Dividers, table row lines, pop-up header/footer lines, tab bar line, side-nav edge, menu and toast outline. |
| `--color-border-card` | `#e8ebf1` | Card and KPI card outline, side-sheet left edge, attention summary strip (decided 25 Dec: keep what's shown). |
| `--color-border-selected` | `#c7d6f6` | Applied filter chip outline, blue tag outline. |
| `--color-border-focus` | `#2450a3` | Focused or open input. |
| `--color-divider-pipe` | `#e3e6ed` | The 1 × 20 pipe between page filters and page buttons. |

### Brand and data
| Token | Value | Role |
| --- | --- | --- |
| `--color-brand` | `#2450a3` | Selected states, links, focus, switch on, chart primary. |
| `--color-brand-bright` | `#2f6fe4` | Top of the blue count-badge gradient. |
| `--color-brand-strong` | `#163a7f` | Darkest chart part; initials text. |
| `--color-brand-mid` / `-soft` / `-pale` | `#5b8be0` / `#9fb8ee` / `#c7d6f6` | Chart parts 3, 4, 5. Soft also = past values and the ranked bars after the first. |
| `--color-chart-1…5` | `#163a7f`, `#2450a3`, `#5b8be0`, `#9fb8ee`, `#c7d6f6` | Category order for split bars and stacked columns (darkest first). |
| `--color-chart-other` | `#9ca3af` | The "Others" part. |
| `--color-chart-grid` / `-baseline` / `-target` | `#e9ecf1` / `#e1e3e8` / `#111318` | Grid lines; baseline; dashed target line and "due by now" mark. |
| `--color-track` | `#e9ecf1` | Empty part of bars and rings; grey count badge. |
| `--color-segment-track` | `#f4f8ff` | Segmented-control track. Lighter than selected blue, so it does not look applied (28 Dec 2026; was `#eef3fd`). |
| `--color-segment-border` | `#eef3fd` | Segmented-control outline, 1px (28 Dec 2026). |

### Status (one set per meaning)
Each status has text, dot, border, fill and (for charts) a solid colour and bar gradient.

| Status | Text | Dot | Border | Fill | Solid | Means |
| --- | --- | --- | --- | --- | --- | --- |
| success | `#126e4a` | `#17895c` | `#cdeedc` | `#e7f6ee` | `#3daf78` | On pace, done, approved, paid. |
| warning | `#7a5a00` | `#9a6d05` | `#ffebc2` | `#fff7e6` | `#e0a526` | At risk, slightly behind, needs attention, pending approval. |
| danger | `#bc271d` | `#d93025` | `#fad4d0` | `#fdecea` | `#e5554a` | Behind, missed, failed, critical, rejected. |
| info | `#2450a3` | `#2450a3` | `#c7d6f6` | `#eef3fd` | (brand gradient) | In progress, new, en route. |
| neutral | `#4b5563` | `#6b7280` | `#e9ecf1` | `#f1f3f7` | – | Not started, upcoming, on leave, draft. |

Bar gradients: `--gradient-bar-success` `#a3dfc0 → #3daf78`, `--gradient-bar-warning` `#fdd98a → #e0a526`, `--gradient-bar-danger` `#f5aba4 → #e5554a`, `--gradient-bar-brand` `#9fb8ee → #2450a3` (no judgement; also the profile-header band). Invalid input border and the error-toast icon use `--color-danger-input` `#d93025`.

### Special surfaces
- **Needs your attention:** border `#f3c4be`, fill `#faf1f1` plus two red radial corners (`--gradient-attention`); KPI version `--gradient-attention-kpi`. Summary-strip icon chip `#fdf1ef` with icon `#b4473f`.
- **AI:** fill `--gradient-ai-fill` (107.85°, pale blue → pale lilac → pale gold at 80%), outline `--gradient-ai-border` (`#3769df → #b99814`).
- **Cohorts**: yellow `#e8bf1c` / fill `#fcf6df`, blue `#2f6fe4` / `#e2ebfb`, orange `#e8833a` / `#fceee3`, green `#2e9e6a` / `#e2f1ea`. The same four colours everywhere a cohort shows: dots, list rings, the profile-header ring and cohort tags, and nothing else.
- **Live map pins:** visit `#3daf78`, calling `#2450a3`, travelling `#9fb8ee`, at store `#9ca3af`, idle `#e0a526`, alert `#e5554a`. Used by the map (`.ds-map`, section 13).
- **Buttons:** primary is a dark radial gradient (`#0d0f14 → #1c1f27 → #3a3e48`, border `#4b5563`); secondary is a white-to-grey radial gradient (`#ffffff → #f4f5f7 → #e4e6ea`); danger is flat `#bc271d` (hover `#9c2018`) everywhere, Log out included.
- **Scrims:** pop-up `rgba(15,30,70,.18)`, side sheet `rgba(15,30,70,.28)`, both with a 1.5px blur.

### Status word → tag colour
Use this map for every status tag. The word decides the colour.

- **success (green):** on pace, active, completed, delivered, on schedule, reactivated, passed, confirmed, on track, on visit, live, done, acknowledged, approved, verified, started visit, resolved, fixed, paid.
- **warning (yellow):** at risk, high, high priority, top priority, slightly behind, idle, goal not met, provisional, requested, suspicious, needs attention, nothing logged, due today, pending approval.
- **danger (red):** out of stock, cancelled, not delivered, critical, behind, behind schedule, not checked in, escalation, missed, complaint, overdue, not interested, not on track, failed, rejected, locked.
- **info (blue):** in progress, order placed, calling, follow-up, out for delivery, travelling, en route, new.
- **neutral (grey):** not started, upcoming, on leave, weekly off, week off, placed, medium, normal, low, at store, not used, draft, interested, pending.
- **Customer tiers (no dot):** platinum = info, gold = warning, silver = neutral.

**"At risk" is yellow everywhere** (decided 25 Dec): tags, KPI lines and rupee amounts at risk, in text `#7a5a00`. Yellow means "act now, still fixable". Red means already lost or missed, such as "Locked" or "Behind".

---

## 5. Spacing, sizes, radius, shadow, layers, motion, breakpoints

### Spacing scale
`--space-0` 0 · `--space-2` 2 · `--space-4` 4 · `--space-6` 6 · `--space-8` 8 · `--space-10` 10 · `--space-12` 12 · `--space-14` 14 (progress rows only) · `--space-16` 16 · `--space-20` 20 · `--space-24` 24 · `--space-28` 28 · `--space-36` 36 · `--space-40` 40.

What the common steps are for:
- **4:** label to input, helper under input, KPI label to value (small KPI), tags in a row in a table, between nav items, inside a segmented control.
- **6:** between items in the Needs your attention list, inside a chip, empty-state stack.
- **8:** between controls in a row, buttons in a footer, icon to text in buttons, tags in a row in a header.
- **12:** inside an AI card, between AI insights, inside a toast, table cell right padding, between a cell's icon chip and text.
- **16:** card padding, gap inside a card, between cards, between fields, table row top/bottom padding, table first/last column side padding.
- **20:** pop-up body padding, side-sheet body gap.
- **24:** under the page header, tabs and page filters, above a section title, page side padding, side-sheet body padding, pop-up header side padding.
- **28:** above the page title.
- **36:** empty-state top/bottom padding.
- **40:** bottom of the page.

### Sizes
| Token | Value | Use |
| --- | --- | --- |
| `--size-control` | 40 | Buttons, inputs, chips, segmented track, icon buttons, tabs. |
| `--size-control-sm` | 32 | Small buttons, small chips, segments, row icon buttons, close button, pager buttons. |
| `--size-tag` / `--size-tag-lg` | 24 / 30 | Tag; normal tag and cohort tag. |
| `--size-badge` | 20 | Count badge. |
| `--size-nav-item` | 36 | Side-nav item. |
| `--size-icon-xs/sm/md/lg` | 12 / 16 / 18 / 20 | Change arrow / nav, chips, small buttons, close / buttons / icon buttons, inputs, menus. |
| `--size-icon-chip-sm/-chip/-chip-lg` | 28 / 32 / 34 | Small KPI icon chip / attention summary chip / main KPI icon chip. |
| `--size-avatar-sm/md/lg/xl` | 28 / 32 / 40 / 64 | Table rows / side-nav profile / – / profile header. |
| `--size-bar` / `--size-split` / `--size-dot` / `--size-mark` | 8 / 16 / 6 / 8 | Progress bar / split bar and "due by now" mark / tag dot / legend mark and group dot. |
| `--size-sidenav` / `-collapsed` / `-brand` | 272 / 64 / 60 | Side nav. The brand row is as tall as the top bar. |
| `--size-topbar` | 60 | Top bar. |
| `--size-search-global` | 440 | Top-bar search. |
| `--size-popup-confirm/form/wide/table` | 400 / 560 / 800 / 1040 | Pop-up widths. |
| `--size-sheet` / `--size-sheet-wide` | 640 / 880 | Side sheet, normal and wide. |
| `--size-toast-min/max` | 380 / 480 | Toast. |

### Radius
`--radius-bar` 2 (bars, legend marks) · `--radius-tag` 4 (tags, checkboxes, column tops) · `--radius-option` 6 (menu options, keyboard hint, links) · `--radius-control` 8 (cards, buttons, inputs, chips, segments, icon chips, toasts, profile menu) · `--radius-list` 10 (single-choice list) · `--radius-menu` 14 (filter menu) · `--radius-popup` 20 (pop-ups, count-badge pill) · `--radius-round` 999 (close button, switch, avatars) · `--radius-sheet` 0 (side sheets).

### Shadow
| Token | Value | Use |
| --- | --- | --- |
| `--shadow-none` | none | **Normal cards and KPI cards have no shadow** (decided 25 Dec). |
| `--shadow-card` | `0 0 8px rgba(17,19,24,.06)` | Needs attention card, profile menu. |
| `--shadow-popup` | `0 0 12px rgba(17,19,24,.08), 0 10px 28px rgba(17,19,24,.12)` | Pop-ups, side sheets, filter menu. |
| `--shadow-toast` | `0 6px 18px rgba(17,19,24,.10)` | Toast. |
| `--shadow-segment` | `0 1px 2px rgba(16,24,40,.08)` | Selected segment. |
| `--shadow-focus` | `0 0 0 3px #e3ebfb` | Focused input ring. |
| `--shadow-dropdown` | `0 12px 32px -12px rgba(16,24,40,.22)` | Single-choice list. |

### Layers (z-index)
top bar 30 · top-bar search 60 · menus 70 · side-sheet scrim 90 · side sheet 100 · pop-up scrim 105 · pop-up 110 · mobile nav 120 · toasts 200 · single-select dropdown list 10050 (above pop-ups, so it works inside one).

### Motion
| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | Pop-up, toast, button press. |
| `--ease-sheet` | `cubic-bezier(.32, .72, 0, 1)` | Side sheet. |
| `--duration-fast` | 150ms | Switch, hover colour changes. |
| `--duration-press` | 140ms | Button press: `scale(.97)` while pressed. |
| `--duration-fade` | 200ms | Scrim fades in. |
| `--duration-popup` | 220ms | Pop-up enters from `translateY(10px) scale(.98)`, opacity 0. |
| `--duration-toast` | 250ms | Toast enters the same way. |
| `--duration-sheet` | 280ms | Side sheet enters from `translateX(40px)`, opacity 0. |
| `--toast-lifetime` | 4200ms | A toast stays 4.2 s; at most 3 at once. |

There are no exit animations, no looping animations, and no skeleton style in the current look (section 14).

### Breakpoints
CSS variables can't be used inside `@media`; use these numbers.

| Width | What changes |
| --- | --- |
| ≥ 1101 | Desktop: pairs side by side; main KPIs 3 + 2. |
| 1360 | Wide desktop. The 5 main KPIs stay 3 + 2. |
| ≤ 1100 | Side nav starts collapsed (64); pairs and 2:3 rows stack; page header wraps (title above controls); main KPIs 2 per row. |
| ≤ 820 | Side nav becomes a slide-in panel (z 120); content full width. Fact tiles 2 per row. |
| ≤ 640 | Main KPIs 1 per row; small KPIs 2 per row. |
| ≤ 600 | Page side padding 16. |
| ≤ 560 | Two-column forms become one column. |

---

## 6. Layout

### Screen structure
```
┌──────────────┬───────────────────────────────────────────────┐
│ Side nav 272 │ Top bar 60 (white, line #e9ecf1)              │
│ (white,      ├───────────────────────────────────────────────┤
│ right line   │ Main: padding 0 24 40, on the page glow       │
│ #e9ecf1)     │   Breadcrumb (only when there is an earlier page)
│              │   Page header: 28 above, 12 below             │
│              │   Cards, 16 apart both ways                   │
└──────────────┴───────────────────────────────────────────────┘
```
- Classes: `.ds-app` > `.ds-side` + `.ds-column` > `.ds-top` + `.ds-main` > `.ds-page`.
- At 1440 the content column is **1120 wide** (1440 − 272 side nav − 2 × 24).
- The side nav and top bar are sticky; only the main area scrolls.
- No maximum content width: content stretches with the window.

### Grid
- **12 columns, 16 gutters** (`.ds-grid-12`). Cards in the same row are 16 apart and stretch to the same height.
- Common rows: **pair** 1:1 (`.ds-pair`), **2:3** (`.ds-2-3`, e.g. Overview second row: Field activity on the left, Needs your attention on the right), full width.
- **Main KPI row** (`.ds-kpis`): 5 cards as 3 + 2 on a 6-column grid, 16 apart (see breakpoints). Main KPI bars have no "due by now" mark.
- **Cards are 16 apart in both directions**, side by side and down the page (`.ds-page`; 28 Dec 2026, was 24 down the page). The page header, the tabs and a row of page filters keep 24 below them, and a section title above a group of cards has 24 above it.
- When each side of a row holds one card, both cards end level.
- **Section title above a group of cards** (28 Dec 2026): Heading M, the same as a card title, with 16 under it.

### Page header (`.ds-head`)
- 28 above the title. Title (Display L), with **no sentence under it** (30 Dec 2026, decided by the design owner). Only a page about one item has a line of facts there, such as the SE and the time left (Body, text-muted, 6 below).
- **24 from the bottom of the title to the first section** (rendered as 12 padding + 12 gap).
- Controls on the right, **vertically centred on the title block**, in this order: **filter chips → period segmented control → pipe (1 × 20) → page buttons**. All 8 apart; 8 between the text block and the controls. The pipe and buttons appear only when the page has buttons. The main page button (Primary) is last.
- At ≤ 1100 the controls drop under the title.
- Selected filters (`.ds-picked`, §7.3) take a full line under the title and controls.

### Inside a card
- Padding 16 on all sides; content 16 below the title row; title row min height 20.
- Card title row: title (Heading M) on the left; on the right, optional View all (`.ds-link--lg`), filters or small buttons, 8 apart. View all lines up with the title, not with the middle of the title and its line.
- **A segmented control in a card sits on its own line under the title row**, at the left, 16 above and below (28 Dec 2026; it was at the right of the title row). It is always 40. If filters are picked, their chips come between the two.
- **Cards side by side share a head-row height.**
- A table inside a card runs to the card's edges (section 7.8).

---

## 7. Components

Each entry gives: what it's for, variants and sizes, states, measurements, and when to use it instead of something similar. Copy the code from the named file.

### 7.1 Buttons (`button.html`)
**Purpose:** do an action.

| Variant | Class | Look | Use |
| --- | --- | --- | --- |
| Secondary | `.ds-btn` | White-to-grey gradient, 1px `#e1e3e8` outline, dark text | Every action that isn't the main one. Row buttons (Review, Call, Nudge). |
| Primary | `.ds-btn--primary` | Near-black gradient, `#4b5563` outline, white text | The **one** main action of a view or pop-up footer. At most one per view. |
| Danger | `.ds-btn--danger` | Flat `#bc271d`, white text; hover `#9c2018` | A destructive confirm (Reject, Remove, Log out). |
| Link, large | `.ds-link.ds-link--lg` | 14/20 500 blue (Body Strong), normal case; padding 4 6 that shows only on hover (`#f4f8ff`), so the arrow lines up with the card's edge. Always ends with an arrow, icon 16, gap 4, same blue: always the **right arrow** (29 Dec 2026; it was a top right arrow for pages) | "View all" at the top right of a card, never "See all" (28 Dec 2026; was Link caps). |
| Link caps | `.ds-link-caps` | 12/16 500 uppercase blue, +0.04em | Kept from the prototype. Don't use it for View all: caps are for labels. |
| Link | `.ds-link` | 12/18 500 blue, padding 4 6, radius 6, hover `#f4f8ff` | Clear / Done in menus and footers. |
| Icon button | `.ds-icon-btn` | 40 × 40 (or `--sm` 32), white, 1px `#e1e3e8`, icon 20 (18 small) | An action shown as an icon only. Needs an `aria-label`. |
| Close | `.ds-close` | 32 round, fill `#f1f3f7`, icon 16 `#6b7280`; hover `#e9ecf1` | Top right of every pop-up and side sheet. |

- **Sizes:** Normal 40 tall, padding 0 16, icon 18, gap 8. Small (`--sm`) 32 tall, padding 0 12, icon 16. Text is Body Strong (500 14/20). Radius 8.
- Use Normal in page headers, pop-up footers and AI insights; Small in table rows, card headers, the top bar and AI strips. Icon buttons in the top bar are 40.
- **States:** hover = lighter gradient (secondary/primary) or darker red (danger); pressed = `scale(.97)` over 140ms; disabled = 40% opacity, outline `#e9ecf1`, text `#9ca3af`, `not-allowed` cursor. Icon button hover = outline `#9ca3af`. No loading or focus style exists (section 14).
- **Count on an icon button:** `.ds-badge--critical` (red) at top −8, right −8 (top-bar alerts).
- **Button vs large link vs link:** a button does something; View all goes to the full list; Clear/Done act inside a menu.

### 7.2 Form controls (`form.html`)
**Field** (`.ds-field`): label (Small Strong, text-primary) 4 above the control; helper text (Small, text-secondary, tracking 0) 4 below. A required field has a red `*` (`.req`, 2 after the label). An optional field says "Optional" (`.opt`, 400 text-secondary, 4 after the label). Fields in a form are 16 apart (`.ds-form`); two columns with `.ds-form-2` (16 gap, one column at ≤ 560).

| Control | Class | Measurements |
| --- | --- | --- |
| Text input | `.ds-input` | 40 tall, padding 0 12, 1px `#e1e3e8`, radius 8, Body text, placeholder `#9ca3af`. |
| Number box | `.ds-input.ds-input--num` | Text input for a short number typed in a table row: 96 wide, 40 tall, number font (Geist). Its cell has 6 above and below, so the row stays compact. Placeholder names what is counted ("Orders"); each box has an `aria-label` with the row's name; numeric keyboard on a phone. Approved 31 Dec 2026 for planned orders by dark store in Morning briefing. |
| Select / dropdown trigger | `.ds-select` | Same box; value left, 20 chevron right, 8 gap; empty = placeholder grey (`.is-empty`). |
| Search | `.ds-search` | Input with a 20 search icon at 12 from the left; text starts at 40. Optional `kbd` hint at 12 from the right: padding 1 6, 1px `#e9ecf1`, radius 6, 600 12/16 `#9ca3af`. |
| Textarea | `.ds-textarea` | Min height 96, padding 12 16, resize vertical. |
| Checkbox | `.ds-check` | 16 box, brand blue tick, 8 to its label. |
| Switch | `.ds-switch` | 40 × 24, 2 inside, knob 20 white; off `#9ca3af`, on `#2450a3`; 150ms. For settings that apply at once. |

- **States:** focus or open = border `#2450a3` plus a 3px `#e3ebfb` ring. Invalid (`aria-invalid="true"`) = border `#d93025`, with the reason as helper text. Disabled = border `#e9ecf1`, fill `#f1f3f7`, text `#4b5563`.
- **Select vs filter chip vs segmented control:** a select is for a value in a form; a filter chip filters a page or table; a segmented control switches between 2–6 views that are always visible.
- **Checkbox vs switch:** a checkbox is part of a form you then submit (or multi-select in a menu); a switch takes effect at once.

### 7.3 Filter chip, segmented control, tabs, count badge (`controls.html`)

**Filter chip** (`.ds-chip`): a dropdown that filters the page or a table. Reads **"City: All"** with nothing picked, and **"City: 2 selected"** once something is. It counts the options; the selected filters line below names them.
- Normal 40 tall, padding 0 12, gap 6, 16 chevron, Small Strong text, 1px `#e1e3e8`, radius 8, white.
- Small (`--sm`) 32, padding 0 10, gap 4. Items-per-page (`--ipp`) 80 × 32 in table footers.
- States: hover outline `#cfd6e2`; applied (`.is-applied`) or open (`aria-expanded="true"`) = fill `#eef3fd`, outline `#c7d6f6`, text `#2450a3`; disabled = fill `#f1f3f7`, text `#9ca3af`.
- Opens the filter menu (7.10).

**Selected filters** (`.ds-picked`, approved 28 Dec 2026): what is picked in the filters, on every page that has them.
- On the line under the filters: the last item inside `.ds-head` for page filters, right after the card's title row for table filters. Each set of filters has its own line.
- One chip per picked option: small applied filter chip (`.ds-chip--sm.is-applied`) reading "City: Delhi" with a 16 close icon. Clicking it removes that option.
- After the chips, a text link (`.ds-link`) "Clear all". It clears that line only.
- 8 apart, starts at the left, wraps. Never cut the list short. No line when nothing is picked.

**Segmented control** (`.ds-seg`): switches a view or period that stays on the same page (Today / Yesterday / MTD; Visits / Calls / Orders).
- Track 40 tall including a 1px `#eef3fd` border, 4 from the outer edge to the segments, gap 4, radius 8, fill `#f4f8ff`. Segments 32 tall, padding 0 12, radius 8, Small Strong `#4b5563`.
- Selected (`aria-pressed="true"`) = white, text `#111318`, `--shadow-segment`. Hover on others = `rgba(255,255,255,.6)`, text primary.

**Tabs** (`.ds-tabs`): switch between sub-pages of a module.
- Bar with a 1px `#e9ecf1` line under its full width. Tabs 40 tall, padding 0 8, 4 apart, Body Strong `#4b5563`.
- Selected (`aria-selected="true"`) = text `#2450a3` with a 2px `#2450a3` underline. Hover = text primary, 2px `#e1e3e8` underline.
- A count badge can follow the label (6 gap). A segmented control can sit at the right end of the bar (`.end`).
- **Inside a card** (user, 29 Dec 2026): the line always runs edge to edge, to both sides of the card, like a table. The tabs themselves still start 16 in, in line with the title. Whatever comes after the tabs, a table too, starts 24 below that line, the same as on a page (user, 29 Dec 2026; a table used to start at the line).

**Count badge** (`.ds-badge`): a number beside a nav item, tab or title.
- 20 tall pill, min width 20, padding 0 6, `--text-badge`. Grey (`#e9ecf1` / `#4b5563`) by default.
- After a card title or tab label: vertically centred on the words, 6 apart.
- In tabs: grey, and on the selected tab light blue (`#eef3fd`) with blue text (`#2450a3`) (user, 29 Dec 2026; it was solid blue on every tab).
- Blue gradient with white text: only on the selected item in the side nav.
- Red (`--critical`) with Geist 500 12/16 (`--number-badge`) on the alerts icon button.
- Three badge styles are kept on purpose (decided 25 Dec): nav and tab badges (Geist 12 with slightly spaced letters), the alerts badge (Geist 12, red), and the number badge in table cells (Geist 14 semibold, below).

**Which one?** Tabs = different content areas (sub-pages). Segmented = same content, different slice (period, metric). Filter chip = narrows the data. Never use tabs for a period switch or a segmented control for navigation.

### 7.4 Tag, cohort tag, change (`tag.html`)

**Tag** (`.ds-tag` + a colour modifier): one status word or category.
- 24 tall, padding 2 8, radius 4, Small Strong, tracking 0, no wrap.
- Two styles:
  - **Fill** (default): tinted background, no border. Use inside tables.
  - **Line** (`--line`): white with a 1px tinted border. Use in lists, cards, headers and side sheets.
  - **Issue chips are always fill** (user, 29 Dec 2026): the red and yellow chips that say what is wrong with an SE, with a dot, also in lists, cards and side sheets. So are decision results in the Decisions side sheet (Approved, Rejected, Confirmed). Other statuses there stay line.
- **Dot** (`--dot`): a 6 dot before the word, 4 gap. A dot means a status; no dot means a name or category (e.g. tier).
- Colours: `--success`, `--warning`, `--danger`, `--info`, `--neutral` (see the status-word map in section 4).
- **Beside a person's name** use the normal 24 line tags. Their cohort is a line tag too, in its cohort colour: `.ds-tag--line.ds-tag--dot.ds-tag--cohort-yellow` (`-blue`, `-orange`, `-green`), in sentence case ("Yellow cohort").
- Tags don't respond to hover; they aren't buttons.

**Cohort tag** (`.ds-cohort--yellow|blue|orange|green`): which cohort an SE is in. 30 tall, padding 6 12, radius 8, cohort fill, 6 cohort dot, dark text.

**Change** (`.ds-change--good|bad`): a delta against a period. 12 arrow + number in `--number-small`, 2 gap. Green when the change is **good** and red when it's **bad**, judged by meaning, not by direction (fewer complaints is green). Followed by "vs Oct" / "vs yesterday" in Small text-secondary.

### 7.5 Cards (`card.html`)

**Section card** (`.ds-card`): the container for every block on a page.
- White, 1px `#e8ebf1`, radius 8, **no shadow**, padding 16, gap 16. KPI cards are the same.
- Head row (`__head`): title Heading M on the left, actions on the right (`__actions`, 8 gap).
- A card never sits inside another card. Inside a card use tiles (fill `#f4f8ff`), rows with lines, or the white items of an attention list.

**KPI card** (`.ds-kpi`):

| Variant | Class | Measurements | Use |
| --- | --- | --- | --- |
| Main | `.ds-kpi--main` | Padding 16, gap 12. Head, top aligned: on the left (`__text`) the label (Heading S, uppercase) over the value `--number-kpi-l` + "/ target" `--number-of` (text-secondary, 4 apart), label and value 4 apart; on the right, in the corner, a 34 icon chip (radius 8, `#eef3fd`, 18 brand icon). Body: a progress bar (8) and the foot, 8 apart. Foot: status word (Small Strong, coloured), 8, then the change and "vs Oct" grouped 6 apart (`__delta`). Card height at 1440: 136. | The 5 headline targets on the Overview and Targets pages. |
| Small | `.ds-kpi` | Same head. Padding 16, gap 8. 28 icon chip with 16 icon. Value `--number-kpi-m`; "/ total" text-muted. One foot line. | Plain counts with a context line, everywhere else. |
| Number | `.ds-kpi--number` | Padding 12 16, content spaced top to bottom. | Compact counts in pop-ups and dense rows (e.g. Amount / SEs paid / Status). |
| Needs attention | `.ds-kpi--attention` | Border `#f3c4be`, red radial corners over white, red icon chip (`#fdecea` / `#d93025`). | Only "Escalated to you". |

- States: a KPI card that opens something is a link or button; hover = outline `#cfd6e2`. No pressed, disabled or loading style exists.
- Status words in the KPI foot use the text colours: good `#126e4a`, warn `#7a5a00`, bad `#bc271d`.

**Needs attention card** (`.ds-attn`): what needs the manager's decision now. The same on every page (user, 29 Dec 2026).
- Padding 16, gap 16, white, 1px `#f3c4be`, radius 8, no shadow. It was a pale red card before.
- Header (`__head`): a filled red alert icon (`__box`, 20, `#d93025`, its mark white), with no box around it, 8 gap, then the title "Needs attention" (`__title`, Heading M) with the total in a red badge (`.ds-badge--critical`, 8 gap, hidden at zero), over an optional grey line that says what the card is about (`__sub`, Small text-secondary, 4 below). The icon is level with the title (user, 29 Dec 2026). When there is a View all (`.ds-link--lg`), both sit in a `.ds-card__head`, with View all at the right.
- **List form** (`__list`), used on team pages: items 6 apart. Each item is white with a 1px `#e8ebf1` outline, padding 12 16, radius 8, no icon, a title (Body Strong) over a reason (Small, 4 below), and one Secondary button. The row button always says **Review** (or a direct verb when the action needs no review, e.g. "Call 3 SEs").
- **Summary strip** (`__sum`), used on the Overview above a table: a white strip with a 1px `#e8ebf1` outline and radius 8. Equal cells, padding 12 16, gap 12, 1px dividers. Each cell has a 32 chip (`#fdf1ef`, 16 icon `#b4473f`), then the count (`--number-summary`) over its label (Small, text-muted).
- **Table under the strip:** an end-to-end table (7.6) on white that runs to the card's sides and bottom. Columns: Issue (issue cell) | Need you (number badge) | Priority (fill tag with dot) | a Small "Review" button. Fixed layout (`.ds-table--attn` with a `colgroup`): Need you 84, Priority 104, action 116, padding included; Issue takes the rest. Example in `table.html`.

**Tile** (`.ds-tile`): a fact inside a card. Fill `#f4f8ff`, radius 8, padding 16, centred. Label Small text-muted over value Body Strong.

### 7.6 Table (`table.html`)
**Purpose:** compare many rows on several columns. A table always lives inside a section card.
- **End to end:** the table wrap (`.ds-table-wrap`) runs to the card's left and right edges (−16 margins), with a 1px `#e9ecf1` line above the header. If the table is last in the card, it also runs to the bottom edge.
- **Header** (`th`): pale-blue band `#f4f8ff`, Heading S uppercase `#4b5563`, padding 10 12 10 0, 1px line under it. A sortable column has `aria-sort`; the sorted column's header turns `#2450a3`.
- **Cells** (`td`): padding 16 12 16 0, Body, 1px `#e9ecf1` line under each row. First column 16 left padding, last column 16 right padding. **No line after the last row.**
- **Alignment:** everything left aligned, numbers included.
- **Rows:** hover `#f4f8ff`; selected (`aria-selected="true"`) `#eef3fd`; total row (`.is-total`) and `tfoot` `#f4f8ff`.
- **Cell content:**
  - two lines (`.ds-cell-2`): Body Strong over Small text-secondary;
  - person (`.ds-person`): 28 avatar with cohort ring + two lines, 8 gap; All SEs rows are 72 tall;
  - value / target (`.ds-vt`): `--number-table` + "/ 41" Small text-muted in the number font, 4 gap (user, 29 Dec 2026; it was Body);
  - pace (`.ds-pace`): 72-wide bar + `--number-row` value, 8 gap;
  - tags (`.ds-tags`, 4 gap, no wrap);
  - row actions (`.ds-acts`, Small buttons, 8 gap);
  - **issue cell** (`.ds-issue`): title Body Strong; 4 below, one line with **who** (13 people or shop icon `#9ca3af`, 5 gap, "1 SE · Ravi" in Body Strong) and **where** (8 to its left, 12 pin icon `#9ca3af`, 3 gap, place name in `--text-caption-loose` `#4b5563`);
  - **number badge** (`.ds-badge--number`): the count pill (20 tall, `#e9ecf1`, padding 0 6) with `--number-table` in `#111318`, for counts like "Need you" .
- **Group row** (`.ds-group-row`): padding 16 0 16 20; 16 chevron, 8 dot, label Body Strong, count Body text-secondary, 12 gap. Used to group cases by priority.
- **Footer** (`.ds-tfoot`), the same under every table with pages (user, 29 Dec 2026): three columns: "Items per page" and its chip (80 × 32; 10, 25 or 50) | "1 to 10 of 48" (centred) | "Page 1 of 5" between two 32 icon buttons with the left and right chevron icons, never typed characters like ‹ ›. On a phone the pages go on a second line. 12 below the table. Body text-secondary.
- **Table in a pop-up:** the same table, starting right under the pop-up header; 10 rows per page. Row padding and lines are the same as on a page (16, `#e9ecf1`).
- **Table in the Needs attention card:** the same end-to-end rules, on a white wrap (`.ds-attn > .ds-table-wrap`).
- **Empty table:** replace the body with an empty state (7.12).
- **Don'ts:** no Export button, no zebra stripes, no vertical lines, no line after the last row.
- **Table vs list:** use a table for 5+ items compared on 3+ columns; use attention-list items or progress rows for fewer, simpler items.

### 7.7 Data display (`dataviz.html`)

| Component | Class | Measurements | Use |
| --- | --- | --- | --- |
| Progress bar | `.ds-bar` | 8 tall, radius 2, track `#e9ecf1`. Fill: brand gradient (no judgement) or `.good` / `.warn` / `.bad` gradients. "Due by now" mark: 1 × 16, `#111318`, 4 above the bar (`<u style="left:%">`). | Progress to a target. |
| Hero row | `.ds-hero` | Big number `--number-hero`, then "/ 4,757 visits planned" in Body Strong text-muted, 8 apart, vertically centred; a 40 progress ring pushed to the right edge. | The headline count of a card, above its progress rows (Field activity). |
| Progress row | `.ds-prow` | Grid 88 / bar / value; 14 gap; **14 above every row** (the first too); padding 10 0; 1px `#e9ecf1` line above. Name Body Strong over `--text-caption-tight`; value `--number-row` + "/ target" Small Strong text-muted; % at the far right in the state colour; value block min 142. | Several items' progress, e.g. per city. |
| Split bar | `.ds-split` | 16 tall, radius 2, 2 white gaps, flat colours (`--color-chart-*` or status solids); numbers on parts in `--number-figure-s`. | Parts of one total. |
| Key / legend | `.ds-legend` | 8 mark (radius 2), 8 to the label; items 8 × 16 apart; Small text-secondary; numbers `--number-small`. | Under every split bar or multi-series chart. |
| Ranked rows | `.ds-ranked` | Rows 12 apart; grid 100 / bar / value, 16 gap; bar 8; first row's bar is the brand gradient, the rest `#9fb8ee`; value `--number-row` + unit Small Strong text-muted. | 5+ items compared on one measure. |
| Progress ring | `.ds-ring` | 40 circle, stroke 4, round cap, track `#e9ecf1`; % in `--number-figure-s` in the state text colour. | One percentage in a tight space. |
| Gauge | `.ds-gauge` | Half circle, up to 220 wide, stroke 16, flat ends, track `#e9ecf1`. Arc in `--color-success-solid` / `--color-warning-solid` / `--color-danger-solid` (`.good` / `.warn` / `.bad`), or brand blue when there is no judgement. Score in the middle, on the baseline: `--number-kpi-m`, then "/ 100" as on a KPI card. Status word as a line tag under it, centred. | One score out of a fixed total, as the main figure of a card (Health score). For a percentage of a target use a progress bar; in a tight space use the ring. |
| Column chart | `.ds-cols` | 160 plot; y axis 40 wide (Small Strong text-muted, right aligned); 5 grid lines `#e9ecf1`; bars 24 wide (16 when grouped, 4 apart), top corners 4; x labels Small text-muted, today's label 500 text-primary. | How each day, week or category went. |

Colour rules: green/yellow/red only when a value is judged against a target. What decides green, yellow or red for a progress row isn't written down anywhere (section 14). In the Overview every city row is yellow (69%–86%) and so is the 76% ring. The ring's % uses the status text colour (`#7a5a00` for warning), as tags and rows do. Bar widths and "due by now" marks come from the data, not from value ÷ target. Categories use the blue sequence (`--color-chart-1…5`, darkest first) and grey for "Others". Every chart has a key unless it has only one series.

### 7.8 AI (`ai.html`)
Anything the AI wrote sits on the AI fill (`--gradient-ai-fill` over white) with the gradient outline (`--gradient-ai-border`, 1px) and a blue sparkle, so it's never mistaken for data.

| Component | Class | Measurements | Use |
| --- | --- | --- | --- |
| AI card | `.ds-ai.ds-ai-card` | Padding 16, gap 12, radius 8. Title row: 20 sparkle (`#2450a3`) + Heading M, 8 gap. Insights in `repeat(auto-fit, minmax(280px, 1fr))`, 12 gap. | A group of 2–4 AI suggestions on a page. |
| AI insight | `.ds-insight` | White, radius 8, padding 16, gap 12. Heading Heading M; reason `--text-paragraph` `#4b5563` with key numbers bold 500 `#111318`; one Normal Secondary button at the bottom. | One suggestion inside an AI card. |
| AI strip | `.ds-ai.ds-ai-strip` | Padding 12 16, gap 12; sparkle 20; message `--text-paragraph` `#111318`; optional line tag; Small buttons on the right (8 gap). The same in pop-ups. | One AI sentence across a page or pop-up, with a direct action. |
| AI line | `.ds-ai-line` | 16 sparkle, 6 gap, Body `#4b5563`; no box. | One AI sentence inside another card. |

AI text says **why** in at most 3 lines. Each insight has exactly one button.

### 7.9 Pop-ups and side sheets (`overlay.html`)

**The page behind doesn't scroll** (user, 29 Dec 2026): while a scrim is up (pop-up, side sheet, or the menu on a phone), only what is on top of it scrolls, also after it reaches its end. The page stays where it was when the scrim closes. `.ds-scrim` does this by itself. Dropdowns and menus without a scrim don't lock the page.

**Pop-up** (`.ds-popup`): a short decision, a form, or a table opened from a page. Centred on a scrim.
- Widths: confirm 400 (`--confirm`), form 560 (default), wide 800 (`--wide`, a wider form or a short table), table 1040 (`--table`); never wider than the window minus 32.
- Box: white, radius 20, `--shadow-popup`. Scrim `rgba(15,30,70,.18)` with a 1.5px blur. Enters over 220ms; the scrim fades in over 200ms.
- **Header** (`.ds-ov-head`): padding 20 24 16, 1px `#e9ecf1` line under it. Title `--text-popup-title`; optional subtitle Small `#4b5563`, 4 below. Close button (32) at the right, 12 gap.
- **Body** (`.ds-ov-body`): padding 20, gap 16. Confirm text is Body `#4b5563`.
- **Footer** (`.ds-ov-foot`): padding 12 20, 1px line above. Buttons at the right, 8 apart, the main one last. An optional note sits at the left (Small text-secondary).
- **No Cancel button when the pop-up has a ×:** the × closes it. This includes the Log out confirm (decided 25 Dec).

**Side sheet** (`.ds-sheet`): a case or record you work through (an Action Centre case, a request).
- 640 wide (wide: 880, `.ds-sheet--wide`, only when the sheet holds a table that doesn't fit in 640), full height, at the right; square corners; 1px `#e8ebf1` line on its left; `--shadow-popup`. Scrim `rgba(15,30,70,.28)` with a 1.5px blur.
- Enters from the right over 280ms (`--ease-sheet`).
- Header: same as the pop-up. Body: padding 24, gap 20. Footer: padding 16 24, 1px line above.
- **Sections** (`.ds-sec`): a title (Small Strong `#4b5563`) 4 above a bordered card (1px `#e9ecf1`, radius 8, padding 16, gap 8). Sections are 20–24 apart. In a side sheet, everything in the body sits in a section: a title, then its card. Nothing sits loose, including tags and advice at the top.
- **Details rows** (`.ds-kv`): label Small text-secondary (min 120) | value Small Strong; 12 gap; rows 10 apart, no lines and no padding of their own, so the card keeps its normal 16.
- **History** (`.ds-history`, 28 Dec 2026, from the dashboard's own side sheets): what happened, oldest first. Each row: a 6 dot | what happened (Small Strong) over an optional note (Small text-secondary) | the time at the right (Small text-secondary). 8 between them, rows 8 apart, and a 1px `#e1e3e8` line joins the dots. Dot colours: grey `#9ca3af` by default, yellow `#e0a526` raised or ignored, red `#e5554a` safety or rejected, blue `#2450a3` escalated, green `#3daf78` solved or approved.

**Pop-up vs side sheet vs page:** a pop-up is for something you finish in one go (confirm, a short form, look at a list). A side sheet is for a record with history and several sections, read alongside the page. A full page is for something with its own sub-views or URL.

### 7.10 Menus (`overlay.html`)
Three styles, kept on purpose (decided 25 Dec): filter menu, single-choice list, profile menu.

**Filter menu** (`.ds-menu`): pick one or more values for a filter chip.
- 260 wide, padding 8, 1px `#e9ecf1`, radius 14, `--shadow-popup`.
- Optional search input (40) at the top. Options (`.ds-opt`): 32 tall, padding 6 8, gap 8, radius 6, Body Strong. Each has a 16 checkbox and optional meta at the right (Small Strong `#9ca3af`).
- Hover `#f4f8ff`. Checked option (`aria-selected="true"`) `#eef3fd` with text `#2450a3`.
- Footer: 1px line above, "1 selected" (Small Strong text-muted) at the left, Clear and Done links at the right.

**Single-choice list** (`.ds-list`): pick one value, from a dropdown field in a form ("Goal") or a one-value filter.
- As wide as its field, 4 below it. Padding 4, 1px `#e8ebf1`, radius 10, `--shadow-dropdown`, max height 320 then scrolls, layer 10050 (so it works inside pop-ups).
- Options 36 tall: padding 8 10, gap 8, radius 6, a 14 column at the left for the tick. Type Body (Poppins 14/20), text `#111318`.
- Hover `#f4f7fe`. Chosen (`aria-selected`): tick, weight 600, `#2450a3`. Disabled: 45% opacity.

**Profile menu** (`.ds-pmenu`): account and view switch, opened from the side-nav profile card.
- Padding 8, 1px `#e9ecf1`, radius 8, `--shadow-card`.
- Items 40 tall, padding 8, gap 12, radius 6, Body, 20 icon `#6b7280`. Hover `#f4f8ff`; current (`aria-current`) `#eef3fd` / `#2450a3` with a tick.
- Separators 1px `#e9ecf1`. Section label 500 12/16 `#4b5563`, padding 4 8. Log out is red (`--danger`, `#bc271d`).

### 7.11 Toast (`overlay.html`)
**Purpose:** confirm an action happened, without blocking.
- Bottom right, 24 from the edges; stacked 8 apart; at most 3; each stays 4.2 s; enters over 250ms.
- Box: white, 1px `#e9ecf1`, radius 8, `--shadow-toast`, padding 12 12 12 16, gap 12, min 380, max 480. Message Body Strong.
- 24 round icon: success `#e7f6ee` / `#17895c` tick; error (`--error`) `#fdecea` / `#d93025` ×.
- Optional action link (Body Strong `#2450a3`), then a 1 × 20 separator, then a 24 close button.
- Message pattern: past tense plus object ("Nudge sent to Prateek Jain"). Errors say what to do ("Add a message first").

### 7.11b Tooltip (`overlay.html`)
**Purpose:** show how a number is worked out, without taking up space on the page (`.ds-tip`).
- Trigger: a 16 info icon `#6b7280` in a 24 button beside the number, 4 apart; `#2450a3` while open. The button has an `aria-label`.
- Opens on hover, tap and keyboard focus. Escape closes it.
- Box: white, 1px `#e9ecf1`, radius 8, `--shadow-popup`, padding 12, at most 260 wide, 4 above the icon. Text Small `#111318`.
- More than one part: bullet points, one per line, 4 apart ("Orders: 2 of 8").
- Never for something the person must act on.

### 7.12 Navigation (`navigation.html`)

**Side nav** (`.ds-side`): 272 wide (collapsed 64), white, 1px `#e9ecf1` on the right, full height, sticky.
- **Brand row:** 60 tall, the same as the top bar, so their lines meet (28 Dec; was 56). Padding 0 12 0 20, 1px line under it. Partnr wordmark image (`assets/partnr-wordmark.png`) 22 tall; collapse button at the right (32, radius 8, 16 icon `#6b7280`, hover `#f4f8ff`).
- **Group label:** Heading S uppercase `#6b7280`, padding 8 24; 16 above whenever a list comes before it, including Home (28 Dec 2026).
- **Items:** list padding 0 12, 4 apart; 12 above when the list comes straight after the brand row (Home). Item 36 tall, padding 0 12, gap 12, radius 8, Body `#4b5563`, 16 icon `#4b5563`.
  - Hover `#f4f8ff`.
  - Selected (`aria-current="page"`): `#eef3fd`, text and icon `#2450a3`, weight 500, −0.02em.
  - Count pill at the right: 20 tall, padding 0 6, grey `#e9ecf1` / `#4b5563`; blue gradient with white text on the selected item.
- **Settings:** its own list after the last group, 12 above, no group label (`.ds-side__list--settings`). Same item style.
- **Profile card** at the bottom (padding 8 12 12): padding 10 12, gap 12, 1px `#e9ecf1`, radius 8. 32 avatar, name Small Strong over role Small `#4b5563`, 16 up-down chevron. Opens the profile menu.
- **Collapsed:** 64 wide (28 Dec; was 72), icons only; labels, counts and group words hidden. The expanded nav sets the positions: icons and every row stay exactly where they are when the nav collapses, centred in the narrow nav. Only the avatar moves, 9 to the left, to sit centred under the icons (28 Dec, decided by the design owner).
- **821 to 1100:** starts collapsed; the collapse button expands it. This choice is kept apart from the one on wider screens.
- **At ≤ 820** it is hidden and slides in from the left over the page (layer 120), 272 wide, with the side-sheet speed, shadow and scrim (`.ds-side.is-open`, `.ds-scrim--nav`, layer 110).
  - Open: a 40 icon button with a three-line icon at the left of the top bar (`.ds-top__menu`).
  - Close: the round × (`.ds-close.ds-side__close`) in the brand row, in place of the collapse button; a click outside; or Esc. It is always full width here, never collapsed.

**Top bar** (`.ds-top`): 60 tall, white, 1px `#e9ecf1` under it, padding 10 24 9 28, sticky (layer 30).
- Left: global search, 440 × 40, with a "/" keyboard hint.
- Right, 12 apart: Quick actions (Small Secondary button with a lightning icon) · "Updated 15:50" (Small text-muted, padding 6 2 6 8) directly followed by a refresh icon button (24 × 30, 15 icon) · 40 icon buttons (alerts last, red count badge at top −8, right −8).
- At ≤ 820: the menu button comes first, the search fills the room left, left padding 24.
- At ≤ 600: side padding 16, gaps 8, Quick actions is a 40 × 40 icon (with an `aria-label`), and "Updated" and the "/" hint are hidden.

**Page header** (`.ds-head`): see section 6.

**Breadcrumb** (`.ds-crumb`): Body 14 (user, 30 Dec 2026; it was Small 12), links 500 in the primary text colour, "/" separators, current page 500 `#2450a3`, 8 apart; underline on hover. The first link starts with an 18 back arrow (the "left" icon), so the arrow and the name are one link. A page with a breadcrumb has the same 32 above it, between it and the page header, and between the header and the first section. Show it **only** when the page was opened from an earlier page (e.g. My Team / Karan Verma). It sits above the page header or profile header.

### 7.13 Avatar, empty state, profile header (`misc.html`)

**Avatar** (`.ds-avatar`): a person. Photo (cover) when there is one; otherwise initials in `--text-figure-s`, `#163a7f` on `#eef2fa`.
- Sizes: 28 (`--sm`, table rows), 32 (`--md`, side-nav profile), 40 (`--lg`), 64 (`--xl`, profile header).
- Cohort ring: set `--ring` to the cohort colour. In lists the ring is 2 white + 1.5 colour; in the profile header 4 white + 3 colour.

**Empty state** (`.ds-empty`): in place of a list, table or chart with nothing to show.
- Centred, padding 36 20, gap 6. 44 round icon chip `#f6f7fa` with a 20 icon `#9ca3af`.
- Title Body Strong `#111318`; one line Body `#6b7280` saying what to do next; optional Secondary button.
- Copy: title says what's empty ("No SEs match"); the line says how to get results ("Pick another filter, clear a list filter or search."). For "all clear" states, say so plainly ("Nothing needs you right now").

**Profile header** (`.ds-profile`): top of a person's page.
- Card radius 8, 1px `#e8ebf1`, no shadow. No blue band (removed 29 Dec 2026).
- Actions in the same row as the avatar and name, at the right, 12 apart: 40 icon buttons and one 40 Secondary button. At ≤ 640 they go under the name.
- Main row: padding 24 24 0; 64 avatar with cohort ring, then 16 gap, then name (500 16/20) over line tags (8 apart, 8 below the name).
- Fact tiles: a 4-column grid, gap 16, padding 24 (2 columns at ≤ 820). Each tile: `#f4f8ff`, radius 8, padding 16, centred; label Small text-muted, value Body Strong, 8 apart. When the tiles hold numbers and times (an SE’s page), add `.ds-facts--lg`: values are Heading L (20; 29 Dec 2026). Tiles with words, such as owner or dark store, stay at 14. A value can have a tooltip beside it (`.ds-fact__value`, see 7.11b).

---

## 8. Patterns

### Forms
- Forms live in a pop-up (560) or a side sheet, never inline in a card.
- One column by default; two columns (`.ds-form-2`) only for short paired values (amount + date).
- Labels above fields, never inside or beside them. Required = red `*`; optional = "Optional" after the label. Don't mark both kinds.
- Validate when the person submits or leaves a field: red border plus the reason as helper text under the field. Don't disable the submit button to signal errors.
- Footer: the main action (Primary) last, at the right; "Save draft" as Secondary before it. No Cancel (the × closes).

### Navigation
- The side nav is the only top-level navigation. Groups and order are fixed per role.
- Tabs for sub-pages inside a module; segmented controls for views inside a page; breadcrumb only when drilled in from another page.
- A row, card or name that opens a detail page or a side sheet is clickable as a whole; row buttons still say their own action.

### Tables
See 7.6. Default 10 rows per page with the footer; sortable columns where it helps; filters as chips above the table, inside the card's head row or in the page header. Search sits at the left of a table toolbar.

### Pop-ups and side sheets
See 7.9. One pop-up at a time; a dropdown list may open above a pop-up (layer 10050). Escape and the × close them. Nothing behind can be clicked while the scrim is up.

### Empty states
Every list, table and chart has one (7.13). Never leave a blank card or a "0" with no words.

### Error handling and feedback
- **Field errors:** red border plus helper text under the field (7.2).
- **After an action:** a toast (7.11): success for done things, error when it couldn't be done, with what to do.
- **Destructive actions:** a confirm pop-up (400) with a Danger button that names the action ("Reject", "Log out").
- **Page-level errors and loading:** not defined in the current look (section 14).

### Status
Always a word plus colour, never colour alone. Use the word map in section 4. In tables use the fill tag; elsewhere use the line tag with a dot. Issue chips are always fill (7.4).

### Iconography
- Lucide-style line icons: 24 viewBox, `fill: none`, `stroke: currentColor`, round caps and joins.
- **Stroke 1.9** for every icon (progress rings aside). The only filled icon is the alert in the Needs attention card (user, 29 Dec 2026).
- Sizes: 12 (change arrow), 16 (nav, chips, small buttons, close, menu checkboxes), 18 (buttons, main KPI chip), 20 (icon buttons, inputs, AI sparkle, attention icons, profile-menu items).
- Icons take the text colour of their control, except where noted (nav `#4b5563`, menu `#6b7280`, AI and KPI chips `#2450a3`, attention `#d93025`).
- An icon-only control always has an `aria-label`.

### Imagery
- Only people photos (avatars), photos SEs take as proof (`.ds-photo`, section 13) and the Partnr logo and wordmark. No illustrations, stock photos or decorative graphics.
- People photos are round, cover-cropped, with the cohort ring where the person is an SE.
- Use made-up demo people and data. Never real customer names, phone numbers or personal details; mask phone numbers ("+91 •••••• 1732").

### Numbers and dates
- Money: **₹66.7 L**, **₹1.86 Cr**, **₹61.7 K** (space before the unit). Counts with commas: 3,626.
- Value and target: "39 / 41" (spaces around the slash).
- Changes: arrow icon plus percentage with a real minus sign ("−2.6%", "+0.9%"), then "vs Oct" / "vs yesterday".
- Time: 24-hour ("Updated 15:50"). Age: "N days ago", "19 h ago".
- Periods: Today, Yesterday, Last 7 days, Week, MTD.

---

## 9. Copy and tone

- **Sentence case** for everything: titles, buttons, tabs, labels, tags ("Needs your attention", "Send nudge").
- Plain, short, direct. The manager is busy, so lead with the number or the action.
- **Subtexts never start with a number.** Write "Waiting for your decision", not "4 waiting".
- Filters read **"Label: Value"** with a colon ("City: All", "Status: Active").
- Comparisons read **"vs Oct"**, **"vs yesterday"**.
- Buttons are verbs naming the action: "Send nudge", "Review", "Approve", "Reassign customers". Every row button in Needs your attention says **Review** unless the action is direct.
- No "View" buttons on rows; the row itself opens the detail. Make the row clickable first, then drop the button.
- AI text explains **why** in at most 3 lines, with the key number in bold.
- Roles: SE (sales executive), CM (cluster manager), VP. Geography: dark store → city → cluster. Don't use other role or area names.
- Toasts: past tense ("Nudge sent to Prateek Jain"). Empty states: say what's empty and what to do next.

---

## 10. Rules

**Do**
1. Use tokens for every colour, font, size, space, radius, shadow, layer and duration. No raw values in components.
2. Use Poppins for words and Geist for every number, with no exceptions.
3. Pad cards 16 on all sides, keep 16 between cards, side by side and down the page.
4. Use 40 controls in page headers, forms and pop-up footers; 32 buttons in table rows, card headers, the top bar (Quick actions) and AI strips. Exceptions: top-bar icon buttons are 40, and segmented controls are always 40, even in a card header.
5. Keep at most **one Primary button per view** (page header or pop-up footer), placed last.
6. Put every table inside a card, end to end, left aligned, with no line after the last row.
7. Show status as a tag with a word from the status map; fill tags in tables, line tags elsewhere (issue chips: always fill).
8. Close pop-ups with the ×; put the main action last at the right of the footer.
9. Give every list, table and chart an empty state.
10. Put AI content on the AI fill and outline, with the sparkle, in an AI card, strip or line.
11. Use the page-header control order: filter chips → period segmented control → pipe → buttons.
12. Write in sentence case; "Label: Value" filters; "vs Oct" comparisons.
13. Give every icon-only button an `aria-label`.

**Don't**
1. Don't put a card inside a card.
2. Don't add shadows to normal cards (only the attention card, menus, pop-ups, sheets, toasts and the selected segment have shadows).
3. Don't use a coloured left stripe on cards or rows.
4. Don't add a line after the last row of a table or list.
5. Don't add a Cancel button to any pop-up that has a × close button, Log out included.
6. Don't add Export buttons to tables.
7. Don't use the old navy greys (`#14224a`, `#111a33`, `#687083`, `#6b7385`, `#8a91a1`) or Inter. They're leftovers from an older look. Use the palette by role: titles and values `#111318`, second lines `#4b5563`, captions and icons `#6b7280` (decided 25 Dec).
8. Don't use green/yellow/red for anything that isn't judged against a target.
9. Don't round pop-up corners less than 20 or side-sheet corners at all.
10. Don't start a subtext with a number.
11. Don't use font sizes off the scale (11, 13, 13.5, 15) or weights above 600.
12. Don't use View buttons on rows.
13. Don't show real personal data.

---

## 11. Common mistakes

| Mistake | Correct |
| --- | --- |
| Using `#e1e3e8` for dividers or `#e9ecf1` for button outlines | `#e1e3e8` (`--color-border-control`) = outlines of controls. `#e9ecf1` (`--color-border-subtle`) = dividers and row lines. `#e8ebf1` (`--color-border-card`) = card outline. |
| Swapping hover and selected blues | `#f4f8ff` = hover and tiles. `#eef3fd` = selected / applied. |
| Using `#6b7280` for second lines | `#4b5563` (text-secondary) = second lines, labels, table headers. `#6b7280` (text-muted) = page subtitle, "/ target", captions, nav group labels. |
| Using `#2f6fe4` or `#163a7f` as the link or selected colour | `#2450a3` is the brand colour for links and selected states. `#2f6fe4` is only the top of the badge gradient (and the blue cohort); `#163a7f` is the darkest chart part and initials. |
| Card padding 20 or 24 | 16. (Pop-up body is 20, side-sheet body 24; those aren't cards.) |
| Shadow on cards | None. |
| Line tags in tables / fill tags in headers | Fill in tables; line (with a dot for status) elsewhere. Issue chips are always fill. |
| 40 buttons in table rows, 32 in page headers | 32 in rows and card heads; 40 in page headers and footers. |
| Numbers in Poppins, or words in Geist | Every number in Geist, count badges included; every word in Poppins. |
| Tabs used for Today / MTD | Segmented control. Tabs are for sub-pages. |
| A segmented control used as a filter with many values | Filter chip with a filter menu. |
| Pop-up with radius 8 or 12 | 20. Side sheet 0. |
| Two Primary buttons in one view | One Primary; the rest Secondary. |
| Right-aligned numbers in tables | Left aligned. |
| "VIEW ALL" in caps | "View all" in normal case, with the large link (`.ds-link--lg`). |
| Status shown by colour only | Always a word in a tag. |
| A Cancel button next to the main action | Remove it; the × closes. |
| Gaps of 14 everywhere | 14 is only for progress rows; use 12 or 16. |

---

## 12. When something is not covered

1. **Look for the closest existing component** and use it unchanged. Most "new" needs are a card + table, a card + progress rows, a pop-up + form, or a side sheet + sections.
2. **Compose, don't invent.** Build from existing tokens and components: a new block is a section card containing existing pieces.
3. **If you need a value**, take it from the scale (spacing, type, radius). If nothing fits, use the nearest token and flag it. Never introduce a raw value silently.
4. **If you need a new pattern**, propose it to the design owner, built from existing tokens. Once approved, add it straight here (tokens, component file, this document) and rebuild. It doesn't have to be in Figma first (decided 25 Dec). Don't ship a one-off.
5. **If the request clashes with a rule** (e.g. someone asks for an Export button or a Cancel button), follow the rule and raise the clash with the design owner.
6. **For behaviour this document doesn't specify** (loading, errors, focus), check section 14. If it's listed there, it's undecided: ask, and don't invent a style.
7. Record every decision you make in this document so the next person doesn't have to guess.

---

## 13. Decisions

Places where the prototype disagreed with itself, and what was decided on 25 Dec. All are settled. **This package wins**: the dashboard still shows the old version in some places until it's updated.

- **C1 and C2 (25 Dec): keep what the dashboard shows.** Cards and KPI cards: outline `#e8ebf1`, no shadow. The newer layer's unused rule (`#e9ecf1` with a soft shadow) is not followed.
- **C4 (25 Dec): Geist for every number, count badges included.** This changes the Field activity big number, progress-row and ranked values, summary-strip counts, ring %, split-bar numbers, chart axis values and the side-nav and tab count badges from Poppins to Geist. The dashboard still shows Poppins in those places until it's updated.
- **C11 (25 Dec): keep the three menu styles** as they are. The single-choice list keeps its shape, but its text is Poppins 14 in palette colours.
- **C22 (25 Dec): "At risk" is yellow everywhere**, amounts included. The dashboard still shows red in two places on Incentives & Payouts until it's updated: the KPI line "13 SEs at risk on the monthly gate" and the amounts in the SE earnings "At risk" column.
- **C18 (25 Dec): no Cancel button when a pop-up has a ×.** The Log out confirm keeps only "Log out" plus the ×.
- **C19 (25 Dec): follow the palette.** Leftover navy text is treated as a bug: `#14224a` and `#111a33` become `#111318` (text-primary); `#687083` becomes `#4b5563` (text-secondary) for second lines such as "13 SEs"; `#6b7385` and `#8a91a1` become `#6b7280` (text-muted / icon-muted). The dashboard still shows the navy in places (e.g. city names in Field activity, the single-choice list, the refresh icon) until it's updated.
- **C6 (25 Dec): keep the three count-badge styles** (nav and tab badges, the alerts badge, the table number badge). Tab badges are light blue on the selected tab and grey on the others (user, 29 Dec 2026); side-nav badges are blue only on the selected item.
- **Fonts: Poppins for words, Geist for numbers, everywhere.** Inter is gone, including from the single-choice list and avatar initials.
- **C27: main KPIs stay 3 + 2** at every desktop width.
- **KPI card head (28 Dec, decided by the design owner): label and value are stacked, with the icon beside them in the top right corner** (`.ds-kpi__text` inside `.ds-kpi__head`). This removes the empty space around the label. The built dashboard still has label and icon on one line with the value below, so it needs this change.
- **Details rows are compact everywhere (28 Dec, decided by the design owner)**: no lines, 10 apart, as in the Evidence card of the payout dispute side sheet. The built dashboard also has a version with lines and 12 of padding (`.kv2r`), which needs to change. One difference from the Evidence card: the label column is 120, not 88, so longer labels stay on one line.
- **History list added (28 Dec, asked for by the design owner)**: it was in the built dashboard's side sheets but missing here. The line between the dots follows the design owner's picture; the dashboard has only the dots.
- **Section titles are one size (28 Dec, decided by the design owner)**: 16 (Heading M) inside a card and above a group of cards, because a group of cards is a section too. Titles outside a card were 20.
- **Side sheets are only title + card sections (28 Dec, decided by the design owner)**: everything in the body goes in a section with a title and a card, including tags, advice, notes and fields.
- **Tooltip added, and fact tiles with numbers and times are 20 (29 Dec, approved by the design owner)**: the built dashboard has only browser tooltips, and its fact tile values are 14.
- **Profile header has no blue band (29 Dec, decided by the design owner)**: the photo, name, tags and buttons are in one row. The built dashboard still has the band with the buttons in it.
- **C16: the cohort tag colours are used everywhere**, including list rings, the profile-header ring and the cohort tag beside a name (which used to be green for every cohort).
- **C9: danger buttons are flat red everywhere**, Log out included.
- **C28: no View buttons on rows.** The row opens the detail. On the dashboard, the discrepancy rows on Incentives & Payouts aren't clickable yet, so make them clickable before removing their View buttons.
- **Kept as shown:** left-aligned table numbers (C5), segmented control (C7), tag corner 4 (C8), disabled at 40% opacity (C10), pop-up title 16/20 (C13), 24 tags beside a name (C20), initials avatar colours (C23), 0 letter spacing on body text (C24), 1120 content width at 1440 (C25), issue-cell spacing (C29).
- **Extensions for the CM wireframes (25 Dec, approved by the design owner).** Three pieces the prototype didn't have, built only from existing tokens, in `components/extensions.html`:
  - **Option cards** (`.ds-choices` > `label.ds-choice` with a radio input): pick exactly one of a few choices whose details must stay visible (Set focus: one incentive or one offer). White, 1px `#e9ecf1`, radius 8, padding 12 16, 8 apart; title Body Strong over a Small line; 16 radio tinted `#2450a3`. Chosen = applied-filter look (`#eef3fd`, outline `#c7d6f6`, blue title). Unavailable = 40% opacity. For short labels use a select + single-choice list instead. This answers open question 5 for radio buttons only.
  - **Calendar day cells** (`.ds-cal`, `.ds-cal__day`): a month view. 7 columns, 8 apart; each day a white cell, 1px `#e8ebf1`, radius 8, padding 8, min height 120 (3 × control). Date in `--number-row`; day status as a fill tag; what the CM changed as blue line tags (may wrap). Today = selected look; weekly off and unplanned days = `#f1f3f7` with muted text.
  - **Note box** (`.ds-note`): a short note inside a card, pop-up or side sheet. Tile fill `#f4f8ff`, radius 8, padding 12 16, Body. **Warning note** (`.ds-note--warning`): `#fff7e6` with a 1px `#ffebc2` border, bold first line in `#7a5a00`, for something to know before acting (a clash with another change). Not a page-level error (open question 2 stays open).
- **Tinted cells and category tree (25 Dec, approved by the design owner).** Two parts the dashboard code has (component guide: "cells tinted green or red", `tree`) but the prototype never restyled; built only from existing tokens, in `components/extensions.html`:
  - **Tinted cells** (`.ds-table--tint`, `td.is-up` / `td.is-down`): a table that compares places (Sales by location). Cell fill = success fill `#e7f6ee` when up 5% or more, danger fill `#fdecea` when down 10% or more, against the earlier period. Every column after the first gets 12 left padding so values don't touch the tint. A key (`.ds-legend` with `i.is-up` / `i.is-down`) sits under the table.
  - **Category tree** (`.ds-tree`, `.ds-tree__item`): pick one category or sub-category to filter a list. Items are side-nav items: 36 tall, padding 0 12, gap 8, radius 8, Body text-secondary, 16 chevron icon-muted; children indented by 12 + 16 + 8; count at the right in `--number-small` text-muted. Hover `#f4f8ff`; current (`aria-current`) `#eef3fd`, Body Strong `#2450a3`. Not used in the CM wireframes today (Products filters by a Category chip instead).
- **Map (27 Dec, approved by the design owner).** `.ds-map` in `components/extensions.html`, built only from existing tokens. Shows where each SE is now (Beat Plans, Live, Map view).
  - Box: `#f1f3f7`, 1px `#e8ebf1`, radius 8, 480 tall (12 × control). A simple drawing with rough positions, not real map tiles.
  - Place (`.ds-map__place`): a dark store. Its pins 4 apart, at most 120 wide before they wrap, with the store name 4 below in Small `#4b5563`.
  - Pin (`.ds-pin`): 20 round with a 2 white outline, in the live map pin colours (section 4): `--visit`, `--calling`, `--travelling`, `--store`, `--idle`, `--alert`. Each pin is a button that opens a 400 pop-up about that SE.
  - A key with counts (`.ds-legend`) always sits under the map. Colour is never the only sign: each pin's `aria-label` gives the name and the status, the pop-up repeats it in words, and a List view of the same SEs is always there.
- **Photo (27 Dec, approved by the design owner).** `.ds-photo` in `components/extensions.html`, built only from existing tokens. A photo an SE took as proof, such as the shopfront on a visit.
  - Frame (`.ds-photo__frame`): full width, 200 tall (5 × control), `#f1f3f7`, 1px `#e8ebf1`, radius 8, photo cover-cropped. The whole frame is a button with an `aria-label`; a 32 white expand mark sits 8 from the top right. Hover outline `#cfd6e2`.
  - It opens an 800 pop-up with the same photo at 16:9 (`.ds-photo--large`).
  - Caption 8 below in Small `#4b5563`: who took it and when. Anything judged (distance from the shop) goes in details rows under it, as line tags.
  - No photo: the same frame, not a button, saying "No photo taken" in Body. When a wireframe has no file to show, a 20 image icon stands in for the photo.
- **Recording player (27 Dec, approved by the design owner).** `.ds-player` in `components/extensions.html`, built only from existing tokens. Listen to one recorded visit or call.
  - A 40 icon button (Play, or Pause while it plays), the line, then the time, 12 apart.
  - Line (`.ds-player__line`): a range input that looks like a progress bar: 8 tall, radius 2, track `#e9ecf1`, brand gradient for the part played, and a 16 round white handle with a 2 `#2450a3` outline. Click or drag to jump.
  - Time (`.ds-player__time`): "04:30 / 12:00" in `--number-caption`, the part played in `#111318`, the rest `#6b7280`.
  - No recording: a sentence that says why ("No recording. The customer did not pick up."), and no player.
- **Gauge (27 Dec, approved by the design owner).** `.ds-gauge` in `components/dataviz.html`, built only from existing tokens. The dashboard already has a gauge and this package named it, but never defined it. Used for the Health score on an SE's page. One change from the dashboard: numbers are Geist (C4). The status words and cut-offs used there (75 and up Healthy, 55 to 74 Needs attention, under 55 Poor) are a proposal, not a rule (open question 16).
- **Pop-up 800 and side sheet 880 (restored 25 Dec).** The prototype has three pop-up widths (560, 800, 1040) and two side-sheet widths (640, 880), set by the design owner on 1 Dec. This package had missed 800 and 880; they are now `--size-popup-wide` (`.ds-popup--wide`) and `--size-sheet-wide` (`.ds-sheet--wide`).
- **Two versions, more common one used:** checked options and checkboxes `#2450a3` (C12); AI strip text 14/22 (C14); every divider `#e9ecf1`, with 16 row padding in pop-up tables too (C15, C17, C26); icon stroke 1.9 (C21); warning % `#7a5a00` (C30). Top bar stays 60 tall and the nav brand row 56.

---

## 14. Open questions

These aren't defined in the current look. Nothing in this package invents them. Please decide.

1. **Loading:** no spinner, loading button, skeleton or page-loading style in the new look (only an older shimmer animation exists).
2. **Page-level error:** no error banner or "couldn't load" state for a card or page.
3. **Focus ring:** only inputs have one (`#2450a3` border + 3px `#e3ebfb`). Buttons, links, tabs, chips, nav items and rows have no visible keyboard focus.
4. **Popover** in the new look. (Tooltip: settled 29 Dec, 7.11b.)
5. **Date picker, radio buttons, file upload:** not in the prototype.
6. **Disabled states** for tabs, segments, nav items, KPI cards and menu options; an **indeterminate** checkbox.
7. **Pressed (active) state** for anything other than buttons.
8. **Tag hover:** tags aren't interactive; confirm that no tag is ever clickable.
9. **Dark mode:** none.
10. **Empty-state grey** `#f6f7fa` is used only there. Keep it, or use `#f1f3f7`?
11. **Exit animations** for pop-ups, sheets and toasts: none today.
12. **Maximum content width** on very wide screens: none today. Should content stop growing at some width?
13. **Toast placement with a side sheet open:** toasts sit above the sheet at the bottom right. Is that intended?
14. **Thresholds for green / yellow / red** on progress rows, rings and KPI status words: the rule (e.g. against "due by now") isn't defined anywhere visible.
15. **Icons per nav item and per KPI:** the prototype uses specific icons, but there's no list of which icon means what. Pick from the Lucide set and keep them consistent.
