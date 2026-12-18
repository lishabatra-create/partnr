# Nudges module — functional audit and workflows (19 Nov 2026)

**Status:** audit only. No UI changes until this is approved.

**Sources:**
- Nudges & Triggers sheet (Google Sheet "Management_Dashboard_Questions_with_Nudges", 26 nudges)
- Client calls of 12 and 13 Nov
- Client Q&A ("Dashboard Clarification")
- 9 Nov question list and 16 Nov features index
- Client's old dashboard prototype (partnr-dashboard-proto, `#/alerts`: Alerts & contact log, Nudge log)
- SE app prototype (nudges A–E)
- Our prototype: `#/nudges`, nudge and broadcast modals, Communications next steps, Needs attention

**Labels:**
- **[C]** confirmed by the client (call or written answer)
- **[S]** stated in the sheet or the client's prototype
- **[P]** our proposal, needs client sign-off

---

## 0. Ground rules this audit follows

1. **The system nudges first.** Routine nudges go straight to the SE. The CM sees only what the system couldn't fix, plus things only a person can do. [C 13 Nov: "system should nudge him… if nothing happens by 3–4 h, CM should be notified"]
2. **The CM never writes from scratch.** Every CM nudge is AI-drafted from data; the CM may edit, and edits are recorded. [C 13 Nov: "whatever CM sends is a system-recommended message, one click… content driven by the system"]
3. **The channel is WhatsApp.** No CM↔SE chat inside the app in v1. [C 13 Nov]. The SE app still receives system nudges as push / pop-ups. [S]
4. **Nudge names and reasons come from the 26-nudge sheet.** Additions are only where the client asked for them.
5. **Volume is controlled and prioritised.** [C 12 Nov: "we'll have to be cognizant of the type and number of nudges"]
6. **No nudges to SEs on leave or weekly off.** Leave comes from Darwinbox. [C]
7. **The CM is accountable for 4 KPIs:** new customers, Partnr GMV, unique ordering customers, retail GMV. Visits and orders per day are hygiene. [C] Nudges serve these.
8. **Delivery is not outcome, and an outcome doesn't prove the nudge caused it** (§5).

---

## 1. Nudge inventory

### 1.1 Ownership types

