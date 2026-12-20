# Orders
Read `rules.md`, then this page. Layers: fix161–fix179 (yours: fix78, fix160).
**Owns:** place order `#/orders/new/:id`, cart, Order history `#/orders`, All orders `#/orders/all`, order details, tracking, returns on an order, parts and battery requests. Figma pages Place order 408:2, Order history 274:2.
**Where in the code:** classes `s4-*`; order status, colour and banner text `S4State`, timeline `S4Tl`, tags `S4Tag`, lists of 20 `S4More`.
**Decided:** cash on delivery only. Returns within 3 days. Battery: no serial check, no warning, only status tags. Yellow = late or pending, red = not delivered, grey = returned or cancelled.

## To do
Nothing open from the designer. Not answered yet: is "Your CM checks every return before it is picked up" right?
