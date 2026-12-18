# Products & Brands: module analysis (20 Nov 2026)

Scope: `#/products` (`pdRender`, `mod-analytics.js` 288–410), its legacy `?view=` pages (partnr, kam, matrix, brandmatrix, drops, attention, skus, geo) and the SKU page `#/sku/<id>` (`skuPage`, `mod-analytics.js` 646+). CSS: `.pd-*` in `css/refresh.css`.
Checked against: `CLAUDE.md` (12 Nov client facts), memory notes (client-confirmed, KPI definitions, relevance first, campaign types, recordings), the Nov 9 Q&A PDF, `design-system.md` §1.5b / §6.33 / §6.35, `field-ops-audit-17nov.md`, `campaigns-concept-analysis-18nov.md`, `command-centre-v2-spec.md`, the SE app (`~/Downloads/Partnr Sales App/index.html`), the 10 Nov recordings (frames extracted), and the live prototype on :5191 (MTD view, read 20 Nov).

Scoring follows think.md: L logical · S sensible · V should the CM see it here · U understood in 5 s · D data right. ❌ on L or V removes the element.

---

## 1. What the module is for

**Who:** the Cluster Manager, in the office, one cluster (NC1 · North, 7 cities, 18 dark stores, ≤ 50 SEs).
**What the CM can control:** which SEs to call or nudge, which SKUs SEs pitch (Push SKUs, 10–15 from live offers, this morning before 10:00 or tomorrow, §6.35), a focus day (Reactivation · New customers · Partnr brand · Regular cycle), a local campaign or incentive *request* (SEP / VP approve).
**What the CM cannot control:** prices, offers and discounts (pricing team), the catalogue and recommendation rules (central; open question in the Q&A PDF), stock (store ops), global campaigns (management), organic customers (back end).

So this page is not a merchandising report. It answers product questions only as far as they move one of the four target KPIs and end in one of those levers.

The CM's questions, in priority order:

| # | Question | KPI it serves | Lever |
|---|---|---|---|
| 1 | Am I on track for **Partnr GMV**, and where (city / dark store / SE) is Partnr share falling short? | Partnr GMV (target) | Push Partnr SKUs, Partnr focus day, nudge / call the SEs behind |
| 2 | Which categories or SKUs lost the most ₹ this period, and is it **reach** (fewer customers buying) or **basket** (smaller orders)? | Retail GMV, unique ordering customers | Reach → nudge SEs whose customers stopped; basket → push SKUs |
| 3 | Is a drop caused by something **outside my SEs' control** (stock-out, price, offer ended)? | Retail GMV | Not an SE action: flag to store ops / escalate. Stops the CM from nudging for nothing |
| 4 | Which SKUs should my SEs pitch this week? (live offers × what customers in my stores buy or stopped buying) | Partnr GMV, retail GMV | Push SKUs |
| 5 | Is a running product campaign (global or local) landing in my stores? | Campaign goal | Lives in Campaigns; this page only links |
| 6 | What sells to *new* customers (first-order basket)? (assumption: useful for the new-customer drive) | New customers | Push SKUs for the new-customer offer |

Not a CM question: GMV share of each category as such, a category's share of All-India, gross margin, the full SKU catalogue, KAM detail (KAM is excluded from retail and not the CM's target, per the KPI definitions).

---

## 2. Inventory of the current page

Live values below are from :5191, MTD vs Oct same days.

### 2a. `#/products` main page

