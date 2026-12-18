# Nudges module — analysis and build plan (19 Nov 2026)

Sources used: the current prototype (`js/mod-nudges.js`, nudge and broadcast modals in `js/core.js`, nudge rules and seeded nudges in `js/data.js`, Settings › nudge history / templates / rules in `js/mod-actions.js`), the 12 Nov and 13 Nov client call transcripts, the client Q&A PDF ("Dashboard Clarification"), the 9 Nov question list, the 16 Nov features index, the SE app prototype (nudge catalogue A–E), and the SE business-goals Q&A.

Labels used below: **[Client]** = said by the client · **[Proposed]** = our recommendation, needs client sign-off.

---

## 1. What the client actually said about nudges

| Topic | What was said | Source |
|---|---|---|
| The CM's main job | "As a CM, my actions will be around nudging the SE with data or insights which are dependent on the activity of the salesperson." Other levers: call the SE, call the mechanic, local incentive (with approval). | [Client] 12 Nov |
| What a CM nudge looks like | Vatsal's own prototype: per-SE cards such as "Vishal Kumar not on field · 14 customers lapsing · returns 14% · dormant book 95%". Click opens visit history; one tap sends a **pre-populated, AI-written WhatsApp**. | [Client] 12 Nov |
| Two kinds of nudge | **System nudges** sent automatically; **manager nudges** where AI drafts and the CM sends. Every level can nudge the level below (VP → CM → SE). | [Client] 12 Nov, Q&A |
| System first, CM second | "Him not visiting for the last two hours, the system should nudge him. If even after the nudge nothing happens by 3–4 hours, the CM should be notified: take an action now." | [Client] 13 Nov |
| Threshold-based escalation | Cancellations and returns always happen; only when a **threshold is breached** does it go to the CM (e.g. returns > 10%). | [Client] 13 Nov |
| Channel | **WhatsApp is primary.** No in-app chat between SE and CM in v1 ("I don't want a lot of change for the SE"). But "whatever the CM sends on WhatsApp is a **system-recommended message**, sent in one click… the content should be driven by the system" and monitored. | [Client] 13 Nov |
| Volume | "We'll have to be cognizant of the type and number of nudges… there's no limit to it. We will have to prioritise." The SE must be able to tell which nudges are critical. | [Client] 12 Nov |
| What CMs nudge about today | 80–99% of conversations are about a few metrics: target vs achievement so far (e.g. "₹10,000 by end of day, you've done 2 of 10 new customers"), visits. Mid performers get a personal WhatsApp; bottom performers get a call. Today an analyst posts an Excel screenshot in the group tagging who's behind. | [Client] 12–13 Nov |
| Escalations to VP / leadership | SE absent 3–4 days without informing; ~10% of target by the 15th vs ~50% expected; repeated cancellations; fraud-like bursts (10–20 orders in 5 min). | [Client] 12 Nov, Q&A |
| Short visits | A visit below the minimum duration notifies **both the SE and the manager** (20 min new, 10 min < 4 orders, 5 min regular). | [Client] 12 Nov |
| Call next steps | Exotel call summary gives the CM 2 next steps per call; he marks them done or **sends a reminder**. "I won't be able to track what I discussed with 50 SEs." | [Client] 12 Nov |
| List ownership | "We need one agreed, finite list of nudges." Client asked **us** to propose the V1 list of business-accretive nudges (system vs CM-triggered) and priorities. | [Client] 12 Nov, Q&A |
| Leave | Leave is approved in Darwinbox. SE app: "Not working today? Your targets and nudges pause for the day." | [Client] + SE app |
| Consequences of ignoring | Not decided by the client. Our proposal so far: the manager gets an alert after repeated ignored nudges; critical nudges can block the SE app until answered. | SE Q&A |

**Conclusion:** the client sees nudges as *the* CM action, not a messaging feature. A CM should open the module and know **who to nudge now, about what, with a ready message**, and later **whether it worked**. The system should absorb the routine nudges; the CM should see only what the system could not fix.

---

## 2. How the module is today (prototype, `#/nudges`)

**Route:** "Nudges & Follow-ups", tabs Overview · Nudge history · Follow-ups. Header CTA "Send nudge".

