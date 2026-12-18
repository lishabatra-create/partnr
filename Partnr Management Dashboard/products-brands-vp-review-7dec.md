# Products & Brands (VP): in-depth review and final structure (7 Dec 2026)

Scope: `#/vpproducts` as rendered today (mod-vpprod.js), all three tabs plus the SKU drawer.
Checked against:
- the VP stories in Features v1.0: VP-21, VP-26, VP-29 and VP-39;
- the CM product stories behind them: CM-56, CM-67, CM-71, CM-94 and CM-95;
- the client Q&A and KPI definitions;
- the 12 Nov and 3 Dec client calls;
- the 20 Nov Category Brand Pulse audit;
- think.md (L/S/V/U/D);
- the section-header skill;
- design-system.md (§6.67, §6.68, §6.69, A3, D11, F6).

Everything below is a design proposal. Nothing is client-confirmed unless the text says so.

**Built and published (7 Dec, v875):** section 6 is now in `js/mod-vpprod.js`. The open decisions in section 9 were settled as recommended and logged as my own calls in design-changelog.md. Period is Today · Week · Month, as on the sibling VP pages. "Set focus SKU" became "Ask for focus day" (a nudge to the CM).

---

## 1. Verdict in one paragraph

The module answers "what sells" and "how is Partnr doing", but only at **cluster level**, for **one fixed period**, and it mostly **describes**. It doesn't explain or lead to an action. A VP can see that Partnr share is low in Hyderabad, but can't see:
- which **city or dark store** drives it;
- whether the cause is **reach, price or stock**;
- what to **push instead**.

The only action available is "Nudge CM", which appears 21 times on the page. There's no "Create campaign" or "Set focus SKU" from a product.

Stock-outs repeat in 6 places. The KPIs change per tab, which the design system forbids for this page (§6.68). Several numbers contradict each other (section 5).

**Rating:**
- Coverage: 5/10
- Reasoning (AI): 3/10
- Repetition: poor
- DS compliance: 6/10

---

## 2. What a VP of Sales needs from this module

The VP owns national Partnr GMV, retail GMV, new customers and unique ordering customers. On this page they need answers to these questions, in this order:

| # | Question | Today |
|---|---|---|
| Q1 | Are we on pace for retail and Partnr GMV this period, and is Partnr share rising? | Partial: no target or pace on the KPIs, no period |
| Q2 | What sells: which categories, brands and SKUs make the money? | Yes (category mix, brand mix, top SKUs) |
| Q3 | Where: which cluster, city and dark store sells best and worst, overall and for Partnr? | Clusters only. No city or dark-store view in any chart |
| Q4 | What changed, and why: reach (fewer buyers), price or discount, or stock? | Only the SKU names and the % change are shown; the reason is never given |
| Q5 | Where is the Partnr opportunity: high category sales but low Partnr share (Sreejith: "normal business high, Partnr low")? | Missing |
| Q6 | What demand are we losing (stock-outs, not in assortment, cancellations, returns)? | Stock-outs and cancellations only. Parts requests, returns and warranty claims are missing |
| Q7 | Do SEs pitch what the AI recommends, and which products convert or don't? | Funnel by cluster and CM. "Pitched often, rarely ordered" products are missing |
| Q8 | What do I do about it: campaign, focus SKU, nudge a CM, flag stock? | Nudge CM only |
| Q9 | What do new customers buy first, and what is bought together? | Missing (M4 and M5 from the 20 Nov audit) |

---

## 3. Element-by-element verdict (think skill)

How to read the codes:
- L = logical for the job
- S = simplest form
- V = should be seen here
- U = understood in 5 s
- D = data right

A fail on L or V means remove. A fail on S, U or D means redesign.

