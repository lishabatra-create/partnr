# Mechanics
Read `rules.md`, then this page. Layers: fix146–fix159 (yours: fix145, fix140, fix140js, fix141, fix142, fix143, fix144).
**Owns:** list `#/mechanics`, profile `#/mechanics/:id`, Add mechanic, New mechanic requests, Choose mechanic. Figma page Mechanics 271:2.
**Where in the code:** `window.M14` (Card, Pick, Req, ReqRow, Prof, OrdSum, VisFacts, Stage, Buy, Pages); Add mechanic step 1 `ek`, step 2 `AddStep2`; status tags `SE18Tags`.
**Decided:** customer status tags are only Active (green), Inactive (red: no order for 60+ days, same as Win back) and No orders yet (grey). Lapsing, Churned, Dormant and the lifecycle demo states are removed from the code, not hidden (designer, 21 Dec). KYC done green, KYC pending yellow. No three-dot menu on list cards. No CM approval, only duplicates get checked. "What they buy" lists up to 4 products. "Nearest to me" sorts strictly by distance.

## To do
Nothing open from the designer.
Stories matched to the app (21 Dec, sheet tab "Sales Executive (Updated)": SE-40, 41, 42, 44, 98). Mechanics who never ordered show no tier anywhere (`seTier` returns "New" until the first order). No GPS: the mechanic is still added straight away, only duplicates get checked, so the "team will check" texts are gone.
fix144 (21 Dec): Add mechanic. Same name and area = blocked on step 1 until the name or area changes. Similar name, or a number already used = warning only, step 2 button says "Submit for review". No "different mechanic" checkbox. Step 2 asks the same three garage questions as Finish visit (mechanics at the shop, bikes per week, top 3 models) instead of brands and bikes per day. Mechanic added / Sent for a check pop-ups: no fixed height, 24 top, 32 bottom.
fix143 (21 Dec): Add mechanic 36 high, text 12, icon 16, same as the sort button; 12 between New mechanic request cards. Sort now also shows and works on Repeat purchase (was fixed to the AI order).
fix142 (20 Dec): card outline #E1E3E8 on the white card only, none around the AI band, line #E9ECF1 above the facts, names 14/16 Medium (Figma 271:90, 273:32).
fix141 (20 Dec, made by the Beat plan chat): tier medals with a cut in the photo, 20 between cards and 24–28 between sections, quick action tiles without a border.

30 Dec (client feedback 18 to 20; layer fix145, fix145js): Partnr coins, a local design (not in Figma yet, designer's decision). `SE145Coins` on the profile, "Coins" fact on list cards, filter "Has coins", sorts "Most coins" and "Coins expiring first", `SE145Brief` in the pre-visit and pre-call briefs. Coins are used only in the mechanic's own Partnr app. 31 Dec (designer; style fix132): one minimal card everywhere (`Pair` in fix145js): 3D Partnr coin (`SE145.Coin`), Reward coins and Bonus coins side by side, number, expiry. No total, no worth, no rules; the profile card has one line, "N coins can be used on a ₹1,500 order". Sorts are now "Coins: high to low" and "Coins: expiring first". Names and rules are from the client's Partnr app: Reward coins in full, Bonus coins up to 10% of the order, 1 coin = ₹1. PLACEHOLDER: balances and dates. Next free: fix146.

30 Dec (client feedback 24, 25; layer fix127): Report issue outside a visit (`SE127Btn`): icon before Add mechanic on the list, button in the header of Mechanic profile. Rules for the problems are in `beat-plan.md`.