| Part | What it does |
|---|---|
| Overview KPIs | Nudges sent · Acknowledged · Awaiting response (n overdue) · Open follow-ups (n overdue) |
| Overview lists | "Not acknowledged in time" (Resend) · "Overdue commitments" (Nudge) · note linking to Needs attention for escalated nudges |
| Nudge history | Table reused from Settings (`P.acViews.nudges`) |
| Follow-ups | Table of CM follow-ups + call next steps (`P.commitments`), filters Open / Overdue / Done |
| Send nudge modal | Free text (160 chars), 4 fixed templates, priority High/Medium/Low, send now / 13:00 / tomorrow 08:30, "Ask SE to acknowledge", phone preview. Dedup: same topic within 24 h skipped; cap 3 manual nudges per SE per day |
| Broadcast modal | Audience: current filters / "All Reds" / "Gate at risk"; same dedup and cap |
| Rules (Settings) | 8 system rules NR-01…NR-08 with trigger, recipients, priority, frequency, escalation |
| Entry points | ~80 "Nudge" buttons across 19 modules open the same modal |
| Data | 64 random seeded nudges (Manual / AI / System / Broadcast), statuses Sent → Delivered → Read → Acknowledged → Completed, seeded outcome text |

---

## 3. What's wrong or missing

### 3.1 Wrong job: it's a log, not a decision tool
- The page answers "what did I send?", not "**who should I nudge now?**". The client's own prototype starts from the SE and the signal, then the message. The **Suggested nudges** list (CM-14, "Locked internally") does not exist on this page.
- KPIs count activity (sent, acknowledged), not outcome. A CM with 50 SEs can't use "64 nudges sent".

### 3.2 System vs CM nudges are mixed together
- The client's model is a ladder: system nudges the SE → if not fixed in X time, the CM is told → if still not fixed or a hard threshold is hit, the VP is told. The page has no view of "what the system handled on its own today" and "what the system handed to me".
- Escalated nudges live in Needs attention, rules in Settings, history in a third place. Three homes for one flow.

### 3.3 No proof a nudge worked
- "Outcome" is seeded text. There is no rule like "a *no visit for 2 h* nudge **worked** if a visit check-in happened within 45 min".
- Without a "worked %" per nudge type, nobody can prune noisy nudges, which is exactly the client's volume concern.

### 3.4 Channel and status assumptions don't match the client
- Client: WhatsApp, one click, system-written. Our statuses **Read / Acknowledged** need WhatsApp Business API receipts and an interactive "Got it" button. **Unconfirmed** — must be asked (which WhatsApp provider, are templates pre-approved, are receipts available?).
- Free-text editing is open with no record of what the CM changed. The client wants CM content system-driven and monitored.
- Only 4 hard-coded templates; the features list has a 17-code template library (CM-62) that isn't wired in.

### 3.5 Priorities don't match the SE app
- SE app: **Critical** (locks the app until answered), **High**, **Normal**, **Positive** (celebration).
- Dashboard: High / Medium / Low. One scale is needed end to end.

### 3.6 Volume control is per-module, not per-SE
- Cap 3 manual nudges/SE/day and the SE app's "at most one nudge per hour" are separate. System + CM + VP + campaign nudges need **one shared daily budget per SE**, with critical ones exempt.

### 3.7 Missing pieces
- **Positive nudges** (recognition: "first Partnr order this week", gate unlocked). The client asked which positive outcomes to highlight.
- **Team broadcast for stand-up (8:30–9:00):** today an analyst posts an Excel screenshot. A system-generated morning message (who's ahead, today's focus day) replaces it.
- **Leave / weekly off:** suggestions must skip SEs on leave (Darwinbox status); system nudges pause.
- **Call next steps reminders** (client asked for "send a reminder") — present as Follow-ups but not tied to a reminder nudge.
- **VP layer:** VP broadcasts landing in the CM's view (CM-17), nudge health per CM (VP-10).
- **Data freshness guard:** re-check the signal just before sending (a nudge saying "0 visits" when one was logged 2 min ago destroys trust).

### 3.8 Data and wording issues
- NR-01 uses reporting time 8:00; client says check-ins happen 9:30–10:30.
- NR-04 "inactive" threshold "awaiting confirmation"; client now says **60 days** (30 = at risk).
- Broadcast audience "All Reds" uses an internal band name; client language is cohorts (Blue/Yellow/Orange/Green) and "behind target".
- "Manager" appears in UI copy; the role is **CM**.
- Seeded nudges are random: the same SE can get 3 contradicting nudges; acknowledged/completed rates are not believable.

---

## 4. Proposed module (what to build)

**Name:** "Nudges" (follow-ups stay, but as a tab). **Principle:** the system nudges first; the CM sees only suggestions, escalations and results.

### 4.1 Page structure

**Header:** title · period (Today default) · City / Dark store filter · primary CTA **Send nudge** · secondary **Team message** (broadcast).

