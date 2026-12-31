# Orders
Read `rules.md`, then this page. Layers: fix165–fix179 (yours: fix164, fix78, fix160, fix161, fix162, fix163).
**Owns:** place order `#/orders/new/:id`, cart, Order history `#/orders`, All orders `#/orders/all`, order details, tracking, returns on an order, parts and battery requests. Figma pages Place order 408:2, Order history 274:2.
**Where in the code:** classes `s4-*`; order status, colour and banner text `S4State`, timeline `S4Tl`, tags `S4Tag`, lists of 20 `S4More`.
**Decided:** cash on delivery only. Returns within 3 days. Battery: no serial check, no warning, only status tags. Yellow = late or pending, red = not delivered, grey = returned or cancelled. KYC pending: the mechanic stays in Choose mechanic with a tag but cannot order (`S4Kyc` pop-up, also on the order page). A swap is suggested only when the part fits at least one of the same bikes. Talking points never mention credit. Stories SE-27, 28, 30, 31, 38, 97 match the app (21 Dec). Store offers on many products (fix162, data `window.S4SO`): a row in Offers opens a pop-up with the products; the offer applies in the cart by itself, no code. One-product offer rows open that product.

## To do
Nothing open from the designer. Not answered yet: is "Your CM checks every return before it is picked up" right? Client to confirm: KYC blocks orders, no credit planned, Bulk rules (100 units, 4%, pack of 5 = 1 or 5), ₹30 fee below ₹1,000.
21 Dec: sample calls, summaries and talking points never mention credit (cash on delivery only); objections are price, delivery or stock.
21 Dec, Order placed rings (`tb`): New customers = weekly first orders of 12, same as Your targets. A returning mechanic moves Reactivated customers (gate target 8) instead. Seeded orders (below PO-1597) keep the old first-order rule so the demo stays at 8 of 12. Packs of 5 sold as one item also show the price per unit.

23 Dec (designer): SE-30 a swap can be any brand, Partnr or not (cheaper, fits the same bikes). SE-97: the cart's Offers list now has every offer from the order page's 'Offers for' (`mc` offers + store sale, added in `ze`), plus offers on products in the cart; product-card offer tags show only real offers (no more default '5% off on 5 or more').

30 Dec (client feedback 12 to 17, layer fix163, fix163js): ONE part request form for out of stock and not in our list: `SE163Form`, used on `#/requests/parts/new` and in the visit (`SE122Stock`, tile now "Request part"). Part name = Search field with mic; picking a catalogue part hides Category and Part number. Bike model required, Category is a dropdown, no Store field. Voice fills in the form (demo sample). Visit requests also show in Profile > Parts request. `SEReqPart` (nothing found) passes the search text and mechanic, and has "Request by voice". PLACEHOLDER until the client sends them: `MODELS163`, extra categories in `cats163`, brands `BIKE_LIST`. Next free: fix164.

30 Dec (client feedback 21, 22; layer fix164, fix164js): delivery time per product, 2 or 4 hours (`SE164.h(id)`), shown on product cards and the product page. A cart with both arrives in 2 deliveries: cart, Order placed, tracking, order details and order card show each delivery. Demo flow "Split order: two deliveries". PLACEHOLDER: times per product, store names (Sector 14 store, Sohna Road store). Next free: fix165.

31 Dec (designer): Bike model in the part request lists every model with its versions, grouped by family (`MODELS163`); no "Other model". Brand "Other" still opens a text field. PLACEHOLDER: written from general knowledge, replace with the client's list.

31 Dec (designer, latest; layers fix129, fix129js): the form is called "Request part" everywhere. It covers a part Partnr lists and a new part. No stock tags in the form. Only on Submit: if enough pieces are in stock, a pop-up says "Part already in stock", "You can order it for Mehul now."; Add to cart puts it in the cart and opens the cart, Back to form closes it (designer chose to keep the pop-up) (fix130, client notes 30 Dec; `Stock130`). No help text under the part.
- Search lists all matching parts with Part ID below the name; "Add as new part" is always the last row; no match says "No matching part found". Never "our list" in the app.
- Picking a listed part fills Part ID and Category (`fill129`). Bike brand and Bike model list only what the part fits (`bikes129`); a field with one choice is filled in, otherwise the SE chooses. Parts for all bikes show every brand. A new part gets its Category from the name (`guess129`, keyword list, demo). Quantity is always asked.
- Part ID is always a field, right below Part name: filled and grey (not editable) for a listed part, empty and optional for a new part. Not repeated on the part card.
- Bike year is not a field; the Note hint asks for it (year question open with the designer, 31 Dec).
- Note has a mic (`Note129`, demo text). Added photos: centred, red delete icon in the corner. Part label sample: `products/part-label.png`.
- Group titles inside dropdowns (`dh127`) are caps.
- Requests list marks only "New part".

31 Dec (designer): no coins in the cart or anywhere else in ordering. Coins are used only in the mechanic's own Partnr app, so the Sales app cart must not show them (built in fix130, removed the same day).

31 Dec (ways into Request part): order search with no result carries the mechanic, marks the part as new and fills the category; an out-of-stock product page has Request part instead of a disabled button; the product card has Request. All open the same form.

31 Dec (designer; layer fix131): no part request details page (built and removed the same day, designer: not needed now). List cards don't open anything. Submitted cards have two same-size icons at the top right (status sits under the name on all part cards): Edit (`/requests/parts/new?edit=ID`, the same form filled in, Save changes, keeps the ID and date) and Delete (asks first, one Delete button, X closes); other statuses have neither (fix133, fix133js, `.act133`). A new form field must also be filled in `SE163New` for edit. Card: name, New part, bike, category, status, mechanic, quantity, request ID, date, reply. Battery list unchanged. Demo requests are in `Jv`; the demo menu reads the same list.

31 Dec (designer; layer fix136): a cart with two delivery times shows one card per delivery, each headed "Delivery in 2 hours" / "Delivery in 4 hours" with its own products, and Add more items below both (`SE136Cis`). No "Arriving in 2 deliveries" summary card. Tracking, order details and Order placed say "Delivery 1/2", "Delivery 2/2". Same wording for one delivery: "Delivery in 4 hours". The tag on Order placed says only "Quick" for a split order, not the number of deliveries.

## fix157 (31 Dec, designer)
- Place order: the category grid is headed "Categories", never "Service parts".
- Added to cart: product names are 14/16 Medium for the added and the suggested products, Part ID and price 12/16 grey. Also pitch these: 16px padding, 16px above and below each product, 12px to its note.