| Element | Data used | L S V U D | Verdict | Reason |
|---|---|---|---|---|
| Page filters: period, City, Dark store, Category, Brand | `P.S.f`, `P.per()` | ✅✅✅✅✅ | **Keep** | Needed for drill-down. Category/Brand filters duplicate the Show segmented control and breadcrumb; keep Category/Brand only as search, not dropdowns (assumption). |
| AI "What changed and why" (3 biggest SKU ₹ drops, Why line, one action) | `skuVal`, `skuBuyers`, `stockOk` | ✅⚠️✅⚠️❌ | **Change** | Right idea (exceptions first, cause, one action). But: (a) all 3 items say "45 / 46 / 48 SEs have customers who stopped": that is the whole team, so the action "Nudge SEs" = nudge everyone, which violates the nudge cap (§6.33: ≤ 2 system nudges per SE per day, prioritised); (b) "Noida Sec 63 and Sonipat account for 18% of it" says the drop is *not* concentrated, which is the opposite of what the line implies; (c) items are SKU-level only, so a category-wide fall (Transmission −₹3.2 L) is shown as two chain-kit SKUs. Rewrite: group by the level where the drop concentrates (category, store or SE), lead with the ₹ and the cause type (reach / basket / stock), and pick the lever from the cause (see §6). |
| KPI 1 Partnr GMV (₹16.1 L, ▲1.2%, "24.8% of retail · target needs 18.0%") | `m4().partnr`, `ptgt / tgt` | ✅⚠️✅❌⚠️ | **Change** | Partnr GMV is a target KPI, so it belongs. But it compares share to a *share* ("target needs 18%"), not ₹ to the ₹ target and pace (50% by the 15th rule). At 24.8% vs 18% it reads as "ahead" while the ₹ pace is not shown at all. Show ₹ vs target, pace and "Today ₹X of ₹Y" like Command Centre (§6.35). |
| KPI 2 Unique customers (1,557) | `m4().cust` | ✅✅✅⚠️❌ | **Keep, fix data** | Target KPI. Data wrong: category rows sum to 1,558, i.e. no customer buys from two categories (see §4). |
| KPI 3 Retail GMV (₹64.8 L, footer unique orders) | `m4().gmv` | ✅✅✅✅⚠️ | **Change** | Needs target and pace, not only ▼5.4% vs last month. Same number as Command Centre must match exactly. |
| KPI 4 "SEs selling" (38 of 48) | `REACH` random 0.2–0.8 × SEs | ⚠️❌⚠️❌❌ | **Change** | Client's measure is **"Unique POCs (onboarded by)"**: SEs whose *onboarded* customers bought (recording 3, Category Brand Pulse). Ours is a random reach factor. At category level it is 34–38 of 48 everywhere, so it carries no signal. Rename to the client's definition; at page level replace with "SEs with no Partnr sale this month" (an actionable count) – assumption. |
| New customers KPI | — | — | **Add** | The 4th target KPI is missing. Client PULSE shows New customers and First-time this month next to Partnr GMV (recording 2). |
| Controls: Show (Category · Subcategory · Brand · High-attention SKUs), View (Product · Dark-store), Partnr only | `pdQ` | ✅✅✅✅✅ | **Keep, change taxonomy** | Mirrors the client's Category Brand Pulse. But the client's top level is a **supercategory** that already splits Partnr: Engine Oil Multibrand · Spares Multibrand · Partnr Engine Oil · Partnr Spares (recording 3). Our 6 categories (Lubricants, Brake parts …) don't exist in their data. Add a Compare control (Today vs same day last week · Today vs yesterday · MTD vs LMTD), as in the client tool. |
| Title + period | `P.per()` | ✅✅✅✅✅ | Keep | |
| Biggest ₹ drops / gains chips | rows `d` | ✅✅✅✅⚠️ | **Keep** | Same as the client tool; fastest read of where the ₹ moved. Merge with the AI strip so the same drop isn't stated twice. |
| Table: # · name · Unique customers · Unique orders · Retail GMV · SEs selling · GMV share | `m4` | ✅⚠️✅✅❌ | **Change** | Keep the client's columns, but (a) add **Partnr share** at category/brand level (that is what the CM is judged on); (b) GMV share is the least useful column (it never drives an action) – keep last, narrow; (c) client's table has a **Total row** and a separate **KAM block** under it – we moved KAM to a card (fine). |
| High-attention SKUs (Show = att) | top 50 by ₹ drop | ✅✅✅✅⚠️ | **Keep** | Good exception list. The flag rule in `data.js` (growth < −8% or stock-out or Partnr growth < 2%) differs from the page's rule (biggest ₹ drop): one rule only. |
| Dark-store heatmap | `m4` per store, tinted by GMV change | ✅✅✅⚠️⚠️ | **Keep** | The client tool has the same "Cluster view". For a CM, columns = 18 dark stores (or 7 cities) is the right grain. Tint is by GMV change even when the metric shown is customers; label says so but it's still confusing. Tint by the shown metric. |
| KAM card (₹8.91 L, 4 orders, 13.8% of retail) | `D.orders` kam, `daysAgo <= 9` | ⚠️✅❌✅❌ | **Cut from this page** | KAM is not in retail GMV and not a CM target. Window is the last 9 days but labelled MTD (§4). Keep a single muted line "KAM orders kept out: ₹X · N orders" under the table (the client tool does this) and the full list in Orders. |
| Footnote (modelled data, ₹5k noise rule, freshness) | | ✅✅✅✅✅ | Keep | |