**KPI row (4):**
| KPI | Meaning | Click |
|---|---|---|
| To nudge now | Suggested nudges waiting for the CM | To send tab |
| Handed to you | System nudges ignored past their window, now the CM's | To send, filtered |
| Worked | % of nudges sent in the period that led to the expected action in time (x / sent) | Results tab |
| Open follow-ups | Call next steps and commitments not done (n overdue) | Follow-ups tab |

**AI insight (one line, AI strip):** e.g. "6 SEs haven't visited since 11:00; 4 already ignored the system nudge. Nudge all 6 — this message worked 71% of the time this week."

**Tabs:**

1. **To send** (default) — suggested nudges, grouped by reason, not by SE:
   - Group header: reason ("No visit for 3 h", "Behind today's target at 1 pm", "Short visits", "Customers lapsing", "Call next step due"), count of SEs, why it matters in one line, **Send to all (n)**.
   - Row per SE: avatar, name, dark store, the evidence (e.g. "Last visit 10:48 · 3 of 14 visits done"), whether the system already nudged ("System nudged 12:50 · no response"), **Send** (opens the drafted WhatsApp) · **Call** · **Skip** (reason).
   - Badge "Handed over by system" on rows that came from the ladder.
   - SEs on leave or weekly off never appear; SEs at their daily nudge budget show "Daily limit reached".
2. **Results** — what was sent and whether it worked:
   - Table: time · to (SE / group) · reason / template · sent by (System / CM / VP) · status (Sent · Delivered · Read*) · **Outcome** (Worked · Not yet · Didn't work, with the evidence, e.g. "Visit at 13:22") · action (Resend · Call).
   - Summary strip: worked % by reason, so weak nudges are visible.
   - *Read only if the WhatsApp provider returns receipts.
3. **System nudges** — what the system did on its own today (read-only):
   - Per rule: sent to n SEs · fixed without you n · handed to you n. One click shows the SEs.
   - This proves the system is reducing the CM's work (the client's critical principle).
4. **Follow-ups** — call next steps (Exotel) and CM commitments, with **Send reminder** (a nudge) and **Mark done**. Same table as today, reminders added.

**Settings (central, not CM-editable):** rule catalogue, templates, budgets, escalation windows. CM can **propose** a change (goes to NDH / VP), consistent with the approval chain.

### 4.2 Send nudge (modal) — redesigned
- Opens pre-filled from the context (reason + evidence): AI-written message in the SE's language (Hindi default), using a **template code** (e.g. `T07 behind-target-1pm`).
- CM can edit; edits are logged and the template stays linked (client: "content driven by the system").
- Shows: recipients, which already got the same nudge today (skipped), budget left, preview as a WhatsApp message.
- Options: **Ask SE to reply "Done"** (only if the provider supports quick replies), schedule (now / at stand-up 8:30 / tomorrow 8:30 — never mid-day for focus-day nudges).
- On send: logs the nudge, sets the success check (e.g. "a visit within 45 min"), and the outcome is filled automatically.

### 4.3 Team message (broadcast)
- Audiences in client language: all my SEs · a city · a dark store · a cohort · SEs behind target · SEs with a gate at risk · selected SEs.
- **Stand-up message** preset (8:30): yesterday's top 3, today's focus day, team pace. Replaces the Excel screenshot in the WhatsApp group.
- Positive message preset: name the SEs who hit something today.

### 4.4 One priority scale (dashboard + SE app)
| Level | SE app behaviour | Example | Counts toward budget |
|---|---|---|---|
| Critical | Push + app locked until answered | No work for 4 h; CM critical acknowledgement | No |
| High | Push, top of the list | Order cancelled; behind target at 1 pm | Yes |
| Normal | In list | Plan updated; offer live today | Yes |
| Positive | Celebration | Gate unlocked; first new customer | No |

### 4.5 Escalation ladder [Proposed thresholds, to confirm]
| Signal | System nudges SE | Handed to CM | Escalated to NDH / VP |
|---|---|---|---|
| No check-in | 10:30 (end of check-in window) | 11:00 still none | 3–4 consecutive days absent without leave [Client] |
| No visit / activity | 2 h idle | 3–4 h idle after the nudge [Client] | Repeats 3 days in a week |
| Behind today's target | 13:00 and 16:00 checks | Below 40% at 16:00 | — |
| Behind month target | Weekly | Below 80% of pace 3 of last 4 weeks [Client: 80% PIP rule] | ~10% of target by the 15th [Client] |
| Short visits | Each short visit | ≥ 3 short visits in a day | — |
| Returns / cancellations | — | Return % > 10% [Client] or repeated cancellations | Repeated, or fraud-like burst (10–20 orders in 5 min) [Client] |
| Customers lapsing | Weekly list | ≥ 10 of the SE's regulars lapsing | — |
| Ignored nudges | — | 3 high nudges ignored in a day | Repeated over a week |

