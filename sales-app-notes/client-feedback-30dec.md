# Client feedback, 30 Dec 2026: Sales app

Source: the three meeting transcripts of 30 Dec (M1, M2, M3, with the time in brackets). The transcripts are automatic and unclear in places. "Today in the app" was checked against the live version of 30 Dec (07547bb).

**Effort.** Low: wording, options or a small change on one screen. Medium: a section or screen reworked with existing components. High: a new flow, or a change across several screens.

## 1. Finish visit and visit takeaways
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 1 | Ask for visit takeaways up front on every visit: how it went and what happens next. Don't depend on the recording or the rating (M1 02:30, 09:18, 11:19) | Reasons are asked only for a low rating or a very short visit. An older outcome section exists in the code but is switched off | High |
| 2 | Ask different questions for "order placed" and "no order". No-order reasons: shop closed, owner not available, no requirement now, price not suitable, part not in our stock (M1 11:44, 12:18, 14:29) | No order shows only "Result: No order" | Medium |
| 3 | Add a follow-up step in the visit, e.g. "busy, come later", like the one in calls (M1 02:45, 12:01) | Not on Finish visit | Medium |
| 4 | Don't rely on the star rating, because SEs will give themselves 5 (M1 09:38) | Rating is required; "What went wrong?" opens only on a low rating and is optional | Low |
| 5 | Make repeat visits short: garage details closed up once filled, open only to change; one compulsory photo (M1 10:47 to 11:19, 14:03) | Details are filled in, but all three fields stay open. Only the selfie is compulsory | Medium |
| 6 | Visit in progress is for reading only (last discussion, past orders, what to pitch). Move the inputs, such as Add note and Not in stock, to Finish visit (M1 12:40 to 13:50, 19:42) | Add note, Not in stock and Report issue sit at the bottom of Visit in progress | Medium |
| 7 | Show what was discussed last time on Visit in progress (M1 13:09, 13:38) | No such section on the visit checked (a first visit). Check on a repeat visit | Low |

## 2. Photos
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 8 | **Built 30 Dec.** Remove the "Use photo" step: taking the photo is enough (M1 03:20, 04:43) | Retake / Use photo appears after each photo | Low |
| 9 | **Built 30 Dec.** Let the SE remove a photo taken by mistake (M1 16:06) | Only Retake | Low |
| 10 | **Built 30 Dec.** Up to 3 optional photos for Around the garage, to capture all the bikes (M1 15:00 to 16:06) | One photo | Medium |
| 11 | **Built 30 Dec.** AI photo checks to follow the client's guidelines: real shop, shop board behind, bikes counted (M1 06:53 to 08:46, 16:31) | Checks exist for face, board, bikes, blur, dark and reused photos. Match them to the guidelines when they arrive | Low |

## 3. Part requests and not in stock
**Built 30 Dec (12 to 17), not published. Sample lists until the client sends the real ones.**

| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 12 | One form for both cases: listed but out of stock, and not listed at all. Pick the product if search finds it, otherwise describe it (M1 19:56 to 20:39) | Two separate forms: "Not in stock" and "New part request" | Medium |
| 13 | Bike model as its own compulsory field (M1 17:50, 21:07) | Only brand; model is a hint inside Description | Low |
| 14 | Category as a dropdown with the client's full list (M1 18:04) | Six chips including Other | Low |
| 15 | Remove the Store field (M1 21:55; discussion partly unclear) | Store is compulsory in "Not in stock" | Low |
| 16 | Let the SE say the part by voice, in the request and when search finds nothing (M1 18:26 to 19:29) | Voice search exists; no voice in the request | High |
| 17 | Bike brand list from the client's system (M1 18:26) | Dropdown is there; only the data changes | Low |

## 4. Coins (new)
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 18 | **Built 30 Dec.** Coin balance on the mechanic profile: total, the two coin types, how much can be used on an order, expiry. Similar to the coin wallet in the Partnr app (M1 25:14 to 29:21) | Nothing | High |
| 19 | **Built 30 Dec in the pre-visit and pre-call briefs, not on Visit in progress.** Show coins during the visit too, as a reason to order now, e.g. coins that expire today (M1 26:04, 28:43, 29:21) | Nothing | Medium |
| 20 | **Built 30 Dec.** Sort or filter mechanics by coin balance, highest first (M1 30:13 to 30:47) | Not a sort option | Low |

