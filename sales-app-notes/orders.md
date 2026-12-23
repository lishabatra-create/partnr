# Orders
Read `rules.md`, then this page. Layers: fix161–fix179 (yours: fix78, fix160).
**Owns:** place order `#/orders/new/:id`, cart, Order history `#/orders`, All orders `#/orders/all`, order details, tracking, returns on an order, parts and battery requests. Figma pages Place order 408:2, Order history 274:2.
**Where in the code:** classes `s4-*`; order status, colour and banner text `S4State`, timeline `S4Tl`, tags `S4Tag`, lists of 20 `S4More`.
**Decided:** cash on delivery only. Returns within 3 days. Battery: no serial check, no warning, only status tags. Yellow = late or pending, red = not delivered, grey = returned or cancelled. KYC pending: the mechanic stays in Choose mechanic with a tag but cannot order (`S4Kyc` pop-up, also on the order page). A swap is suggested only when the part fits at least one of the same bikes. Talking points never mention credit. Stories SE-27, 28, 30, 31, 38, 97 match the app (21 Dec). Store offers on many products (fix162, data `window.S4SO`): a row in Offers opens a pop-up with the products; the offer applies in the cart by itself, no code. One-product offer rows open that product.

## To do
Nothing open from the designer. Not answered yet: is "Your CM checks every return before it is picked up" right? Client to confirm: KYC blocks orders, no credit planned, Bulk rules (100 units, 4%, pack of 5 = 1 or 5), ₹30 fee below ₹1,000.
21 Dec: sample calls, summaries and talking points never mention credit (cash on delivery only); objections are price, delivery or stock.
21 Dec, Order placed rings (`tb`): New customers = weekly first orders of 12, same as Your targets. A returning mechanic moves Reactivated customers (gate target 8) instead. Seeded orders (below PO-1597) keep the old first-order rule so the demo stays at 8 of 12. Packs of 5 sold as one item also show the price per unit.

23 Dec (designer): SE-30 a swap can be any brand, Partnr or not (cheaper, fits the same bikes). SE-97: the cart's Offers list now has every offer from the order page's 'Offers for' (`mc` offers + store sale, added in `ze`), plus offers on products in the cart; product-card offer tags show only real offers (no more default '5% off on 5 or more').
