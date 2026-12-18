# Client reference data (from "Partnr (Dashboard Clarification).pdf", saved 8 Dec 2026)

Source: `/Users/unthinkable-mac/Downloads/Partnr (Dashboard Clarification).pdf` (client answers + proposed tabs). Use these names and rules whenever the prototype needs clusters, cities, nudges, alerts, escalations, KPIs or thresholds. Items marked *proposed* are ours, awaiting client approval.

## Structure
- 3 tiers: SE → CM (ASM + cluster head combined) → VP / Distribution Head. A national view is shared by the Distribution Lead, VP and CEO.
- 350+ SEs, 7 CMs, 1 VP. Each CM has up to 50 SEs and works from the office. The PDF lists 6 clusters, so one cluster has two CMs (still to be confirmed).
- Geography: dark store → city → cluster. Drill-down: National → Cluster → City → Dark store → SE → Mechanic. There is no area level.
- Escalations are named to Surya / Sandeep (call notes) and Shreya / Sandeep (escalation tab). When the Gujarat CM left, his SEs moved to the Maharashtra CM.
- Systems: Salestrack (the client's current dashboard), Exotel (calls), Darwinbox (leave approval), CleverTap (organic mechanics), CatalogCenter / Metabase (data).

## Clusters and cities (real)
| Cluster | Cities |
|---|---|
| Gujarat | Ahmedabad, Vadodara, Rajkot, Surat |
| KKG | Bangalore, Hubli, Trivandrum, Belgaum, Davangere, Goa, Mysore, Hassan, Hospete, Gadag, Dharwad |
| TN | Chennai, Ernakulam, Pondicherry, Salem, Madurai, Coimbatore, Trichy, Tiruppur, Erode, Kancheepuram |
| Maharashtra | Nagpur, Mumbai, Sangli, Amravati, Jalgaon, Aahilyanagar, Nashik, Pune, Sambhajinagar, Solapur, Satara, Kolhapur, Akola |
| North | Kanpur, Udaipur, Meerut, Bhopal, Indore, Gwalior, Jalandhar, Allahabad, Dehradun, Alwar, Jodhpur, Ujjain, Mathura, Delhi, Faridabad, Ghaziabad, Gurugram, Jaipur, Lucknow, Noida, Ludhiana, Agra, Gorakhpur, Kota, Ayodhya, Varanasi, Bareily, Aligarh, Moradabad, Barabanki, Bulandshahar, Ajmer, Raebareily, Saharanpur |
| AP & TL | Guntur, Tirupati, Warangal, Hyderabad, Vijaywada, Vishakhapatnam, Rajahmundry, Kakinada |

## Visit frequency matrix (Sheet3)
| Order-volume cohort (avg of last 3 months) | Active (0–30 d) | Lapsing (31–60 d) | Churned (61–90 d) |
|---|---|---|---|
| 1 order | 4×/mo | 2×/mo | Call-only |
| 2–5 orders | 3×/mo | 3×/mo | Call-only |
| 6–10 orders | 2×/mo | 3×/mo | 1×/mo |
| 11+ orders | 2×/mo (the call said at most 1×) | 4×/mo | 2×/mo |

Minimum visit duration: 20 min if the mechanic has never ordered, 10 min under 4 orders, 5 min for regulars. Salestrack counts a visit under 60 s as a drive-by. Visits a day: 15 minimum, 15–20 good; capacity is about 25 visits plus 8–10 calls. Working hours 9–19; stand-up 8:30–9:00; check-ins 9:30–10:30; Salestrack expects the punch-in by 10:00 and the first visit by 10:30. Geofence 100 m (or 50 m, to be confirmed).

## KPIs (targets)
- **CM targets:** Retail GMV (parent orders ≤ ₹50k), Partnr GMV, New customers, Unique customers (month).
- **SE targets:** GMV, Partnr GMV, New customers, Unique customers, plus the TC target.
- **Discipline:** visits, mechanics visited, orders a day (the fair workday is 8 orders, 10:00–19:00).
- **Bands:**
  - Red below 60% of target pace, Yellow 60–90%, Green 90% or more.
  - New / ramping is an SE with under 30 days.
  - These are performance bands, not the incentive cohorts (Blue, Yellow, Orange, Green).
- **Pace:**
  - About 50% is expected by the 15th. The CM is alerted below 40%; below 25% goes to the VP.
  - Daily checks: about 30% by 1 PM and 60% by 4 PM. The SE is nudged at more than 5 points behind; the CM is alerted at more than 15.
- **Lifecycle:** Active 0–30 d, Lapsing 31–60 d, Churned 61–90 d, Dormant / Lost 60–90+ d. Never ordered is a separate group.
- **Returns:** green up to 8%, amber up to 16%, red above. The flag fires above 8% for SEs with ₹50k+ of GMV in 30 days.
- **Dormant book:** flagged when more than 60% of mapped mechanics have never ordered (SEs with 50+ mapped).
- **Incentive budget:** about 1% of GMV (higher for Partnr). The alert fires at 90%.
- **Weeks:** four fixed weeks per month, starting on the 1st (e.g. 30 days = 8-7-7-8).

## Nudges to SEs (55; the PDF tab "Nudges — Existing Triggers")
Priorities: Critical (red), High (amber), Normal (grey), Positive (green).
- **Attendance & activity:**
  1. Check-in not done (10:30, Critical)
  2. No visit for 2 hours (High)
  3. No calls for 3 hours (Normal)
  4. No work for 4 hours (Critical; locks the app)
  5. N mechanics left to visit (4 PM)
  6. Today's plan is ready
- **Plan & customer:**
  7. Call plan changed
  8. Important call (High)
  9. Planned call not done (High)
  10. Special offer today
- **Targets & incentives:**
  11. Only N% of today's target (1 PM)
  12. Still behind today's target (4 PM)
  13. Your incentive gate is still locked
  14. You unlocked your incentive gate (Positive)
  15. Weekly orders target done (Positive)
- **Orders:**
  16. Order not placed yet
  17. Order cancelled
  18. Order needs your help
- **Manager:**
  19. New instruction from your CM
  20. Tomorrow is a focus day
  21. CM needs your answer (Critical)
  22. Personal message from your CM
  23. N reminders not opened
- **Home AI cards:**
  24. Call before you leave [area]
  25. 2 more ₹1,500+ orders unlock ₹100
  26. Target running behind
- **Business focus:**
  27. N customers lapsing
  28. New customers behind
  29. Partnr GMV behind
  30. Monthly gate at risk
  31. Returns rising
  32. Visit too short
  33. Next step due
- **CM WhatsApp nudges (Salestrack today; one tap, pre-filled, editable):**
  34. Not punched in
  35. Late punch-in
  36. No visit yet
  37. Late first visit
  38. Idle 2h+
  39. Drive-by check-ins
  40. Fair workday at risk
  41. No orders today
  42. Red – far below target
  43. Yellow – behind target
  44. Trending down MoM
  45. Key customers lapsing
  46. Dormant book
  47. High returns
  48. Incentive nudge
  49. Issue follow-up
  50. Next-step reminder
  51. Message about a mechanic
- **Other tabs:**
  52. Will you finish all N visits today?
  53. Coaching tip
  54. New customer or reactivation
  55. Kudos from your CM

## Manager (CM) alerts (51; the PDF tab "Manager Alerts")
Priorities: Critical, High, Info.
- **Attendance & activity:**
  1. SEs not checked in
  2. SE absent
  3. SE not on field (Critical)
  4. SE ignoring reminders
  5. SE on leave
- **Beat plan & visits:**
  6. Beat plan updated
  7. SE behind on visits (2 PM, under 40%)
  8. Short visits
  9. Below the daily visit minimum
  10. Mechanics overdue for a visit
- **Targets & performance:**
  11. SEs behind on today's targets
  12. SE missed yesterday's target
  13. SE behind monthly pace
  14. SE consistently behind (3 of 4 weeks under 80%)
  15. SE needs coaching
  16. Dark store behind weekly pace
- **Portfolio:**
  17. Customers lapsing
  18. High returns
  19. Dormant book high
  20. Key mechanic slipping
- **Orders & customers:**
  21. Large order cancelled (₹10k+)
  22. Multiple cancellations
  23. Order burst (Critical; 10+ orders in 5 min)
  24. Order issue not resolved
  25. Complaint about an SE
- **Mechanic reassignment:**
  26. Mechanics to reassign
- **Visit quality (AI):**
  27. Visit checklist missed
  28. Customer issue raised in a visit or call
  29. Visit authenticity check
- **Follow-ups & recognition:**
  30. Call next steps due
  31. Team wins
  32. Incentive scheme decision
  33. Incentive budget nearly used
- **Delivery rules:**
  34. Grouping and summaries
  35. Push and colour (only Critical alerts are pushed)
- **Field discipline (Salestrack):**
  36. Late start
  37. No visit yet
  38. Late first visit
  39. SE idle for 2 hours
- **Sales gap (Salestrack):**
  40. Fair workday at risk
  41. No orders today
  42. SE in Red
  43. SE in Yellow
  44. Trending down MoM
- **Customer risk & incentives (Salestrack):**
  45. Open field issue
  46. SE close to an incentive slab
  47. Fair-workday gate failing
  48. SE on track
- **Delivery rules (Salestrack):**
  49. Queue order: flag weights are not punched in 40, no visit yet 35, idle 34–50, Red 25, fair workday 20+, drive-by 18, no orders 16, trending down 14, key customers lapsing 14–23, late start 12, Yellow 12, overdue next step 11, late first visit 10, returns 10, dormant book 10, open issue 9
  50. Done marks and manager pushes
  51. Editable thresholds (15 rules)

## Escalations (35; the PDF tab "Escalations")
- **Levels:** L1 CM, L2 Distribution Lead, L3 VP. The CEO has a national view only.
- **Scenarios with their timing:**
  - SE absent 3 days in a row: goes to the VP on day 3.
  - More than 10% of a cluster's SEs absent: CM and Distribution Lead together.
  - SE far behind monthly target (under 25% by the 15th): straight to the VP.
  - Dark store under 70% of weekly pace: on day 4, then the Distribution Lead on day 6.
  - Cluster under 70% of weekly target: goes to the VP at week close.
  - Partnr share falling 5+ points for 2 weeks: CM, then the VP.
  - Large cancellation of ₹50k+: the Distribution Lead and VP are informed.
  - Order burst: Distribution Lead at 30 min, then the VP at 2 h.
  - Order issue: CM at 24 h, then the Distribution Lead at 48 h.
  - Complaint (2 in 30 days): goes to the VP.
  - Deactivated SE's mechanics not reassigned: Distribution Lead at 48 h.
  - Visit authenticity (3 times a month): goes to the VP.
  - Incentive approval: one level up, with a reminder at 24 h.
  - Budget at 90%: CM and VP together.
  - Dispute: CM within 3 days, then VP / Finance.
- **CM response:** the CM is not timed. The level above sees a count of each CM's unacted alerts.
- **CM on leave or post vacant:** the VP picks a stand-in, and one click moves everything to them.
- **Salestrack national view:**
  - "SEs needing attention, all India": the top 40 SEs.
  - "Manager response (pushes)": SEs flagged against SEs acted on, per territory.

## Manager actions
- **What a CM can do:**
  - Nudge an SE with a pre-filled WhatsApp message drafted by AI, editable before sending.
  - Message the levels below (VP → Distribution Lead / CM / SE).
  - Call SEs and mechanics through Exotel.
  - Track call notes and next steps.
  - Set a focus day (reactivation, new customers, Partnr push, KYC leads), with a mix such as 70%, the day before or that morning.
  - Design a local incentive, which always needs approval one level up.
  - Propose an SE target change, which needs approval.
  - Reassign only a deactivated SE's mechanics.
- **Not allowed:** mid-day plan changes, manual plans, other mapping changes (done by the business analyst) and assigning organic mechanics.
- **The VP picks a stand-in CM.**
- **Salestrack today:**
  - Action queue with Open & nudge / Call / Done.
  - 17 WhatsApp templates.
  - 15 editable rules.
  - Log a call.
  - Resolve / escalate a field issue.
  - Period filters: Today, Last 7 days, MTD, Last month, Last 3 months.

## Visit checklist (AI)
- **Every visit:** pitch Partnr brand, push more spare parts, mention current offers, ask for the order, catch customer issues.
- **New mechanic:** explain how Partnr works, help place the first order (₹1,200+), share the welcome offer.
- **Fewer than 4 orders:** find what he buys elsewhere, agree the next order.
- **Regular:** Partnr switch, add a category.
- **Lapsing / churned / dormant:** ask why he stopped, fix or log the reason, win-back offer, ask for an order.
- **Summary to the CM:** a summary per visit; at 5+ misses in a week the SE gets a coaching nudge, and if it repeats the next week the CM is alerted.

## Call checklist
- **Good call:** ends in an order within 24 h, or a visit request, or lasts at least 4–5 minutes with Partnr products, focus SKUs and the day's agenda pitched. It is judged 24 h after the call starts.
- **Not the SE's fault:** a product we don't stock is logged as a stock gap.