Information only: coins are redeemed in the mechanic's own Partnr app, never in an order the SE places (M1 29:08, 29:36). Sources: spin the wheel (72 hours), scanning Partnr products, KYC bonus, order cashback. Type A can be used in full; type B only up to a share of the order value.

## 5. Orders
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 21 | **Built 30 Dec.** Split orders: after ordering, show that the order comes in parts from different dark stores (M1 31:11 to 31:48) | One order, one delivery, one timeline | High |
| 22 | **Built 30 Dec.** Product list and product page show the matching delivery time per product (M1 32:00) | Every product shows the same Quick "2 hrs" or Bulk "24 hrs" | Medium |

## 6. Report issue
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 23 | Add the missing reasons: permanently closed, shop moved, mechanic changed, phone number changed, duplicate KYC (M1 32:00 to 33:48) | Six reasons: order or delivery, quality, not available, price, app, other | Low |
| 24 | Report a duplicate KYC from the mechanics list too (M1 33:48) | Not possible | Medium |
| 25 | Mechanic-specific issues only at the mechanic's location; general ones such as delivery from anywhere (M1 33:48, 34:02) | No location rule, no place for general issues | Medium |
| 26 | Report issue on both key screens: during the visit and Finish visit (M1 36:00 to 36:39) | Only during the visit | Low |

## 7. Check-in and location
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 27 | **Built 30 Dec.** Shop closed is a visit outcome: check in by location first, then record it as closed (M1 35:26 to 36:00) | "Workshop is closed" is a reason for not checking in | Medium |
| 28 | **Built 30 Dec.** "Can't check in" only for a wrong saved location (M1 37:02, 37:16) | Four reasons | Low |
| 29 | **No design needed (designer, 30 Dec).** Limit how often a location can be changed, to stop misuse (M1 40:15 to 41:01) | No limit | Medium |
| 30 | **Built 30 Dec.** Use the real check-in distance; the client says it is 50 m now (M1 37:58) | Demo setting is 100 m | Low |

No design change: wrong location can already be reported before check-in with a distance check and photo; CM approval stays for phase 1 (M1 43:03).

## 8. From the dashboard meeting, but it affects the sales app
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 31 | Daily tasks set by the CM show in the sales app and can be updated, apart from targets (M2 03:58 to 04:35) | Only a "Task from your CM" pop-up; no task list or status | Medium |
| 32 | Daily targets set by the CM show in the app and can differ from the weekly target divided by days (M2 04:35, 43:49) | "Targets: today" exists. Check it reads as a CM target | Low |
| 33 | When the CM changes calls during the day, finished calls stay and the rest update (M2 33:22 to 34:06) | "Plan changed by AI" exists, nothing for a CM change | Low |

## 9. General
| # | Change the client wants | Today in the app | Effort |
|---|---|---|---|
| 34 | **No design needed (designer, 30 Dec).** Replace sample numbers with the real ones (M1 54:47, 55:04) | Sample targets and amounts | Low |

## Not decided, or later
- **A. Did the mechanic open the Partnr app during the visit?** (M1 43:37 to 49:46) Visits with the app open have about 60% chance of an order, against 10%. Ideas: block Finish visit, a 6-digit visit code, matching locations. No choice made; the client's tech team is looking into it. High.
- **B. Beat plan logic** should consider call centre, WhatsApp and Partnr app, and how often a customer orders (M1 50:00 to 52:09). Logic first, design later. High.
- **C. Incentives weighted by customer type** (M1 52:31). Client said it may not make version 1. High.
- **D. Automatic approval of small location changes**, e.g. within 500 m (M1 42:36 to 43:03). Not agreed; CM approval for now.

## Questions for the client
1. Location change limit: once a day, or once ever per mechanic? (29)
2. After reporting a wrong location, can the SE still do the visit? Today the visit stops. (M1 41:59)
3. If only "wrong location" stays under Can't check in, what does an SE pick when the road is blocked? (28)
4. Final list of issues an SE can report. (23)
5. Reactivation: no order for 60 days or 30? The app uses 60. (M2 35:14, 35:26)
6. Can a CM really change calls mid-day? Our earlier confirmed rule says no mid-day changes and no manual plans. (33)