### Header and KPIs
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| Header: Cluster · City · Dark store, no period | ✓ | ✓ | ✓ | ✓ | ✗ | **Redesign.** §6.67 needs the period `.pseg`. GMV with no period can't be read. Product numbers follow the period. |
| Tabs above KPIs, and the KPIs change per tab | — | ✗ | — | ✗ | — | **Redesign.** §6.68 names Products & Brands as "KPIs above tabs, same on every tab". |
| KPI Retail GMV, "7 categories · 37 SKUs selling" | ✓ | ✓ | ✓ | ✗ | ✗ | **Redesign.** No target, pace or delta. The footer is trivia. |
| KPI Partnr GMV, "/ 17.0% share, Up 1.2 points, share against last month" | ✓ | ✗ | ✓ | ✗ | ✓ | **Redesign.** Partnr GMV is a target KPI, so it should show against target and pace. The footer runs to two lines (rule: one). |
| KPI SKUs moving, "15 rising, 15 falling" | ✗ | — | ✗ | ✗ | ✗ | **Remove.** A count of rising SKUs leads to no decision. 15/15 looks like a bug. |
| KPI Lost to stock-outs ₹16.7 L, "709 orders cancelled · stock ran out" | ✓ | ✗ | ✓ | ✗ | ✗ | **Redesign as Lost demand.** "709 orders cancelled" clashes with 1,049 cancelled on tab 3. |
| Products tab KPIs: SKUs selling, Top SKU "TVS Chain", Rising, Running out | ✗ | — | ✗ | ✗ | — | **Remove.** A name isn't a KPI, the value is truncated, and Rising and Running out repeat. |
| Pitch tab KPIs: Pitched 50%, Ordered 32%, Cancelled, Lost to stock-outs | ✓ | — | ✓ | ✗ | ✗ | **Move** into the tab as stat tiles. "Ordered 32% of pitched" sits beside a funnel that says 16% (of recommended). |

### Overview tab
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| AI strip "Partnr share lowest in Hyderabad… Chain Lube runs out at Warangal" with Nudge Ravi + See stock-outs | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep and extend** into the "What changed and why" AI card. Two buttons break "one action per AI line". |
| Category mix by cluster (7 blue shades × 8 rows) | ✓ | ✗ | ✓ | ✗ | ✓ | **Redesign.** Lubricants and Filters are both navy and can't be told apart. Categories are identities, so blue shades don't work (A3). Shares alone hide the ₹. Make it a category × territory table with ₹, share and change. |
| Brand mix (8 bars, Partnr navy) | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep**, but per category. Brand share across all categories mixes batteries with chain kits. VP-21 asks for brand **within** L3 category. |
| Partnr share by cluster, India tick | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep**, add a Cluster / City / Dark store toggle and the Partnr share target. |
| Table "Where Partnr gains and loses" | ✓ | ✗ | ✓ | ✗ | ✗ | **Redesign.** The title is a finding. "+0.0%" should be "pts". Filters show 100% Partnr share, and Electricals show 0.6% Partnr share with +0.0 change. This belongs in the opportunity view. |
| Top SKUs · Rising · Falling (3 cards) | ✓ | ✗ | ✓ | ✓ | ✗ | **Merge** into one "Top SKUs by GMV" card with a Top / Rising / Falling toggle, and add the reason. Headers "Rising" and "Falling" break the header skill. |
| Table "SEs selling the least Partnr" with Nudge CM per row | ✓ | ✗ | ✗ | ✓ | ✓ | **Move up a level** to "CMs by Partnr share" (the VP contacts CMs only). Show the number of SEs below the Partnr target per CM, and list the SEs in the drill. Seven repeated Nudge buttons break the one-action rule. |
| Sales lost to stock-outs (bars) + Running out most | ✓ | ✓ | ✗ | ✓ | ✓ | **Move** to Pitch & availability. Today it repeats the KPI and the tab-3 cards. |

### Products tab
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| All products table (search, category, brand, trend) | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep.** Add a Partnr-only filter, "dark stores selling / out of stock", new vs repeat buyers, and a Total row. "Stock-outs: None" on every top row wastes a column. |
| SKU drawer: 4 tiles, sales by cluster, sales by week (bars) | ✓ | ✗ | ✓ | ✓ | ✗ | **Redesign as the product page** (CM-95). The weekly bars add up to ₹75 L against ₹49 L sales. A trend should be a line. There's no "why it moved / what to do", no top and bottom dark stores, and no city level. |
| Product pictures | ✓ | ✓ | ✓ | ✗ | ✗ | **Fix.** TVS, Rolon and Hero chain kits all show the yellow Partnr-branded pack, which tells the VP they're Partnr. |

