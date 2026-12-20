# fix78: orders (cash on delivery, return window) and battery replacement

Files: `fix78.html` (layer, paste before the first `</body>`), `fix78-replacements.json` (10 bundle replacements, each checked to occur exactly once in the original `index.html`; apply them in order), `fix78-shots/` (before-* and after-* at 390 wide).
I tested it in my own copy with the replacements and the layer applied (`work-order/app/index.html`).

## 1. Checkout: cash on delivery only

What I found: the live checkout isn't the old chip row. It's the Cart page (`/orders/new/:id`, demo state "Cart with items"). It has a "Payment method" row that opens a full-screen "Select payment method" picker with COD, Google Pay, PhonePe, Paytm, BHIM, any UPI ID and card. The `[["credit","Credit · 3 days"],...]` chips are in an older "Review order" component that no route uses any more.

What I did:
- Layer: the "Payment method" row is now fixed information. There's no chevron and you can't tap it. It reads "Cash on delivery" with the line "The only option. The mechanic pays in cash when the order arrives." The "Pay using" bar has its arrow hidden and can't be tapped. The `se26-pay` event is blocked, so the payment picker can never open. On load, any saved cart with a method other than `cod` is reset to `cod`.
- Bundle: the placed order always records `payment:"cod"` (before, it used whatever the cart had). The default cart payment changed from `credit` to `cod`. In the unused old screen, the 3 chips became the plain text "Cash on delivery" and its default changed from `credit` to `cod`.
- Elsewhere: the order detail, Order placed and Track pages don't show a payment method, so there was nothing to change there. The picker's COD subtitle still says "Pay cash or UPI to the delivery partner", but that screen can no longer open.
- Where to see it: demo state "Cart with items", then scroll to Address & payment (`after-checkout-cart-bottom`). `after-checkout-payment-tap` shows that tapping the row and the bar opens nothing.

## 2. Order detail: return window

- Bundle (2 replacements in the order detail page): I removed the old "Request a return" link at the bottom of the page. The "Salespeople can request returns" demo toggle (off by default) controlled it. Below the delivery status card, the page now calls `window.SE78Ret(...)` (from the layer) and passes in the delivery time and the demo clock.
- Delivered and still within 3 days (to the end of the day, 3 days after delivery): a "Return items" card with "Return available until 24 Oct". Tapping it opens the app's existing "Request a return" sheet for that order (items, reason, photo, send).
- More than 3 days after delivery: a quiet line, "Return window closed on 27 Jul".
- Not delivered, cancelled, or a return already requested: nothing changes. The existing "Return requested · status" note still shows.
- Where to see it: Orders tracking "Delivered" demo state, then open the order (or `#/orders/PO-1501`): delivered yesterday, open until 24 Oct. `#/orders/PO-1563`: delivered 19 Oct, last day 22 Oct. `#/orders/PO-1550`: closed on 27 Jul. Demo state "Return request" opens the sheet. The demo clock is Thu 22 Oct.
- Assumptions and open points:
  - The demo toggle "Salespeople can request returns" no longer affects the order page. The 3-day rule replaces it.
  - `#/requests/returns` ("Pending returns") is the SE's pickup list, not a place to request a return. The real request flow is the sheet on the order page, so that's what the card opens.
  - The existing sheet's subtitle still says "Your CM checks every return before it is picked up." I left it because it's outside this brief. Please confirm whether the CM really approves returns.
  - The old `?return=1` deep link still opens the sheet without checking the window. Only the demo state uses it.

## 3. Battery replacement (`#/requests/battery`, `#/requests/battery/new`)

> Replaced on 20 Dec: the designer removed the serial check (found / not found) and the serial-mismatch demo reason. See `part-4-orders.md`, Round 2.

Per the designer's update: status tracking already exists, so I only added the rejection reason and left the other statuses alone.

| Client requirement | Status | Detail |
|---|---|---|
| Pick the mechanic | Present | "Mechanic" picker, unchanged |
| Enter the battery serial number | Present | "Serial number" field, unchanged |
| Serial checked against the mechanic's purchases (checked / not found) | **Added** (layer) | Below the serial field: "Checking Nilkanth Auto's purchases…", then green "Serial checked. … bought this battery on Partnr · PO-1288, 14 Aug." or red "Not found in …'s purchases. Check the number. If it's right, the supply chain team may reject the request." If no mechanic is chosen yet, it asks you to choose one. The demo serials that pass are EX5L24B2203 (the field's sample autofill), EX5L24A1187, AM5L23K0921 and EX4L25C0412. Any other serial is not found. A "not found" result doesn't block sending. |
| Photo of the warranty card | **Adjusted** | The "Warranty card" photo slot already existed but was optional. It's now required together with the battery photo. The error reads "Add both photos: the battery serial and the warranty card." |
| Photo of the battery serial | Present | "Battery with serial" photo slot, already required |
| Straight to supply chain, no CM approval | **Added / adjusted copy** | New info line at the top of the form: "Goes straight to the supply chain team. No CM approval needed." The "Request sent" sheet now says "The supply chain team checks the warranty and replies within a day. No CM approval needed." (it used to say "The team…"). No battery copy mentioned the CM before this change. |
| Status tracking | Present | Status pills (Submitted, In review, Approved, Replaced, Rejected), unchanged |
| Rejection reason, including a serial mismatch at pickup | **Added** | On rejected cards, the reply box is now labelled "Reason for rejection" with a red tint (layer). Demo data (bundle): BR-2036's reason changed from "Out of warranty" to "Warranty has expired. The battery is over 2 years old." I added a new rejected request, BR-2033 (Royal Bike Clinic): "Serial number at pickup didn't match the one you entered (EX4L25C0412). The battery collected was EX4L25C0471." |

No existing fields were removed.

## Checks
- The cart, Order placed, an on-the-way order page, the return sheet and the battery list and form all render normally. Order pages that aren't delivered look the same as before (`after-order-on-the-way`).
- The layer code is wrapped in try/catch and changes the page only on these routes. I didn't see any errors from the layer.
- Open questions for the designer:
  1. Should "serial not found" block sending the request?
  2. Does the CM really check returns? The return sheet still says so.
  3. Is "cash" right, or can the mechanic also pay by UPI to the delivery partner? The brief removed "UPI on delivery", so the new line says cash.