## Waiting from the client
Photo guidelines (11), category and bike lists (14, 17), part request format (12), Partnr app coin wallet screens and rules (18), real numbers (34), no-order and with-order questions (2), data source for each field (M1 24:14).

## Already in the app, no change
Part number optional, Photos optional in the part request, OEM dropdown, wrong location before check-in, SE replies to CM messages.

## Design system
Sales app: Figma `zwOlzvbAPeDidw5jR1G0fX`, Global Components page 22:3, rules in `rules.md` and `globals.md`. Dropdown, Upload field, Description, Filter chip, Radio option, Status tag and Details row cover most items. Needs a new pattern, Figma first: coin balance (18), split delivery (21), voice recording in a form (16), Upload field with several photos (10).
Don't use the dashboard's `design-system.md` for this app.

## Built 31 Dec (fix127, saved, not live)
1 and 2: one required question on Finish visit, answers depend on order or no order; no "what happens next" (designer). 6: Add note, Request part and Report issue are on Finish visit as well as Visit in progress (designer: both). 23, 24, 25, 26: Report issue. 4: no design change (designer). 3: waiting for the designer's answer. Left: 3, 5, 7, 31, 32, 33.

## Built 31 Dec (fix128, saved, not live)
5 and 33 built. 31 dropped (designer: that is the beat plan). Left: 3 and 7 (designer asked how and where from), 32.

## Client notes checked 31 Dec (designer's note "Sales App updates", 30 Dec 1:01 PM; saved, not live)
Added in fix130: in-stock pop-up on Request part, up to 4 garage photos. Coins in the cart were built and then removed on 31 Dec (designer: they apply only in the mechanic app). Everything else in the note was already built.
Decided (designer, 31 Dec): Part ID follows what the client said in the meeting, optional for new parts, filled in for listed parts (M1 21:07, 21:19). Add note, Request part and Report issue stay on both Visit in progress and Finish visit. Still left, waiting for the designer: 3, 7, 32.

31 Dec: Report issue rebuilt (items 23 to 26): own form per problem, own result per problem, daily limit on End visit (fix135, see `beat-plan.md`). To confirm with the client: the final list of problems, and how many visits a day an SE may end this way (3 is a placeholder; the client only gave a limit for location changes, once a day or once per mechanic).

31 Dec: item 3 built (fix137): "Mechanic was busy" and "Owner not available" ask when to visit again and add a follow-up visit. Item 1: the question on Finish visit was rewritten, see `beat-plan.md`. To confirm with the client: the question for a visit with an order.

31 Dec, later (designer): items 1 and 2 are now quick answers under the rating, and item 3 (follow-up visit when busy) is removed again for now. Open point with the client: M1 09:38 says a 5-star rating hides why there was no order, and M1 11:44 asks for the no-order reason on every visit without an order.

31 Dec, checked again in the app: not built: 7 (last discussion on Visit in progress) and 32 (targets set by the CM). Asked by the client but taken out by the designer for now: the no-order reason (1, 2) and the follow-up visit when the mechanic is busy (3).

31 Dec, evening, checked again in the app, against the transcripts and the designer's note:
- Item 3 is built: follow-ups can be added on Finish visit (fix159).
- Item 5 and the designer's note ("from second visit, these details can be condensed") clash with fix157, which opens Garage details on every visit. Waiting for the designer.
- Item 23: shop moved, mechanic changed, phone number changed and duplicate KYC were removed by the designer. The client named all four (M1 32:26 to 33:48). Tell the client.
- Item 24: duplicate KYC from the mechanics list is gone with it; Report issue is no longer in the Mechanics header (designer).
- Not wanted by the designer (31 Dec): last discussion (7), CM targets (32), no-order reason (1, 2), "Visit again" question when busy.

31 Dec, later still (designer): items 1, 2 and 7 are built (fix161, see `beat-plan.md`). Item 32 (CM targets) is not needed. Items 23 and 24: waiting for the designer after the client's exact words were shared.

31 Dec, latest (designer): items 23 and 24 are built (fix165). Duplicate KYC is on the mechanic's profile, not in the Mechanics header. Item 5: Garage details is folded on repeat visits.