| Code | Meaning |
|---|---|
| **SYS** | System sends to the SE automatically. The CM never needs to see it, except as a count |
| **SYS→CM** | System sends to the SE first; if it isn't resolved within a window, it is handed to the CM ("Needs your nudge") |
| **CM** | The CM sends it (AI-drafted). The system suggests when |
| **SE-only** | Lives only in the SE app (prompt / celebration / helper). No dashboard presence beyond the log |
| **VP** | VP Sales → CM (and optionally to the CM's SEs) |

**Priority scale (one scale, dashboard and SE app):**
- **Mandate:** can't be skipped; the SE must confirm.
- **Critical:** reply required; locks the SE app until answered [S].
- **High:** push, top of the list.
- **Normal:** in the list.
- **Positive:** celebration.

Sources: SE app [S] and the client's old prototype [S]. Mandate was introduced by the client's prototype for VP messages.

### 1.2 The 26 sheet nudges — audited

The sheet column says what the sheet itself states. Every threshold not marked [C] or [S] is [P].

| # | Nudge (sheet) | Sheet trigger | Type | Priority | To | Hand-over to CM [P unless marked] | CM action | Resolved when | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Check-in not done | 8:00 passed, no selfie; critical push [S] | SYS→CM | Critical [S] | SE | No check-in 30 min after the window ends. **Window 9:30–10:30 [C]**, so the trigger moves to 10:30, hand-over at 11:00 | Send (AI) · Call | Check-in recorded | **Keep**; fix the time |
| 2 | No visit for 2 hours | No visit 2 h [S] | SYS→CM | High | SE | Still no visit at 3–4 h idle **[C]** → merges into #4 | via #4 | Visit started | **Keep** (SE-side); the CM sees it only via #4 |
| 3 | No calls for 3 hours | No calls 3 h [S] | SYS | Normal | SE | None | — | Call logged | **Keep, SE-only**; only on days with planned calls [P] |
| 4 | No work for 4 hours | No visit, call or order 4 h; SE must respond [S] | SYS→CM | Critical [S] | SE + CM | **Immediately** (client's "CM should be notified at 3–4 h") [C] | Call (default) · Send | Any field activity (visit start, call, order) | **Keep**; the main CM trigger |
| 5 | N mechanics left to visit | Unvisited on today's plan [S] | SYS | Normal | SE | None (covered by "behind" on Beat Plans) | — | Visits done or day ends | **Keep, SE-only**; once at 15:00 [P] |
| 6 | Today's plan is ready | Plan available [S] | SYS | Normal | SE | None | — | Plan opened | **Keep, SE-only**. Plans update with no CM approval [C] |
| 7 | Call plan changed | Call plan changed [S] | SYS | Normal | SE | None | — | Opened | **Merge with #6** as "Plan updated" (one nudge for any AI change) |
| 8 | Important call | Long-inactive mechanic, or a call requested by the ASM [S] | SYS (inactive) / CM (request) | High | SE | Not done by end of day → into the CM's follow-ups (if the CM requested it) | CM request = a follow-up | Call logged with an outcome | **Keep**. Inactive = **60 days [C]**; "ASM" → CM |
| 9 | Planned call not done | Scheduled call not completed [S] | SYS | Normal | SE | None | — | Call done or rescheduled by AI | **Keep, SE-only** |
| 10 | Special offer today | Offer active today [S] | SYS | Normal | SE | None | — | — | **Keep, SE-only**; fed by Campaigns |
| 11 | Only 10% of today's target | 1 PM: 10% vs ~40% expected [S] | SYS→CM | High | SE | Still < 40% of expected at 16:00 → the CM | Send (AI) · Call | Day pace ≥ 80% of expected at close | **Keep** |
| 12 | Still behind today's target | Behind expected progress [S] | SYS→CM | High | SE | Same as #11 | Same | Same | **Merge #11 + #12 + #26** into one target-pace ladder: 13:00 SE → 16:00 SE + CM |
| 13 | Incentive gate still locked | Gate not unlocked [S] | SYS→CM | High | SE | Gate < 60% on Friday 10:00 (weekly gate [C]) → the CM | Send (AI) | Gate met by week close | **Keep** |
| 14 | You unlocked your incentive gate | Gate unlocked; celebration [S] | SYS | Positive [S] | SE (+ CM recognition list) | — | Optional "well done" | — | **Keep** |
| 15 | Weekly orders target done | Weekly orders hit; celebration [S] | SYS | Positive [S] | SE | — | Optional "well done" | — | **Keep, reworded** to the 4 business KPIs [C], not orders only |
| 16 | Order not placed yet | Cart saved, not placed [S] | SYS | Normal | SE | None | — | Order placed or cart cleared | **Keep, SE-only** |
| 17 | Order cancelled | Cancelled; pop-up Call customer / View order [S] | SYS→CM | High | SE | **Only when a threshold is breached** [C 13 Nov]: repeated cancellations (≥ 3 in 7 days [P]) or a high-value order (≥ ₹5K [P]) | Send (AI) · Call SE | SE called the customer (call logged) within 2 h [P] | **Keep** |
| 18 | Order needs your help | Delivery problem or complaint [S] | SYS→CM | High | SE | Unresolved after 48 h [P] (existing NR-08 rule) | Call · hand to Operations | Issue closed in the order or complaint system | **Keep** |
| 19 | New instruction from your ASM | ASM issued an instruction [S] | CM | High | SE | — (it's the CM's) | It is the CM action | Ack + the linked action (§4) | **Keep**; "ASM" → CM; WhatsApp [C] |
| 20 | ASM changed your plan | ASM modified the plan [S] | — | — | — | — | — | — | **Remove**: the CM can't edit plans [C]. Replace with **"Focus day set by your CM"** (SYS, Normal), sent when the CM sets a focus day [C] |
| 21 | ASM needs your answer | Response required before continuing; critical [S] | CM | Critical [S] | SE | — | It is the CM action | SE replies (needs WhatsApp quick-reply — open) | **Keep**; "ASM" → CM |
| 22 | Personal message from your ASM | Personal message [S] | CM | Normal | SE | — | It is the CM action | Delivered / read | **Keep**; also used for recognition |
| 23 | N reminders not opened | 3 high-priority nudges ignored [S] | SYS→CM | High | SE + **CM** | **Immediately**; this is itself the hand-over trigger [S + old prototype "Manager told"] | Call (default) · Send critical | SE acks or acts on any of them | **Keep**; core CM trigger |
| 24 | Call before you leave [area] | Area-based AI suggestion [S] | SYS | Normal | SE | None | — | — | **Keep, SE-only**; "area" → dark-store locality (no area level [C]) |
| 25 | 2 more ₹1,500+ orders unlock ₹100 | Bonus within reach [S] | SYS | Positive | SE | None | — | — | **Keep, SE-only** |
| 26 | Target running behind | 4 PM: 52% vs ~60% expected [S] | SYS→CM | High | SE | — | — | — | **Merge into #11/12** (it's the 16:00 step) |

**Result:** 26 → **23** (merges: #7 into #6, #12 and #26 into #11; #20 replaced).

| Type | Count | Nudges |
|---|---|---|
| SE-only | 10 | #3, #5, #6, #9, #10, #14*, #15*, #16, #24, #25 (*celebrations also feed the CM's recognition list) |
| SYS→CM (reach the CM only on hand-over) | 8 | #1, #2 (via #4), #4, #11, #13, #17, #18, #23 |
| CM-sent | 4 | #19, #21, #22, #8 (request) |
| New SYS | 1 | Focus day set (replaces #20) |

### 1.3 Missing scenarios — only those the client asked for

| New | Source | Type | Priority | To | Trigger | Hand-over / escalation |
|---|---|---|---|---|---|---|
| N1 Short visit | [C 12 Nov] "notifies both the SE and the manager" | SYS (SE + CM) | Normal | SE; CM gets a daily roll-up, not per visit [P] | Visit shorter than the minimum: **20 min new / 10 min < 4 orders / 5 min regular [C]** | CM: ≥ 3 short visits in a day [P] |
| N2 High returns | [C 13 Nov] "return % above 10% should be highlighted to the CM" | SYS→CM | High | CM | SE return rate > 10% (rolling 7 days [P]) | — |
| N3 Absent several days | [C] 3–4 days without informing | Escalation | Critical | CM + NDH / VP | No check-in and no leave for 3 consecutive working days [P: 3] | To NDH / VP [C] |
| N4 Far behind month target | [C] ~10% by the 15th vs ~50% | Escalation | High | CM + NDH / VP | Month pace ≤ 25% of expected after the 15th [P cutoff] | To NDH / VP [C] |
| N5 Suspicious order burst | [C] 10–20 orders in 5 min | Escalation | Critical | CM + VP | ≥ 10 orders by one SE in 5 min [C] | To VP; the orders are held for review [P] |
| N6 VP message | [S old prototype], features CM-17 | VP | Mandate / Critical / Normal | CM (± the CM's SEs) | VP sends | CM must ack a Mandate |
| N7 Call next step due | [C 12 Nov] "mark done or send a reminder" | Follow-up (§4) | Normal | CM / SE | A next step from a CM call reaches its due date | Overdue → reminder (§4) |

**Not added (on purpose):**
- *Idle in app* and *Off plan* (from the old prototype) overlap #4 and Beat Plans adherence.
- *Customers lapsing* already lives in Customers and the AI plan (#8 covers the call).
- *Business alerts* (High Alert dark store, KAM ₹50k+, repeat ₹5k+) are order and store events. They belong to Needs attention / Orders, not to SE nudges; Nudges links to them (§6).

---

## 2. Lifecycle — detection to resolution

### 2.1 States (one record per nudge per SE)

```
DETECTED → (suppressed?) → SENT_TO_SE → DELIVERED / FAILED
   → ACKED / SKIPPED(reason) / IGNORED
   → RESOLVED (issue fixed, from data)  → CLOSED
   → HANDED_TO_CM (window passed, not resolved)
        → CM_ACTIONED (send / call / skip with reason)
        → RESOLVED → CLOSED
        → ESCALATED (NDH / VP rule met) → CLOSED by an upper level or RESOLVED
   → EXPIRED (window over, condition no longer applies, e.g. day ended) → CLOSED
```

### 2.2 Per-step rules

| Step | Rule | Status |
|---|---|---|
| Detect | Rule engine on live events: check-in, visit start/end, call log (Exotel), orders, cancellations, returns, gate progress, plan. **Re-check the condition just before sending**, to avoid a stale nudge. | [P] |
| Suppress | Skip if: SE on leave or weekly off [C]; same nudge still open for this SE; a stronger nudge on the same issue is open (#4 suppresses #2 and #3); SE over the daily budget (non-critical only) [P] | [P] |
| Send to SE | Push / pop-up in the SE app [S]. Critical locks the app [S]. CM nudges go on WhatsApp [C] | channel [C]; WhatsApp receipts open |
| Acknowledge | **Required:** Critical, Mandate, #19 instruction, #21. **Optional:** High. **None:** Normal, Positive [P] | [P] |
| Skip | SE picks a fixed reason: *Already covered · Wrong timing · Not for me · Acting on it later* [S old prototype]. Not allowed on Mandate / Critical | [S] |
| Resolve | **Only from data**, per nudge (§1.2 "Resolved when"). An ack alone never resolves | [P] |
| Hand to CM | Window passed and not resolved, OR #23 (3 ignored), OR a threshold rule (#17, N2) | [C] for the principle; windows [P] |
| Repeat | At most once per nudge per window; a second send only on a new trigger (e.g. #11 at 13:00, then 16:00). No repeats after hand-over; the CM owns it | [P] |
| Escalate | N3, N4, N5 → NDH / VP [C]. A CM-handed item untouched for 24 h → shown to the NDH [P] | [C] / [P] |
| Close | Resolved, or expired at end of day (daily nudges), end of week (#13), or month (N4) | [P] |
| Duplicates | Key = SE + nudge code + issue instance (e.g. order id). One open record per key. A new trigger on an open key updates the evidence and doesn't send again | [P] |
| Outdated | Expiry per nudge (default 4 h [S old prototype]); expired-unacked → "Resend" offered to the CM only if the issue is still open | [S] / [P] |

### 2.3 Data the backend needs
- Attendance: check-in time, selfie, leave / week-off (Darwinbox).
- Field events: visit start/end with duration, call logs (Exotel, with outcome), app activity.
- Orders: placed, cancelled, returned, value, time; complaints and delivery issues.
- Targets: daily, weekly and monthly per SE for the 4 KPIs; expected-by-now curve; gate status.
- Plan: today's beat, priority visits, focus day.
- Customers: last order date (60-day inactivity rule), mapping SE → customer.
- Nudge store: the record in §2.1 plus message text, template, edits and delivery receipts.

---

## 3. Manager actions and bulk interventions

### 3.1 Actions on a "Needs your nudge" item

| Action | Behaviour | Recorded as |
|---|---|---|
| **Send** | Opens the AI draft prefilled with the reason and evidence. The CM can send as is or edit (the edit is logged with a diff). Sent via WhatsApp (provider API; if not available in v1, a WhatsApp deep link with the text, marked "sent by CM" when confirmed [P]) | CM_ACTIONED · send · template code · edited y/n |
| **Call** | Exotel bridge call to the SE [C]. After the call: pick an outcome from a fixed list (reached / no answer / committed to action / issue explained) [S old prototype contact log]. AI call summary + next steps → Follow-ups (§4) [C] | CM_ACTIONED · call · outcome · linked call id |
| **Skip** | The CM picks a reason: *Already spoke to them · Genuine reason (e.g. vehicle) · Not a real issue · Will handle later*. "Will handle later" keeps the item open; the others close it as "dismissed by CM" | CM_ACTIONED · skip · reason |
| **Send to all** (per reason group) | Opens the bulk review (§3.3) | one record per SE |

### 3.2 "Send a nudge" (header CTA)

1. **Who:** one SE · selected SEs · cohort · dark store · city · whole team (CM's authorised scope only). The count updates live.
2. **Why** (required, from the CM list): Instruction (#19) · Needs your answer (#21, Critical) · Personal / recognition (#22) · Important call request (#8) · Behind target (#11) · Gate locked (#13). Mandate is VP-only [P].
3. **Message:** the AI drafts per SE from that SE's data (personalised), in Hindi or English per the SE's language setting [P]. The CM edits a shared part; personal numbers stay per SE.
4. **Options:** expiry (default 4 h) · ack required (forced on for Critical) · schedule (now / 08:30 stand-up / tomorrow 08:30).
5. **Review** (§3.3), then Send.

### 3.3 Bulk review (Send to all / multi-recipient)
- A list of each recipient with their personalised message, and checkboxes (all ticked).
- **Auto-excluded, shown with a reason:**
  - on leave or weekly off
  - same nudge already open or sent in 24 h
  - issue already resolved since detection (re-checked now)
  - daily budget used
  - not in the CM's scope
- The CM can untick anyone; there's a preview per SE.
- The confirm button states the count: "Send to 7 SEs (2 skipped)".

### 3.4 AI drafting rules [P]
- Inputs: nudge reason, live evidence (numbers), the SE's name and language, today's plan (next priority customer), cohort and gate.
- Output: ≤ 300 characters, one specific ask, one concrete next step (named customer or number), no blame.
- Every draft carries a template code, so later analysis can compare templates.

### 3.5 Recording
Every CM action writes to the nudge record and appears in the Nudge log and the SE's profile (My Team › SE › Nudges & messages, features CM-35). The VP sees the CM's activity (features VP-10, nudge health per CM).

---

## 4. Automated follow-up tracking

### 4.1 Sources → follow-up items

| Source | Created when | Owner | Due | Verified done by | Status |
|---|---|---|---|---|---|
| CM↔SE call next steps | AI call summary lists next steps; the CM confirms them [C] | CM or SE (per step) | From the summary or default +1 day [P] | CM ticks it, or a data match (e.g. "visit Krishna Motors" → visit logged) | [C] concept, [P] verification |
| CM instruction (#19) | CM sends an instruction with an action | SE | Set in the composer (default end of day) | Linked event (visit, call or order on the named customer), else SE "done" + CM confirm | [P] |
| Critical / #21 needing an answer | Sent | SE | Expiry (4 h) | SE reply received | [S] |
| SE commitment | SE says "Acting on it later" (skip reason) or a call outcome "committed to action" | SE | End of day [P] | Data match on the issue (e.g. pace recovered) | [P] |
| Missed target / unresolved performance | N4, or #11 handed over twice in a week | CM | Weekly review day | Pace back above 80% of expected [C: 80% PIP rule] | [C] threshold, [P] flow |
| Customer / order issue | #17 / #18 handed over | SE (Ops for delivery) | 48 h [P] | Order or complaint closed in the source system | [P] |

### 4.2 States and reminders
- **Open → Due today → Overdue → Done (verified) / Done (self-reported) / Cancelled.**
- Reminders [P]:
  - SE-owned items get an auto reminder nudge at the due time, and once more when overdue.
  - CM-owned items appear in "Follow-ups due".
- Escalation [P]: SE-owned items overdue by 2 days → shown to the CM as "Needs your nudge"; CM-owned items overdue by 3 days → visible to the NDH.
- Every follow-up stores its **origin link** (call id / nudge id / instruction id) and shows "From: call with Rahul, 18 Nov".

### 4.3 Where they live
One store (today `P.commitments` = CM tasks + call next steps). Nudges shows **due and overdue only**; Communications keeps the full call history.

---

## 5. Outcomes and tracking

### 5.1 Two separate tracks

| Track | States | Source |
|---|---|---|
| **Delivery** | Sent · Delivered · Read · Failed · Expired | SE app push receipts [S]; WhatsApp provider receipts (**open: does the provider give them?**) |
| **Response** | Acknowledged · Skipped (reason) · Ignored · Replied | SE app [S]; WhatsApp quick-reply (open) |
| **Operational** | Action pending · Action done · Issue resolved · Unresolved at expiry · Escalated | Event data only (§1.2 "Resolved when") |

### 5.2 Honest attribution [P]
- The log says **"Issue resolved 13:22 (visit started)"**, never "Nudge worked".
- Aggregate effectiveness per nudge type is shown only as **"resolved within window after nudge"**, next to the **baseline**: the same condition resolving without a nudge, e.g. days or SEs where the rule was suppressed. Example: "No work 4 h: 68% back on beat within 45 min after a nudge vs 41% without". Without a baseline, no effectiveness claim is shown.
- Campaign or incentive credit never comes from nudges.

### 5.3 What the CM sees
- Per item: delivery, response and operational status in one row.
- Per day: counts in one line (sent by system / you · handed to you · resolved · escalated).
- Weekly, if wanted later: per-template resolution vs baseline (for the VP or ops, not the CM's daily view).

---

## 6. Integrations — what Nudges uses and what it must not duplicate

| Module | Relationship | Rule |
|---|---|---|
| **Command Centre / Needs attention** | Shows top items; escalations N3–N5 also appear there | Needs attention links to Nudges for "handed to you" items. **Remove** its separate "escalated nudge not acknowledged" copy (`nudgeesc`) once Nudges owns it |
| **My Team / SE profile** | Reach out today (My Team) uses the same hand-over items | **One source:** Reach out today = Needs your nudge filtered to that view. SE profile shows that SE's nudge history (CM-35) |
| **Targets and gates** | Supplies #11, #13, N4 thresholds and expected-by-now | Nudges reads; never edits targets |
| **Beat Plans** | #1, #2, #4, #5, #6, #9, focus day | Focus day is set in Beat Plans; Nudges only sends the "Focus day set" nudge. No plan editing |
| **Visits & Calls** | N1 short visits; Exotel call logs; AI call summaries | Call outcome and summary come from here; Nudges stores only the link |
| **Customers & Opportunities** | #8 inactive (60 days), #17 cancelled-order customers | Customer lists stay there; a nudge links to the customer |
| **Communications** | Call history, CM↔SE call summaries, next steps | Full history stays in Communications; Nudges shows due follow-ups only |
| **Campaigns** | #10 offer today; "Nudge SEs behind" from a campaign | Campaign nudges go through the same send flow with the campaign id as context; no separate campaign messaging |
| **Settings** | Rules, thresholds, templates, budget | Central only; CM can propose changes (NDH / VP approval [C chain]). **Move** nudge history out of Settings (it duplicates the log) |
| **Notifications (bell)** | Escalations, VP messages | The bell links into Nudges; it isn't a second list |
| **~80 "Nudge" buttons across 19 modules** | All open the same Send a nudge window with a reason and context | One composer, one record format |

---

## 7. Missing, duplicated and unnecessary functionality (current prototype)

**Missing:**
1. A "Needs your nudge" list driven by hand-over rules (the current overview only lists unacknowledged / overdue).
2. Reason-based AI drafts (Vatsal-style); today it's free text plus 4 fixed templates.
3. Data-based resolution; outcomes are seeded text.
4. Skip with reasons (SE and CM).
5. Expiry per nudge and resend to unacked.
6. Bulk review with auto-exclusions (leave, duplicate, resolved, budget).
7. VP messages including Mandate.
8. Escalations N3–N5 inside the nudge flow.
9. Leave suppression.
10. The Mandate / Critical / High / Normal / Positive scale (today High / Medium / Low).
11. Follow-up verification and origin links.
12. Per-SE status inside group nudges.

**Duplicated:**
1. Nudge history appears in Settings and in Nudges.
2. Escalated nudges appear in Needs attention and in Nudges.
3. "Reach out today" (My Team) and Nudges compute hand-overs separately.
4. Broadcast and Send nudge are two composers.

**Unnecessary:**
1. KPI card row (replace with one AI line).
2. Three tabs (one page).
3. Free-form "Ask SE to acknowledge" checkbox (ack is set by priority).
4. "All Reds" audience label (use cohort / behind target).
5. Random seeded nudges.

**Wrong data:**
1. Check-in at 8:00 → 10:30.
2. Inactive threshold "awaiting" → 60 days.
3. "Manager" / "ASM" wording → CM.

---

## 8. Business rules needing client confirmation

| # | Question | Our proposal |
|---|---|---|
| 1 | WhatsApp provider: do we get delivery / read receipts and quick-reply buttons? If not, can CM messages go via the SE app for Critical / #21? | API with receipts; fallback: Critical via SE app push |
| 2 | Hand-over windows: #1 +30 min, #4 immediate, #11 at 16:00, #13 Friday 10:00, #17 ≥ 3 cancels in 7 days or ≥ ₹5K | As listed |
| 3 | Daily nudge budget per SE (non-critical) | 6 per day, max 1 per hour |
| 4 | Which nudges need an SE ack | Critical, Mandate, #19, #21 |
| 5 | Can CMs edit AI drafts freely? | Yes, with the edit logged |
| 6 | Escalation thresholds to NDH / VP: absent days (3?), month pace after the 15th (≤ 25%?), order burst (≥ 10 in 5 min) | As listed |
| 7 | Consequence for an SE who repeatedly ignores nudges | CM hand-over + a weekly count on the SE profile; no penalty in v1 |
| 8 | Return-rate window for N2 (> 10% over 7 days?) | 7 days |
| 9 | Short-visit roll-up to the CM: per visit or daily? | Daily roll-up, ≥ 3 in a day |
| 10 | Is Mandate VP-only, or can CMs use it? | VP-only |
| 11 | Language of AI drafts per SE | SE's app language; Hindi default |

---

## 9. Validation of the one-page structure

| Section | Covers | Verdict |
|---|---|---|
| **AI summary** | What needs the CM now, what the system handled | Keep. One line + "Nudge all" |
| **Needs your nudge** | All SYS→CM hand-overs (#1, #4, #11, #13, #17, #18, #23, N1–N2), grouped by reason, with Send / Call / Skip / Send to all | Keep. Escalations N3–N5 show here with an "Escalated to NDH / VP" tag, so the CM isn't left out |
| **Follow-ups due** | §4 items due or overdue, with Send reminder / Mark done | Keep. Up to 5 rows; full list in a side panel |
| **Nudge activity & outcomes** (log) | Every nudge from system, CM and VP: delivery, response, operational status, escalation; filters by group and priority; per-SE status in group nudges; resend to unacked | Keep (the old prototype's log, plus outcome columns) |
| **Gap: VP messages** | Mandate / Critical from the VP that the CM must ack | **Add a conditional strip above the AI line**, shown only when there are new VP messages |
| **Header CTA: Send a nudge** | §3.2–3.4 | Keep. Covers individual, group, cohort, dark store, city and team |

**Final order:**
1. VP strip (conditional)
2. AI summary
3. Needs your nudge
4. Follow-ups due
5. Nudge activity & outcomes

Header: **Send a nudge**.

**Simplicity check (50 SEs):**
- On a normal day the system handles about 90% of nudges.
- The CM sees a handful of hand-over cards grouped into 3–5 reasons and clears them with "Send to all" after one review.
- Everything else is a log he only opens when asked "did Rahul get my message?".

---

## 10. Next step
On approval of §1–§9 (and answers to §8 where possible):
1. Rebuild the sample data around this lifecycle (rule-driven, data-based resolution).
2. Then the UI in the order of §9.
3. Then remove the duplicates listed in §7.
