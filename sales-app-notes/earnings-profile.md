# Earnings, Targets, Profile & Leave
Read `rules.md`, then this page. Layers: fix181–fix199 (yours: fix79, fix180, fix180js).
**Owns:** Earnings `#/targets`, campaign and target lists `#/targets/…`, Your targets `#/performance`, Profile `#/profile`, Leave (also its card on Home), Location reports, Pending returns `#/requests/returns`, complaints, help. Figma pages Earnings 277:2, Targets 314:2, Profile 2:2, Leave 386:2.
**Where in the code:** leave card `LeaveCard180`, `SE180.kind`, 8:50 am rule `SE79.deadline`; Leave and Location reports pages `.se79-page`; request cards `.se180-rc`.
**Decided:** leave can be changed until 8:50 am on its day. Cohort rules are placeholders. Help shows CM, National Head and HR only. Behind is yellow, Missed (closed week) red. Earnings and Targets were matched to Figma 277:2 and 314:2 in fix181 (20 Dec): scheme titles 14/16 Medium, hero amount 40/48, inner headers = global Screen header; every scheme card shows its tip. 21 Dec (fix182, fix182js): no Your cohort card; the cohort scheme (First orders) is first in Weekly schemes with a Cohort tag; hero has no Not final yet line; Extra schemes use Figma Extra scheme card 600:529 (Customer bonus, Product day, Product launch, Combo, Big order; product photo when product-related), no sub line; Earnings gate card = Home gate card 246:784, no button when open (it would link to the same page); More about earnings rows = Figma Link row 601:487. 21 Dec later (fix183, fix182js): Weekly schemes starts with the Cohort scheme card (Figma Scheme card Type=Cohort scheme: Reactivated customers, x of y customers · Gate open/locked, amount = gate card amount); the cohort's unlock scheme follows with the yellow 'X | Unlocks Incentive Gate' kicker (no cohort tag); no section sub lines; Extra scheme kickers uppercase grey, 'Validity: till <date>' line instead of a date tag; milestone card title Body M strong. Focus day card in the Targets pop-up = Figma Focus day card 606:3169 (Live / Ended), layer fix184 + SEFocusCard markup.

## To do
Designer, 21 Dec (passed on from the Home chat). Remove each item when done.
1. Earnings, "Your cohort" card ("What counts for you: New or reactivated customers…"): completely wrong, remove it.
2. Weekly schemes: the first item is the SE's own cohort scheme, shown directly. Below it, the extra schemes: 4–5 different kinds; name the product when a scheme is about a product. Give them a new design and make it a Figma component (Earnings page 277:2) so the designer can change it.
3. Scheme cards: the designer changed the font sizes in Figma. Match them.
4. Remove the line "One-day bonuses on top of your weekly pay".
5. Incentive gate, open state on Earnings: doesn't match the Figma Incentive gate card at all (Home page 221:2, set 246:784, State=Open). Match it.
6. "More about earnings" list (Earnings history, Your queries, Raise a query): make a Figma component for it; the text is too big now.
7. Earnings hero (₹2,300): remove the "Not final yet" tag and the text below it.
Note: the locked gate now uses the grey "Nudge medal locked" (Figma 590:1025), styled in fix103 by the Home chat.
Location reports: `SE82Loc` (choose mechanic, then the report sheet), opened by the event `se82-loc`; new reports come first in the list. One demo garage photo is used on every report.
