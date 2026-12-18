# Part 4: Orders (place order, order history, returns, battery)

Read `README.md` first. App layer ids: **fix160–fix179**. Existing layer in this area: fix78. Notes: `build-notes/fix78-report.md`.

## Owns
- App: Place order (`#/order`, `/orders/new/:id`): choose mechanic step, Quick / Bulk delivery, categories, search and voice search, product card, pack picker, cart, swap suggestions, offers, incentive strip, buy again, checkout, order placed; Orders list and order detail (`#/orders`, `#/orders/PO-…`): tracking, problem reported / tickets, returns; Battery replacement requests (`#/requests/battery`); parts requests (`#/requests/parts/new`).
- Figma: **Place order 408:2**, **Order history 274:2**. Don't change the Orders "Needs attention" 311:122 and "Self-placed order" 311:127 cards unless the designer asks.

## Figma components
- Place order: Arriving banner 408:43, Offers accordion 408:48, Category tile 408:61, Category rail item 408:82, Product card 408:87, Cart item row 409:67, Swap suggestion 409:72, Order incentive strip 409:129, Today's offer strip 409:134, Cart offer row 409:175, Buy again banner 409:200, Cart summary bar 409:205, Pitch suggestion row 410:63, Added to cart sheet 410:203, Order empty state 410:239, Voice search sheet 410:244, Bulk order pop-up 410:262, Goal ring 410:308, Order placed header 410:313, Incentives earned card 410:434. Quick/Bulk = global Segmented control Type=Delivery; unit options = global Pack picker; Choose mechanic = Mechanic card.
- Order history: Order card 274:153, Order status hero 274:212, Timeline row 274:241, Order item row 274:246, Problem reported card 274:257, Order mechanic row 274:278, Order KPI tile 311:78, Needs attention card 311:122, Self-placed order card 311:127, Detail row 312:56, Detail rows card 312:63, Price details card 312:77, Deliver to card 312:93. Profile owns Return card 189:74.

## Built on 18 Dec (client list)
- Checkout: cash on delivery only ("The only option. The mechanic pays in cash when the order arrives."), picker disabled.
- Order detail: "Return items · Return available until <date>" within 3 days of delivery; after that "Return window closed on <date>". Demo: `#/orders/PO-1501` (open), `#/orders/PO-1550` (closed), state "Return request". Demo clock Thu 22 Oct.
- Battery: serial check against the mechanic's purchases (found / not found), warranty photo required, supply-chain line, "Reason for rejection" on rejected cards, demo BR-2033. Demo: "Cart with items", `#/requests/battery`.

## Open
- Place order's "Incentives earned card" 410:434 duplicates the Targets one (314:39, Part 5) by name: make it a variant of that one or rename (coordinate with Part 5).
- Designer decisions pending: should battery serial "not found" block sending or only warn (now warns)? Return sheet copy "Your CM checks every return" OK?