### Pitch & availability tab
| Element | L | S | V | U | D | Verdict |
|---|---|---|---|---|---|---|
| Recommended to ordered (3 bars) | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep**, renamed "Pitch funnel". |
| Order rate by cluster | ✓ | ✓ | ✓ | ✓ | ✓ | **Merge** with "Pitching by CM": one table with pitch rate and order rate per CM and cluster. |
| Pitching by CM (Nudge per row) | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep** as the merged table. Actions become row tags (one header action). |
| Why orders were cancelled | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep**, renamed "Cancellations by reason". |
| Stock-outs by cluster | ✓ | ✓ | ✗ | ✓ | ✓ | **Merge** into "Lost demand by territory" with the toggle. |
| Dark stores by sales lost | ✓ | ✓ | ✓ | ✓ | ✓ | **Keep**, inside "Lost demand by territory" at dark-store level. |

---

## 4. What's missing (by priority)

1. **Period control** (Today · Yesterday · Last 7 days · Week · MTD), plus "vs last period" on every delta.
2. **Territory depth:** a Cluster / City / Dark store toggle on every "by territory" view. The VP asked "which cluster, which city, which territory".
3. **Targets and pace** on Retail and Partnr GMV, and a **Partnr share target**. The client sets targets at brand, L3 category and brand × category level.
4. **What changed and why (CM-94 at national level).** Show the SKUs and categories with the biggest ₹ change, each split into **reach** (buyers gained or lost), **price/discount** (₹ per order) and **stock** (days out). This is the core of the user's "what and why".
5. **Partnr opportunity (white space).** Show territory × category cells where category sales are high and Partnr share is low, with the ₹ at stake if they reached the India share. This is Sreejith's "normal business high, Partnr low".
6. **High-attention SKUs.** Three triggers: falling share, stock-outs on high-demand SKUs, and focus or campaign SKUs behind pace (Category Brand Pulse has this; we don't).
7. **Product actions beyond Nudge:**
   - **Create campaign**, pre-filled with SKU, territory and goal. Global campaigns are a management lever, so the VP can create them directly.
   - **Set focus SKU** for a cluster (it flows into the CMs' focus day).
   - **Flag stock** to ops.
   - **Nudge CM.**
8. **Suggested products to push.** Use the client's pitch-list buckets at national level:
   - Partnr alternatives to fast-selling other brands;
   - discounted SKUs not yet bought;
   - SKUs that sell well in similar dark stores but not here;
   - new-customer first-order SKUs.
9. **Pitched often, rarely ordered** SKUs (named in the VP-26 AI line) and **top converting** SKUs.
10. **Lost demand beyond stock-outs:**
    - "not in stock / not in assortment" part requests from SEs (CM-56), shown by SKU and dark store;
    - returns and battery warranty claims by SKU (VP-29).
11. **Brand × L3 category** cut (VP-21, CM-67), with a Partnr row in each category.
12. **KAM note** (VP-39): one muted line, "KAM orders over ₹50,000 are not included: ₹X · N orders".
13. **Customer cut per product:** new vs repeat buyers, first-order basket, and bought together (from order lines, which we already have).
14. **Scale:** about 9,000 SKUs. Search is there. The table also needs a Total row, SKU codes, and ranking by GMV, customers or orders.

---

## 5. Data contradictions to fix (D fails)

| Where | Problem |
|---|---|
| Overview KPI vs Pitch tab | "709 orders cancelled" vs "1,049 orders cancelled". 709 is only the stock-out cancellations, but the label says "orders cancelled". |
| Pitch KPIs vs funnel | KPI "Ordered 32%" is of pitched; the funnel's "16%" is of recommended. Two different denominators sit side by side without saying so. |
| Where Partnr gains and loses | Filters show 100% Partnr share and Electricals 0.6%; change in share prints "+0.0%" rather than points. |
| Brand mix vs category table | Partnr is the #1 brand at 17%, yet it holds under 1% of the biggest category (Electricals, 28%). Possible, but the model should be checked. |
| SKU drawer | Six weekly bars of about ₹12.5 L each (≈ ₹75 L) against ₹49.2 L total sales. |
| Rising / falling | Exactly 15 and 15 at every scope. Looks generated. |
| Lost-demand location | The stock-out KPI says "Most at Mysore MIDC" while the AI says the Hyderabad problem is Warangal. Both may be true, but the AI and KPI should tell one story. |
| Product images | Other-brand chain kits use the Partnr pack image. |

---

## 6. Final structure

**Page header (one row):**
- **Title:** Products & Brands.
- **Controls, at the right end:** period `.pseg` (Today · Yesterday · Last 7 days · Week · MTD) · Cluster · City · Dark store.
- No subtitle.

**KPI row, above the tabs and the same on every tab (4 × `.c5-kpi`).** Clicking a KPI opens its F6 AI note.

| KPI label | Number | Delta chip | Footer (one line) | AI note (what + why) |
|---|---|---|---|---|
| Retail GMV | ₹5.01 Cr / target | ▲▼ vs last period | Status word (A11 scale) · "pace 50% by the 15th" | which categories drove the change |
| Partnr GMV | ₹85.3 L / target | ▲▼ | "Partnr share 17.0%, up 1.2 pts" | which territory or SKU moved Partnr share |
| Lost demand | ₹16.7 L | ▲▼ | "Stock-outs, not in assortment, cancellations" | top SKU and dark store, and whether it's stock or assortment |
| Pitch conversion | 16% of recommended ordered | ▲▼ | "Pitched 50% · ordered 32% of pitched" | which CM or cluster skips the pitch list |

**Tabs:** Overview · Categories & brands · Products · Pitch & availability.

### Tab 1 · Overview (exceptions first; answers Q1, Q4, Q5, Q8)
1. **What changed and why** (AI card, full width, 3 tiles). Each tile gives one mover, its reason and one action. Examples:
   - "Partnr Chain Lube down ₹2.1 L in Hyderabad. Stock: out 9 of 14 days at Warangal Station Road. **Flag stock**"
   - "Exide 4Ah up 37%. Reach: 41 new buyers in Maharashtra after the battery offer. **Create campaign** (extend to Chennai)"
   - "Partnr 20W40 share falling in North Cluster 2. Price: Castrol discounted 8%. **Set focus SKU**"
2. **Partnr share by territory.** Bars, with a Cluster / City / Dark store toggle, an India tick and a target tick. A row opens that territory filtered.
3. **Partnr opportunities** (table). Columns:
   - territory
   - category
   - category GMV
   - Partnr share vs India
   - ₹ at stake
   - action tag: Create campaign or Set focus SKU

   Sorted by ₹ at stake. This is the "normal business high, Partnr low" view.
4. **High-attention SKUs** (table). Columns: SKU, trigger tag (Share falling, Stock-out, Campaign behind), ₹ impact, worst territory, action tag. Capped at 10, with View All.
5. **Top SKUs by GMV** (one card). A Top / Rising / Falling toggle; each row shows the reason in its second line.

### Tab 2 · Categories & brands (VP-21; answers Q2, Q3)
1. **GMV by category** (table, one row per L3 category). Columns: GMV, share, change, Partnr share, Partnr change in pts. A Cluster / City / Dark store toggle switches to a category × territory heatmap.
2. **Brand share by category.** Pick a category; brand bars follow, with Partnr in navy and the competitor that leads that category named.
3. **Partnr share trend.** A line over 12 weeks, India vs the selected territory, with the target as a dashed line.
4. **CMs by Partnr share** (table). Columns: CM, cluster, Partnr share, change, SEs below the Partnr target, one action tag (Nudge CM). The row drill lists the SEs.

### Tab 3 · Products (answers Q2, Q9; scale)
1. **All products** (table). Search, Category, Brand, Partnr only and Trend filters, Rank by, Total row.
   - **Columns:** SKU (picture, name and code), category, GMV + share, growth, buyers (new/repeat), dark stores selling, out of stock.
2. **Product page** (`#/vpproducts/<sku>`, from a row). It follows CM-95, at national level:
   - stat tiles;
   - **Why it moved** (reach, price, stock);
   - sales trend (line);
   - sales by territory with the toggle;
   - top and bottom dark stores;
   - first-order share and bought together;
   - actions: Create campaign, Set focus SKU, Flag stock.

### Tab 4 · Pitch & availability (VP-26, VP-29, CM-56; answers Q6, Q7)
1. **Pitch funnel**: recommended → pitched → ordered, with the step rates.
2. **Pitch rate by CM**: one merged table with pitch rate and order rate. One row per CM, cluster under the name.
3. **SKUs by pitch conversion**: a toggle between "Pitched often, rarely ordered" and "Best converting".
4. **Lost demand by territory**: a Cluster / City / Dark store toggle; stock-outs, not in assortment and cancelled ₹; the SKU most often missing.
5. **Cancellations by reason**, beside **Returns and warranty claims by SKU**.
6. A muted KAM line at the foot.

**Removed or moved:**
- the SKUs-moving KPI;
- the per-tab KPI rows;
- the separate Rising and Falling cards;
- the Overview stock-out card (moved to tab 4);
- Order rate by cluster (merged);
- Stock-outs by cluster (merged);
- the SE-level Partnr table (moved into the CM drill).

**Repetition after the change:** stock-outs appear once as a KPI and once in tab 4. Partnr share by territory appears once, on tab 1.

---

## 7. AI rules for this module

- **Every AI line:**
  - says what happened, with one number;
  - gives the why as one of three reasons (reach, price/discount, stock), or pitching for tab 4;
  - offers one action.
  - It has no "Why" label (memory rule) and runs to 2 lines, 3 at most.
- **Actions the VP can take here:**
  - **Create campaign**: global, pre-filled with SKU, territory and goal; opens Campaigns.
  - **Set focus SKU**: for a cluster; CMs see it in their focus day.
  - **Flag stock**: to ops.
  - **Nudge CM.**
- **Suggestions, not just alerts:**
  - where Partnr is weak, name the Partnr SKU that replaces the leading competitor in that category;
  - where a SKU rises in one cluster, suggest copying the offer to similar clusters.

---

## 8. Design-system compliance (measured on the render)

| Rule | Status | Fix |
|---|---|---|
| §6.67 period `.pseg` on pages whose numbers follow the period | ✗ missing | Add it, in the header row, left of the filters |
| §6.67 VP filters: Cluster · City · Dark store | ✓ | — |
| §6.68 KPIs above tabs for Products & Brands, the same on every tab | ✗ tabs first, KPIs differ per tab | One KPI row above the tabs |
| §6.69 KPI card: one footer line, about 155px tall | ✗ Partnr GMV and Lost to stock-outs have two lines (about 190px) | One footer line |
| §6.69 KPI value is a number | ✗ "TVS Chain" (truncated name) | Remove that KPI |
| §6.69 cards 8px, 1px #e8ebf1, no shadow, titles 18/500 sentence case | ✓ | — |
| Section-header skill | ✗ "Where Partnr gains and loses" (finding), "Rising" and "Falling" (no measure), "Why orders were cancelled" (question), "SEs selling the least Partnr" (finding), "Recommended to ordered" | Use the section 6 titles: Partnr opportunities, Top SKUs by GMV, Cancellations by reason, CMs by Partnr share, Pitch funnel |
| Card subtitles (`ds-hsub`, one line, no numbers) | ✗ none; the old `card()` signature has no sub | Move to the shared `card(t, sub, …)` |
| A3 data colours: one primary blue for the measure; categories aren't shades | ✗ the category mix uses 7 blue shades | Category × territory table/heatmap; one blue for bars, navy only for Partnr (highlight) |
| §1.4d solid chart colours, gradient only on progress bars | ~ the ranked bars use the progress gradient | Acceptable for amount bars. The drawer's weekly bars should be a line |
| AI: at most one action per line | ✗ Overview strip has 2 buttons | One action, the other in the AI card tiles |
| One header action, actions as tags in tables | ✗ 7 + 7 + 8 "Nudge CM" buttons | Row action tags; Nudge from the drill |
| Sub-headings 14/600 sentence case | ✗ "RUNNING OUT MOST" uppercase label | Sentence case |
| D11 table = one white container, framed 8px; no divider after the last row | ✓ | — |
| Numbers in Geist, tabular | ✓ | — |
| No left strokes, no Partnr tag | ✓ | — |
| Drawer vs page | ~ The CM has a product page (`#/products2/<id>`); the VP gets a thin drawer | VP product page (section 6, tab 3) |

---

## 9. Decisions needed from you

1. **4 tabs, or keep 3?** The proposal adds "Categories & brands" so that VP-21 has room.
2. **Can the VP create a campaign straight from a product?** This assumes global campaigns are a management lever. Or should it only open a pre-filled request?
3. **"Set focus SKU" for a cluster:** is this a VP lever, or CM-only (the focus day is the CM's lever)?
4. **Default period:** MTD (matches targets) or Today?
5. **Data we don't have yet:** stock per dark store, not-in-assortment requests, and price realised. Until then these show sample data, marked as sample.