### 4.6 V1 nudge catalogue — the 26 nudges from our "Nudges & Triggers" sheet

Source: Google Sheet "Management_Dashboard_Questions_with_Nudges" › tab **Nudges & Triggers** (26 nudges, sent to the client on 9 Nov; client asked us to finalise them). The sheet has no priority column. Priority below is **from the sheet** where its trigger text says so (Critical / celebration), otherwise **[Proposed]**, using the SE app scale Critical · High · Normal · Positive. "CM sees" = whether it reaches the dashboard. Changes reflect the 12–13 Nov calls.

| # | Category | Nudge (SE app) | Trigger (sheet) | Priority | Sent by | CM sees | Change after client calls |
|---|---|---|---|---|---|---|---|
| 1 | Attendance & activity | Check-in not done | Reporting time 8:00 passed, no selfie | **Critical** (sheet) | System | If still none 30 min later | Reporting time → end of check-in window **10:30** (check-ins 9:30–10:30) |
| 2 | Attendance & activity | No visit for 2 hours | No visit for 2 h | High | System | Only if ignored → hands over at 3–4 h idle [Client] | — |
| 3 | Attendance & activity | No calls for 3 hours | No calls for 3 h | Normal | System | No | Only on days the plan has calls |
| 4 | Attendance & activity | No work for 4 hours | No visit, call or order for 4 h; SE must respond | **Critical** (sheet) | System | **Yes, always** | Matches client's "notify CM at 3–4 h" |
| 5 | Attendance & activity | N mechanics left to visit | Unvisited mechanics on today's plan | Normal | System | No (rolled into "behind") | Send once, at 15:00 |
| 6 | Attendance & activity | Today's plan is ready | Daily beat plan available | Normal | System | No | Also "plan changed by AI" (no CM approval) [Client] |
| 7 | Plan & customer | Call plan changed | Call plan changed | Normal | System | No | — |
| 8 | Plan & customer | Important call | Long-inactive mechanic, or a call requested by the ASM | High | System / CM | Request only | ASM → CM; inactive = **60 days** [Client] |
| 9 | Plan & customer | Planned call not done | Scheduled call not completed | Normal | System | No | — |
| 10 | Plan & customer | Special offer today | Offer active today | Normal | System | No | Tie to campaign / focus day |
| 11 | Targets & incentives | Only 10% of today's target | 1 PM: 10% achieved vs ~40% expected | High | System | Yes, if still behind at 4 PM | — |
| 12 | Targets & incentives | Still behind today's target | Behind expected progress | High | System → CM | Suggested nudge for CM | Merge with #26 (one 4 PM check) |
| 13 | Targets & incentives | Your incentive gate is still locked | Gate not unlocked | High | System | Gate-at-risk list | Weekly gate: Friday check [Client: weekly + monthly gates] |
| 14 | Targets & incentives | You unlocked your incentive gate | Gate unlocked | **Positive** (sheet: celebration) | System | Recognition list | CM can add a "well done" |
| 15 | Targets & incentives | Weekly orders target done | Weekly orders target hit | **Positive** (sheet: celebration) | System | Recognition list | Use the 4 business KPIs, not orders only |
| 16 | Orders | Order not placed yet | Cart saved, not placed | Normal | System | No | — |
| 17 | Orders | Order cancelled | Order cancelled; pop-up Call customer / View order | High | System | Only above threshold (repeated cancellations) [Client] | — |
| 18 | Orders | Order needs your help | Delivery problem or complaint | High | System | Only if unresolved 48 h | — |
| 19 | Manager | New instruction from your ASM | ASM issued an instruction | High | CM | Yes (it's his) | ASM → CM; sent on WhatsApp, system-written [Client] |
| 20 | Manager | ASM changed your plan | ASM modified the plan | — | — | — | **Remove**: CM can't edit plans; replace with "Focus day set by your CM" [Client] |
| 21 | Manager | ASM needs your answer | ASM requires a response before continuing | **Critical** (sheet) | CM | Yes | ASM → CM; needs reply buttons on WhatsApp (to confirm) |
| 22 | Manager | Personal message from your ASM | Personal message | Normal | CM | Yes | WhatsApp |
| 23 | Manager | N reminders not opened | 3 high-priority nudges ignored | High | System → CM | **Yes** — "Handed to you" | This is the hand-over trigger for the CM |
| 24 | Home AI suggestion | Call before you leave [area] | Area-based call suggestion | Normal | AI | No | "Area" is not a level any more → "before you leave [dark store]" |
| 25 | Home AI suggestion | 2 more ₹1,500+ orders unlock ₹100 | 2 more orders unlock bonus | Positive | AI | No | — |
| 26 | Home AI suggestion | Target running behind | 4 PM: 52% vs ~60% expected | High | AI | via #12 | Merge with #12 |

**Missing from the sheet** (from the calls): short visits (SE + CM) · customers lapsing (regulars, 60-day rule) · return % > 10% (CM) · SE absent 3–4 days (escalate) · ~10% of month target by the 15th (escalate) · fraud-like order bursts (escalate) · call next step due (CM reminder) · VP broadcast.

**Where the CM acts:** #4, #11/12, #13, #19, #21, #22, #23, plus the hand-overs from #1, #2, #17, #18. Everything else is system-only and shows in the "System nudges" tab as counts.

### 4.7 Data model (per nudge)
`id · to (SE ids or group) · from (System rule id / CM / VP) · reason code · template code · text sent · edited by CM (y/n, diff) · priority · channel (WhatsApp / push) · sent at · delivery status (if provider supports) · success check (event + window) · outcome (worked / not yet / didn't) + evidence event id · escalated to (CM / NDH / VP, at) · linked alert / campaign / call id`.

---

## 5. Build plan

### Phase 0 — Decisions and inputs (before design changes)
1. Confirm with the client: WhatsApp provider; pre-approved templates; are delivery / read receipts and quick-reply buttons available? (decides whether "Acknowledged" exists)
2. Send the V1 catalogue (§4.6) and ladder (§4.5) for sign-off: thresholds, who sends, priority, repeat limits.
3. Confirm the daily nudge budget per SE (proposal: 6 non-critical per day, max 1 per hour, critical exempt).
4. Confirm whether CM edits to AI messages are allowed freely, or only within a template.
5. Confirm consequences of ignored critical nudges (proposal: CM hand-over + weekly count in the SE profile; no penalties in v1).

### Phase 1 — Data and rules (prototype data, `data.js`)
- Replace random seeded nudges with rule-driven ones from the SE day simulation (visits, check-ins, targets), so every nudge has a reason, evidence and a real outcome.
- Fix NR rules (check-in 10:30, inactive 60 days, client terms), add the catalogue §4.6 with success checks and hand-over windows.
- Add the shared per-SE budget and leave suppression.
- Acceptance: every nudge in the log can be traced to a rule or a CM; worked % is computed, not seeded.

### Phase 2 — "To send" (the main screen)
- KPI row, AI insight, grouped suggestions with Send to all / Send / Call / Skip, "Handed over by system" badge, budget and leave handling.
- Acceptance: a CM can clear the morning's suggestions in under 2 minutes; no SE on leave appears; no duplicate within 24 h.

### Phase 3 — Send nudge modal and Team message
- Context-filled AI draft with template code, edit logging, budget/duplicate preview, scheduling rules, WhatsApp-style preview.
- Team message with client audiences and the 8:30 stand-up preset.
- Replace all ~80 entry points to use the same modal with a reason code.

### Phase 4 — Results and System nudges tabs
- Results table with automatic outcomes and worked % by reason.
- System nudges tab: per rule sent / fixed without CM / handed over.

### Phase 5 — Follow-ups with reminders, VP layer
- Reminder nudge on call next steps; VP broadcasts in the CM's view; nudge health per CM for the VP view.

### Phase 6 — Clean-up and consistency
- Remove the nudge history / rules duplication from Settings (Settings keeps configuration only); Needs attention links to "Handed to you" instead of holding its own copy.
- One priority scale in dashboard and SE app; design-system entries for the suggestion group card and outcome tag.
- Smoke test, then publish only on request.

---

## 6. Open questions for the client (short list)
1. Which WhatsApp provider, and do we get delivery / read receipts and quick-reply buttons?
2. Sign-off on the V1 nudge list, thresholds and hand-over windows (§4.5–4.6).
3. Daily nudge budget per SE, and whether critical nudges may lock the SE app.
4. Can CMs edit AI-written messages freely?
5. What should happen to an SE who repeatedly ignores nudges?
6. Should the morning stand-up message replace the analyst's Excel screenshot in the WhatsApp groups?