### 2b. Legacy views still reachable by URL (`?view=`)

| View | Verdict | Reason |
|---|---|---|
| `partnr` – Partnr GMV, "Partnr Switch shops", "Partnr 20W40 Switch Drive" KPI, share by category / city, Partnr SKUs table, hard-coded "Nudge SEs to pitch 20W40", Partnr share by dark store, Partnr incentive leg by SE | **Merge then cut** | Partnr share by dark store (RAG vs target) is the most useful Partnr view and should become a section of the main page. Incentive leg by SE duplicates Incentives; campaign KPI duplicates Campaigns; the hard-coded SKU button is wrong for any other month. Linked from the Partnr KPI card. |
| `kam` | **Move** to Orders (filter "KAM") | Not a CM KPI. |
| `matrix`, `brandmatrix` (Products × clusters) | **Cut** | CM has one cluster; "× clusters" is a national view. Dark-store heatmap replaces it. |
| `drops` (who stopped buying a SKU) | **Merge** into SKU page | The "who stopped" list is the action list for reach drops; it belongs on the SKU page, grouped by SE. |
| `attention`, `skus`, `geo` | **Cut** | Replaced by Show = High-attention, table at SKU level and the heatmap. |
| `natShare` (scope share of All-India), `unmFrac` | **Cut** | Reference numbers without a decision. |

### 2c. SKU page `#/sku/<id>`

| Element | Verdict | Reason |
|---|---|---|
| AI "Why it moved, and what you can do" + Nudge SEs · Set a focus day · Propose local incentive | **Change** | Good. Add **Push this SKU** (the real product lever, §6.35) and make it primary when the SKU is on a live offer; focus day has no SKU option, so "Set a focus day" only fits Partnr SKUs (Partnr brand focus). |
| KPIs GMV · Orders · Customer penetration · Share of category ("POC contribution: N SEs") | **Change** | Penetration (buyers ÷ mechanics in scope) is the best reach metric: keep. Share of category: cut. |
| Weekly GMV trend W39–W46 | Keep | Shows whether the drop is new or a trend. |
| Geographic contribution by city + By dark store table | **Merge** into one dark-store table with change | Two views of the same split. |
| Top SEs selling | **Change** to "SEs: sold · stopped customers · not pitched" | Who to nudge, not who to praise. |
| Associated campaigns & offers | Keep (link to Campaigns) | Tells the CM if the SKU is pushable. |
| Recommendation opportunities (mechanics likely to buy) | **Change** | Show count + SEs; individual mechanic lists belong to the SE app pitch list, not the CM. |
| Order history table | **Cut** (link to Orders filtered by SKU) | Not a CM decision. |

---

## 3. Gaps against sources

