# Part 4: Place order, order history, returns, battery. Layers fix160–fix179

## PDF points
| # | Do |
|---|---|
| 59 | Search results: clearing the search must go back to the catalogue, never break. |
| 60 | Voice search sheet: spacing; listening and results states. Icon in a square tile (Figma 410:244), 16/24 spacing, results rows 16 apart, See all link 16 above the safe area. |
| 61 | "Cart with items" in Leave and resume: the demo must show Home with the Resume cart card, then the cart. Merge into one state; remove the other. |
| 62 | "Buy again" must show it: cart with Buy again banner 409:200 (new design: white card, red/yellow icon tile, title, "Not added from order PO-1501", full-width secondary button). |
| 63 | Product page: cards in Often bought together / Similar products are broken (touching edges, no padding, Add overlapping). Use Product card 408:87. |
| 64, 68 | Bulk below / met minimum: say what to do: "Add 40 more to reach 100 units" with the button off; met: "Minimum reached" with Place order on. Each state once in the demo. |
| 65, 66 | Order fails / Order error: one state. Clear message "Order not placed. Your cart is saved." + Try again (primary) and Back to cart. |
| 67 | "Bought before" in Placing (no visit): rename to what it is ("Products this mechanic bought before") and open it with that filter on and context visible; one entry only. |
| 69 | Order history → All orders: a clear "View all orders" button/row with the count. |
| 70, 74 | Orders list must not break; Order details must scroll fully, last section clear of the bottom bar and safe area, on every order state. |
| 71 | Timeline: the current step is highlighted at each stage (Placed, On the way, Delivered), same style. Figma Timeline row 274:241. |
| 72 | Only one divider above Total. |
| 73 | Report a problem: Take a photo = the global Upload field directly, no outer box. |
| 75 | Return request: entry is "Return items" on a delivered order within 3 days; make it easy to see and make the demo start there. |
| 76, 77 | Delivered / Placed by you / Self-orders / All orders / Order history lag: render about 20 cards and load more on scroll, memoise, no observers running over the whole list. Measure before and after (time to open, longest task) and report the numbers. |
| 78 | Needs attention carousel scrolls by hand (swipe and mouse drag), with snap and dots. |
| 79 | Running late / No arrival time / Sent back / Pending / Not delivered / Returned / Cancelled: make the status stand out: coloured banner in the hero (yellow warning, red problem, grey closed) with Icon tile, title and what happens next. Also the hero title and bar use that colour. Add these as variants in Figma Order status hero 274:212. |
| 80 | Returned order: hero and timeline end in "Returned" (Delivered, then Returned), not Delivered. |
| 82 | "Complaint raised" shows the order with the Problem reported card 274:257 in view. |
| 101 | Text wrapping on product, cart, order cards. |

## Changes the designer made in Figma (apply all; pictures `order-*`, `hist-*`)
- Arriving line: small yellow tile + text, no white card, "Arriving within 24 hours" for Bulk. Offers accordion: light yellow card, outlined tile, "New customer · 3 offers to use". Product card: soft green "19% off", unit as plain text, white ADD button in the image corner, price before the Fits chip, "5% off on two packs" yellow chip, time + In stock row; no material tag.
- Cart row: soft green discount under the image; Edit link; price right. Swap suggestion: soft green card, "Suggest this instead" tag, small x, Swap outline button. Incentive strip: square yellow gift tile, dots on the bar. Today's offer strip. Cart offer rows: green outline tag icon, Apply / Applied. Summary bar: Placing order… state.
- Added to cart: square green tick, rows, Also pitch these with sparkle, Add buttons. Pitch row. Empty states: outlined 48 tile; empty cart button is **primary** "Add products". Bulk pop-up 410:262: light blue fact boxes, 16 padding, "Continue with Bulk", "Not now".
- Order placed: square soft green tile, "Order placed", pin + garage only. Incentives earned card with the coin picture and goal rings 'Qualifying orders'. Choose mechanic card: Part 3 builds it.
- Order card 274:153, status hero, KPI tiles, Price details, Deliver to: compare with the pictures. Problem reported: 3 bars.
- Don't change Figma Needs attention 311:122 and Self-placed 311:127; match the app to them.
