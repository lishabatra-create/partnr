# Products & Brands: audit against Category Brand Pulse (20 Nov 2026, second pass)

Scope: `#/products2` and its drill pages (`#/products2/<sku>`, `sup~`, `sub~`, `brand~`), live V597 plus the local fixes below.
Reference: the client's Category Brand Pulse (Apps Script). The live link asks for a phone number from the DS-level mapping sheet before it shows data, so it was not opened past sign-in; the comparison uses the 10 Nov recording of the same tool (Product view, Cluster view, drill to SKU, compare modes).

---

## 1. Is it working?

| Check | Result |
|---|---|
| All 5 periods (Today vs last week · Today vs yesterday · Yesterday · Last 7 days · MTD) render, no errors | ✅ |
| All 76 drill pages (4 super categories, sub-categories, brands, 37 SKUs) render with no blank / NaN values | ✅ |
| Retail GMV and ordering customers equal the Command Centre (MTD ₹64.8 L, 2,287) | ✅ |
| Category customers overlap (sum 3,836 vs 2,287 unique), so one customer buying oil and spares counts once | ✅ |
| Push SKUs opens the pitch-list dialog pre-filled; Set Focus Day opens; Flag to Store Ops opens | ✅ |
| Request Campaign from an AI insight pre-fills goal, dark store and product | ✅ |
| City / dark-store filter narrows every card (e.g. Gurgaon → one location column) | ✅ |
| Action tracking: a click on an AI action is logged in "Your Actions and Results" | ✅ |

### Bugs found and fixed (local)
| # | Bug | Fix |
|---|---|---|
| B1 | **Partnr GMV did not match the Command Centre**: MTD ₹9.57 L here vs ₹11.4 L there; today ₹80 K vs ₹49.9 K. | Each SE's Partnr ₹ is now the shared Partnr figure; the rest of retail is multibrand. Now ₹11.4 L MTD and ₹49,870 today on both pages. Partnr share reads 17.6% (target 18.0%, 0.4 pts short). |
| B2 | "Today" changed with the compare option (Partnr ₹80.4 K vs ₹81.8 K). | The current-period split is seeded by the window only, not by the comparison. |
| B3 | Partnr target was "last month + 12%" here but each SE's set target in the Command Centre. | Uses the SE's set Partnr target. |
| B4 | Pre-filled campaign name carried a "—" dash. | Removed. |

---

## 2. Category Brand Pulse vs ours

| Client tool | Ours | Verdict |
|---|---|---|
| **Show:** Super category · Sub-category · Brand · High-attention SKUs | Sales by Location rows (super category / sub-category / brand); drill pages for each; no high-attention view | **Take:** a "High-attention SKUs" list (one rule: biggest ₹ drop or stock-out or Partnr growth < 2%) |
| **Area:** cluster + city | City + dark store (CM has one cluster) | Have (correct for a CM) |
| **Compare:** Today vs same day last week · Today vs yesterday · MTD vs LMTD | Same three, plus Yesterday and Last 7 days | Have, more |
| **Range:** custom from / to dates + Apply | None | **Take:** custom range |
| **Rank by:** Retail GMV · Unique orders · Unique customers · Unique POCs | Only on All Products (GMV · customers · biggest drop/gain) | **Take:** Rank by on Sales by Location and the drill tables |
| **Product view / Cluster view** | Sales by Location (cities or dark stores, tinted by change) | Have |
| **Metric tabs in Cluster view** (customers · orders · GMV · POCs) | Retail GMV · Customers · Orders | **Take:** Unique POCs (onboarded by) |
| **Categories / All SKUs tabs** at every level | Drill pages list the next level only | **Take:** "All SKUs" tab on every drill page |
| **Biggest ₹ drops / gains chips**, clickable | On the main page (lists); not on drill pages | **Take:** drop / gain chips at the top of each drill page |
| **Total row** in every table | Sales by Location has it; All Products and drill tables don't | **Take:** Total row |
| **Unique POCs (onboarded by)** column | In All Products only | **Take:** add to drill tables |
| **KAM block** (orders > ₹50,000 shown apart, not in retail GMV) | None | **Take:** one muted line "KAM kept out: ₹X · N orders" |
| **SKU code** under each SKU name | Brand only | **Take:** SKU code |
| **"new"** when there was no sale last period | Have | Have |
| **Empty state** "No sales for this selection in the period" | Have | Have |
| **Updated at** time and "who you are · scope" | Page header has no freshness | **Take:** "Updated 15:50" next to the title |

### What we have that the client tool doesn't
AI "What's Happening" with one action each · why a number moved (buyers new/lost, orders per buyer, ₹ per order, stock) · drill to SEs and customers · daily trend and last-3-day movers · Partnr target and share bar · actions taken and their results · push / nudge / focus day / campaign from the page.

---

## 3. Still missing (needs data or a client answer)

| # | Gap | Why it matters | Needs |
|---|---|---|---|
| M1 | **Search** across products | The real catalogue is ~9,000 SKUs; lists and tables can't be browsed | Build (no data needed) |
| M2 | **Stock per dark store** | Separates "SEs not selling" from "nothing to sell"; today only a sample stock-out | Stock feed per store |
| M3 | **Pitched vs bought per SE** | Shows whether a fall is a pitching problem | Visit AI: SKUs pitched per visit |
| M4 | **Bought together** (cross-sell pairs) | Basket growth ideas for push lists | Order lines (have) |
| M5 | **First-order basket** of new customers | What to pitch to new shops | Order lines + first-order flag (have) |
| M6 | **Offer uptake** (orders using the offer vs eligible) | Whether a live offer is working | Offer-applied flag per order |
| M7 | **Price / discount realised** per SKU | Explains "₹ per order" moves | Line price vs list price |
| M8 | Dark-store type filter (Franchisee · Partnr 8L plan · Other) | Partnr plans differ by store type | Store type list |

---

## 4. Recommended next build (no new data needed)
1. Search + "All SKUs" tab on every drill page, with SKU codes.
2. Rank by + Unique POCs on Sales by Location and drill tables; Total rows.
3. ₹ drop / gain chips and "High-attention SKUs".
4. Custom date range; "Updated at" in the header; KAM line.
5. Bought together and first-order basket on each product page (from order lines).

Sample data note: daily history, last-3-day moves and the four past actions are generated for the prototype.