| # | Gap | Source |
|---|---|---|
| G1 | Top level should be the client's **supercategory** (Engine Oil Multibrand · Spares Multibrand · Partnr Engine Oil · Partnr Spares), drilling to sub-category (e.g. Battery) → brand (Exide) → SKU. Ours invents 6 categories. | Recording 3 (Category Brand Pulse), frames at 0 s and 40 s |
| G2 | **Compare modes**: Today vs same day last week, Today vs yesterday, MTD vs LMTD, custom range; **Rank by** (Retail GMV, Unique orders …). Ours ranks by GMV only and compares only via the global period. | Recording 3 |
| G3 | **"Unique POCs (onboarded by)"**, not "SEs selling". | Recording 3; credit rule in the KPI definitions (SE credited when he enters the mechanic's phone at onboarding) |
| G4 | **New customers / first-time this month** missing from this page, though Partnr new customers is a cohort gate (Green / Blue). | KPI definitions; recording 2 (PULSE) |
| G5 | **Dark-store type** filter (Franchisee DS · Partnr 8L plan DS · Other DS). Partnr plans differ by store type (assumption). | Recording 2, PULSE "Show only" |
| G6 | **Push SKUs** (the CM's only product lever) is not reachable from this page; it lives on the Beat Plans header. The page's actions are Nudge / Check stock only. | design-system §6.35; campaigns-concept-analysis §3 |
| G7 | **Recommendation buckets** (bought before & on offer now · discounted never bought · Partnr with discount · Partnr without discount) are what the SE actually sees; the CM page never shows whether SEs pitch them or whether pitched SKUs convert. | Q&A PDF rows 43–44; SE app "Recommended / Partnr" product tabs and "Pitches & offers made" in visit summaries |
| G8 | **Pitch evidence**: AI visit review checks "did the SE pitch Partnr brand products, mention current offers". A product page should show "Partnr pitched in X% of visits" per SE (assumption: data from visit AI). | Q&A PDF (visit AI review); 12 Nov call (good behaviour = pitching Partnr / more spares) |
| G9 | **Catalogue scale**: ~9,000 SKUs. SKU level must be search + top-N + exceptions, never a full list. Our sample has 37. | Q&A PDF row 43 |
| G10 | **Stock-outs** are a cause the CM can't fix (complaints: out of stock). The page must route them away from SE nudges. Present partly ("Check stock" goes to the SKU page, which has no stock action). | 12 Nov call (bad visit = complaints about out of stock); §6.33 |
| G11 | **Brand / category mix per SE** with a team tick and **category movers** were asked for in the field-ops audit. Movers exist; per-SE mix does not. | field-ops-audit-17nov §7 (Salestrack, Category Brand Pulse) |
| G12 | **Partnr tags per customer** ("Partnr oil", "Ordered 1–16 Oct") in the SPOC tracker: the client thinks of Partnr at customer level too. | Recording 1 (SPOC Week 3 Tracker) |
| G13 | **OPD qualifying (₹1,500+)** orders: a basket-size measure the client tracks; relevant to "smaller orders" diagnosis. | Recording 2 (PULSE) |
| G14 | Product **campaigns** (global, product-specific) must be visible as read-only with how the CM's SEs do on them; the page has no link except via the SKU page. | partnr-campaign-types memory (18 Nov) |

---

## 4. Data contradictions and unrealistic numbers

| # | Finding | Where |
|---|---|---|
| D1 | Category unique customers sum to 1,558 vs page total 1,557: implies no customer buys from more than one category. Real mechanics buy oil + spares together; the total should be well below the sum. | `m4` (`cust × 0.72` per group only) |
| D2 | "45 / 46 / 48 SEs have customers who stopped buying" a single chain kit, out of 48 SEs. Every SE losing the same SKU is implausible and makes the Nudge action team-wide. | `skuBuyers` (stopped = bought 10–45 days ago, nothing in last 9) — window too loose |
| D3 | "Top 2 stores account for 17–19% of the drop" across 18 stores ≈ an even spread; the line is presented as a location cause. | `pdWhy` |
| D4 | "SEs selling" is `nSE × random(0.2–0.8)` and its comparison is derived from the GMV ratio; every category reads 34–38 of 48. | `prep()` `REACH`, `m4` `pocsC` |
| D5 | Orders/customers comparisons are back-solved from GMV change (`orders / r^0.9`), so customers, orders and GMV always move in the same direction: the reach vs basket diagnosis can never come out "basket". | `m4` |
| D6 | KAM card says "MTD" but uses `daysAgo <= 9`; 4 orders = ₹8.91 L (avg ₹2.2 L) = 13.8% of retail. Client national KAM was 8 orders / ₹20 L against ₹2.56 Cr retail (≈ 8%) for 4 days across all clusters; one cluster at 13.8% looks high. | `pdKam`; recording 3 |
| D7 | Partnr share 24.8% of retail. Client national Partnr = 16.3% (11.3% engine oil + 5.0% spares), Bangalore 13.3% (recording 3). 24.8% is about 1.5× the real level and makes the target (18%) look easy. | live page vs recording 3 |
| D8 | Campaign seed data: Partnr 20W40 Switch Drive `ses: 140`, Win-back `ses: 174`, Brake Booster `ses: 62` — more SEs than the CM has (48; max 50). | `data.js` 475–479 |
| D9 | Push SKU offer "Partnr Dhamaka" says 62 SKUs; the sample has 12 Partnr SKUs. | `mod-beat.js` 1127 |
| D10 | Two "high attention" rules: `data.js` (growth < −8%, stock-out, Partnr growth < 2%) vs page (largest ₹ drop, top 50). Counts won't match between the SKU table badge and the Show tab. | `data.js` 147, `pdRows` |
| D11 | Gross margin on Analytics uses illustrative 22% / 9% rates; the SKU/brand pages show no margin — fine, but don't import it here. | `mod-analytics.js` 46 |
| D12 | Filters category is tagged "Partnr" (only 2 Partnr filter SKUs in sample) and shows SEs selling "12 —"; a whole category being Partnr-only is a sample artefact. | `D.skus` |
| D13 | Scale check (assumption): ₹64.8 L retail MTD (20 days) for 48 SEs ≈ ₹1.35 L per SE. Client national: ₹2.56 Cr in 4 days for ~346 POCs ≈ ₹74 k per SE per 4 days ≈ ₹3.7 L per 20 days. Our cluster looks ~2.5× too low vs national run-rate (could be seasonal; confirm). | recording 3 |

---

## 5. Overlap with other modules

| Content | Now in | Should live |
|---|---|---|
| Sales by category, split Partnr / Campaign / Other | Command Centre "What's selling"; Overview reuses it; Home `catWin` | **Command Centre** keeps the one-glance chart; each bar links to Products filtered to that category. Products must use the same windows so totals match (`catWin` comment says so; confirm KPI parity). |
| Partnr GMV KPI | Command Centre headline, Products KPI, Partnr view, Incentives | Command Centre owns the target/pace; Products shows the **same number** and explains *where* (store/SE/category). |
| Partnr incentive leg by SE | Products `?view=partnr`, Incentives | **Incentives** only. |
| Push SKUs to pitch | Beat Plans header (`mod-beat.js`) | Stays on Beat Plans (it is a beat lever), but **Products opens the same dialog pre-filled** with the SKUs the CM is looking at. |
| Product campaigns (global + local) | Campaigns; SKU page "Associated campaigns" | **Campaigns** owns performance; Products shows a chip "On offer · in campaign X" per SKU. Local campaign request with products starts from Products (pre-fills SKUs). |
| Top SKUs per customer | Customer page (`mod-cxsku.js`) | Customer page. Products' drill ends at the customer by linking there. |
| Brand/category mix per SE | Nowhere (asked in field-ops audit) | **SE profile** (mix vs team, Partnr share). Products shows SE rows only as the last drill level for one category/SKU. |
| Who stopped buying a SKU | `?view=drops` | SKU page, grouped by SE (action list). |
| KAM | Products card + `?view=kam` | Orders (filter) + one muted line on Products. |

---

## 6. Proposed structure (top to bottom)

Page title "Products & Brands"; filters: period, Compare (Today vs same day last week · Today vs yesterday · MTD vs LMTD), City, Dark store, Dark-store type (assumption, G5). Breadcrumb carries the drill.

1. **AI "What changed and why"** (`.pd-why`, AI card §1.5 `--ai-fill` + `--ai-border`, max 3 items). Each item = one ₹ change at the level where it concentrates (supercategory, store, or SE group), never three SKUs from the same category. Line 1: name + ▼ ₹X (red) + Partnr chip. **Why** line states the cause type in plain words:
   - *Reach* (fewer buying customers) → names the N SEs (cap 10, worst first) → action **Nudge these SEs** (pre-written, editable).
   - *Basket* (same customers, smaller orders) → action **Push SKUs** (opens the §6.35 dialog pre-filled).
   - *Supply* (stock-out / offer ended) → no SE action; **Flag to store ops** (assumption: a logged note, not a ticket system).
   Show nothing rather than a weak item (drop under ₹5,000 or spread evenly across stores).

2. **KPI row** (`P.kpi`, §6.6, 4 cards, Geist numbers, status-coloured subtext per §1.5b): **Partnr GMV** (₹ vs target, pace, "Today ₹X of ₹Y", share of retail) · **Retail GMV** (vs target, pace; footer unique orders) · **Unique ordering customers** (vs target) · **New customers** (vs target; first-order basket link). Numbers identical to Command Centre.

3. **Partnr by dark store** (one card, `.pd-hm` style heatmap or table with soft status pills "On pace / Slightly behind / Behind" §1.5b): rows = 18 dark stores grouped by city, columns = Partnr GMV vs target, Partnr share, Partnr buying customers, SEs with no Partnr sale. Sorted behind first, but shows who is on pace too (campaign feedback 18 Nov). Row → that store's SEs. Card action: **Set Partnr focus day** (Beat Plans `bxFocus`, preset "Partnr brand", stores pre-selected).

4. **Main product card** (`.pd-main`, as today): controls (`.pseg` Show: Supercategory · Sub-category · Brand · High-attention SKUs; View: Product view · Dark-store view; Partnr only switch; Rank by), title + period, **₹ drops / gains chips** (`.pd-chip`), then:
   - **Table** (`P.table`, tinted header): # · name (+ Partnr chip) · Unique customers · Unique orders · Retail GMV · Partnr share · Unique POCs (onboarded by) · GMV share; each value with its change; **Total row** on top; one muted KAM line below.
   - **Dark-store view** (`.pd-hm`): rows = current level, columns = dark stores or cities; tint by the shown metric.
   - Multi-select rows → bulk actions: **Push SKUs** · **Request local campaign** (pre-fills products and scope; goes to SEP / VP).

5. **SKU page** (drill end for products): AI "Why it moved" (cause type as above) → KPIs GMV · Buying customers · Penetration · Offer status → weekly trend → **Dark stores** (one table) → **SEs** (sold · customers who stopped · pitched it in visits [assumption G8]) → each SE row links to the SE profile; each stopped customer links to the customer page (`cxsku` card). Actions: **Push this SKU** (primary when on a live offer) · Nudge SEs · Set focus day (Partnr SKUs only) · Propose local incentive (≈1% of the SKU's GMV, SEP / VP approve).

**Drill-down path:** cluster (page default) → city (filter or heatmap column) → dark store (heatmap column / Partnr-by-store row) → SE (SKU page SE list, or store row → SE list) → customer (customer page, Top SKUs bought). Product axis runs alongside: supercategory → sub-category → brand → SKU.

**Cut:** KAM card, matrix / brandmatrix / geo / attention / skus legacy views, Partnr incentive leg, All-India share, order history on the SKU page, "Share of category" KPI, any "Add to beat".

---

## 7. Open questions for the client

1. Is the supercategory list in Category Brand Pulse (Engine Oil Multibrand, Spares Multibrand, Partnr Engine Oil, Partnr Spares) the hierarchy CMs should use, and how many sub-categories / brands sit under each?
2. "Unique POCs (onboarded by)": is it the SEs who onboarded the buying customers, or the SEs currently mapped to them? Which should a CM see?
3. Is the Partnr GMV target set per dark store and per SE in ₹, or as a share of GMV (the prototype uses 18% of the GMV target)?
4. Can a CM's Push SKUs include non-offer Partnr SKUs, or only SKUs on a live offer?
5. Does stock-out data per dark store reach us, and who should a CM tell when a pushed SKU is out of stock?
6. Does the visit AI log which SKUs were pitched per visit (so "pitched vs bought" can be shown per SE)?
7. Do Partnr targets or plans differ by dark-store type (Franchisee DS, Partnr 8L plan DS, Other DS)?
8. Should "today vs same day last week" be the default comparison for CMs, as in PULSE, or MTD vs LMTD?
9. Are there product-specific global campaigns per month we should seed (e.g. engine oil switch), and their KPI?
10. For a reach drop, how many SEs may a CM nudge about one SKU in a day (cap), given the nudge limits?

Assumptions in this note are marked "assumption"; all sample numbers come from the prototype's generated data.
