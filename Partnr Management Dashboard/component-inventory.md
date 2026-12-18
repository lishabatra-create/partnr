# Component inventory

Crawled on 1 Dec 2026 across 31 pages and tabs: 106 distinct card and tile patterns in the code today. They collapse into the families below.

The Figma build covers every family. Each module then swaps its own versions for the family component.

**Status key**
- **In system:** the block exists; only the module copies need replacing.
- **Variant:** the block exists but needs a variant.
- **New:** not in the system yet.

| # | Family (system block) | Copies in the code today | Where | Status |
|---|---|---|---|---|
| 1 | **KPI card** (D1) | 8 versions: `kpi-ai`, `ov-k`, `tg3-kc`, `cx-k6`, `sa-kpi`, `in2-kc`, `st-kc`, `crit` | every module | In system. Merge the 8 into 1. |
| 2 | **Stat tile** (D10) | `ov-ft`, `sa-ac`, `gm-op`, `neg-n`, `bx-lmk`, small `c5-kpi` (Products, Orders, Settings) | Overview, Analytics, Customers, Orders, Beat, Settings | In system. Merge 6 into 1, plus the stat row. |
| 3 | **Needs your attention** (G1 list, G2 summary + table) | 9 versions: `c5-na`, `t2-needs`, `bx-iss`, `vc-rev`, `cm-need`, `or3-attn`, `in2-att`, `ng-need` ("Needs your nudge"), Analytics `sa-c` | 9 modules | In system. Each module picks G1 or G2. |
| 4 | **AI card / side panel / strip / list / KPI note** (F1 to F6) | `cx-oi`, `in2-ai`, `tg3-do`, `t2-sum3`, `b6-ai`, `pb3-ai`, `cq4-todo`, `or3-aic`, KPI notes | 8 modules | In system. Map each to F1 (card), F2 (side panel) or F3 (strip). |
| 5 | **Table card** (D11) | 17: All SEs, Territory performance, Leaderboard, All visits / calls, Conversion by SE, Nudge log, All campaigns, Progress by, Allocated targets, Change requests, All schemes, Order log, Orders by geography, Sales by location, Sales by SE, Reports, Call history | every module | In system. Apply `tcard` everywhere. |
| 6 | **Chart card** (E8 + E3 / E4 / E5 / E6) | Order trend, Weekly orders, Avg sales by plan, Team GMV, Pace over time, Sales vs target, Sales target by week, Daily progression, Daily sales, What's selling, Category / brand mix | Team, Beat, Orders, Targets, Products, Overview | In system. Needs one chart-card wrapper. |
| 7 | **Split bar with key** (E12) | Team health, Customer base, Team composition, Nudge outcomes, Campaigns by status, Gate status by cohort | Overview, Team, Nudges, Campaigns, Incentives | In system. Merge 6 into 1. |
| 8 | **Progress bar** (E1) | `sbar`, `prog`, `cqa-bar`, `bx-cbar`, `tg2-cb`, money bar | 7 modules | In system. One height (8), one corner (2), state colours. |
| 9 | **Item card** (grid of records) | Campaign card `cqa-card`, leadership nudge `ng-vc`, drive card `in2-dc`, SE earnings card `in2-ec6`, nudge rule `ng-rc`, scheme card | Campaigns, Nudges, Incentives | **New.** Title + pill + one meta line + one bar + icon actions, 20 padding. |
| 10 | **Ranked list** (E9) / **list rows** (D7) | Leaderboard `pi3-lbc`, Top earners (podium), Top selling products, Top SEs on beats `b6-row`, Coaching list, Follow-ups due | Team, Overview, Beat, Nudges | In system. Podium becomes a ranked list (decide). |
| 11 | **Map card** (E10) | Customer coverage `cx-geo`, Today's beat execution `bx-live`, Live team availability, Today by territory | Customers, Beat, Team | Variant: map + side panel (`gm-panel`). |
| 12 | **Gauge** (E11) | Field activity `ov-ex` | Overview | In system. |
| 13 | **Settings / form section** (C5 + C6) | `st-sec`, nudge rule groups `ng-rgp` | Settings, Nudges | Variant: a form section card. |
| 14 | **Checklist card** | Visit checklist, Call checklist `vc-ck` | Visits & Calls | **New.** Step list with a state dot, a count and a one-line reason. |
| 15 | **Conversation list + thread** | `cm-l`, `cm-m` | Communications | **New.** Inbox list (person cell, last message, time) and a thread pane. |
| 16 | **Pop-up** (H1 to H3), **drawer** (H4 to H5) | About 68 pop-ups and 40 drawers (`popups-review-1dec.md`) | every module | In system. Apply the v2 section sub-cards. |
| 17 | **Tabs + page header + toolbar** (B3, B4, C3) | Every page; the header drops City / Dark store under the title on 16 pages | every module | In system. Fix the header once. |
| 18 | **Status pill / tag** (D3, D4) | `badge`, `tmx-pri`, `in2-cat`, `tn-afk`, `tg2-gap`, cohort | every module | In system (v2: one 6px pill). |
| 19 | **Tooltip / toast** (v2) | `cap-tt`, `vt-*`, `toast` | every chart, every action | In system (v2: light). |
| 20 | **Empty state** (D8) | `in2-emp`, `P.empty`, plain notes | every module | In system. |

**Decisions needed**
- **Podium (This week's top earners):** keep it, or turn it into a ranked list?
- **Item card:** OK to make it one component for campaigns, drives, schemes, nudges and SE cards?
