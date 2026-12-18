# Campaigns: user's external audit merged into the rework plan (18 Nov 2026)

On 18 Nov the user shared an external design audit of the Campaigns module (15 screenshots, client calls of 12–13 Nov). Its verdict: "Major revisions needed: consolidate, don't add features." The user then asked to **copy the current Campaigns module and make the changes in the new copy**. The current module stays untouched.

Read this together with `campaigns-rework-plan.md`. **Where they differ, this file wins.**

## 1. Build target
- **Copy, don't modify.** New route `#/campaigns2` (and `#/campaign2/<id>`, `#/campaigns2/new`).
- **New files:** `js/mod-campaigns2.js` and `css/campaigns2.css`.
- **Sidebar:** a nav item **"Campaigns (new)"** directly below "Campaigns".
- **`index.html`:** add the new script and stylesheet. `mod-campaigns.js` and `campaigns.css` are not edited.
- Keep `D.campaigns` record shape as is (other modules read it).

## 2. Decisions taken (user approved "make the changes")

| Topic | Plan said | Now |
|---|---|---|
| **Filters** | Cut all | **Keep** dark store, cohort, SE, objective and status. Cluster and city only if a CM can hold more than one cluster. **Every filter changes the denominators, not just the rows.** An SE or dark-store filter shows *that scope's contribution* to a campaign, not the whole campaign. Draft and scheduled campaigns are excluded from performance and effectiveness figures. |
| **Overview KPIs** | Cut most | **A small KPI row with fixed definitions:** live campaigns on pace; SEs needing attention (one definition, one denominator); the main outcome of live campaigns per objective. **Drop the mixed "Campaign GMV".** Every KPI states its time basis (campaign-to-date), and all use the same one. Method notes go in a tooltip, not on the card. |
| **Wizard** | 3 steps; cut beat-plan toggle, priority, hand-picked SEs, per-SE editing | **Keep the 6 steps, made adaptive:** steps and fields that don't apply to the objective are skipped or prefilled. Objective prefills the metric, outcome, SE guidance and execution focus. **The audience combines** geography (stores) **with include/exclude of specific SEs**, and the audience summary states who is in and how they were derived. **Per-SE targets stay editable,** with validation: totals match, eligibility, feasibility, and whether an override needs approval. "Influence AI beat plans" stays, with its consequence stated. High priority needs conflict rules: it doesn't simply override everything. Dynamic membership: one default (fixed at launch), with the behaviour explained. |
| **SE status** | One reason per SE | **Two layers.** Mutually exclusive statuses for the summary (on pace / behind / not started), with a defined order of precedence. Overlapping **diagnostic causes** (execution gap, conversion gap) are shown separately and never stacked into one bar as if they were the same population. |
| **Customers in live campaigns + Remaining opportunity** | Cut both from the Overview | **Merge into one cross-campaign opportunity view:** not contacted / contacted but not converted / converted. "Ordered without SE contact" is a **subset** of converted. "Follow-up pending" is an actionable status, not a funnel stage. Unique customers are counted once across campaigns, and the screen says so. |
| **Campaigns by status chart** | Merge into list grouping | **Compact selectable status tabs** with counts, highlighting what needs action (pending approval, changes requested). |
| **Campaign performance table** | Rebuild | **Keep, refined.** Remove the overlap between "vs expected", Health and Execution. Define Effectiveness precisely or drop it. Inline AI only on real exceptions, compact, with no full-width banner on every row. |
| **SE / dark-store contribution** | Merge / keep | A **condensed version on the Overview** (top exceptions and top contributors); **full breakdowns on the campaign page.** Dark stores ranked against their own target and expected progress, not raw conversions. |
| **Campaign page** | One page, no tabs | One page, in reading order. The header answers **"Will this campaign hit its goal, and what's stopping it?"** in one place. The objective decides the primary and supporting outcome metrics: don't show "reactivated 0" on a first-order campaign. The pace chart distinguishes actual, expected, forecast and target, with the y-axis scaled to the target (not 200 for a target of 105) and **the forecast method stated**. |

## 3. Calculation and rule fixes (P0, must be right)
1. **Inactive customer = 60 days without an order** (client, 13 Nov), with the threshold configurable. 30 days may be an "at risk" segment only. A 30-day win-back offer's eligibility is a separate rule and must not define "inactive".
2. **Contact → order:** 49 converted of 97 contacted is about 51%, not the 40% shown. Each KPI's label must match its formula.
3. **Run rate:** 56 left over 4 working days needs 14 a day, not 13. State the basis of any projection (the "77" forecast).
4. **The feasibility insight:** don't claim "91 customers left can't cover 56". Show the remaining audience, the conversions needed, the **required rate (about 62%)** and the historical rate, then conclude.
5. **SE category counts** (12 + 11 + 10 + 18 = 51 against 45): fix as in section 2, SE status.
6. **Attribution isn't agreed with the client** (discussed: within ~24 h of a visit, ~2–3 h of a call). Don't present attributed GMV or "% SE-influenced" as settled. Label it as provisional, or leave it out.
7. **Recommended targets must be explainable:** where 289 comes from. Remove or explain the "Skill" decimals (0.98, 0.64…). Split by opportunity, not near-equal (the client said so explicitly).
8. **Review step:** sort issues into **Blocking** (invalid dates, missing fields, unauthorised settings), **Conflicts to resolve** (same objective and audience in the same period, priority clashes, unapproved incentive dependencies) and **Information** (shared customers across compatible campaigns, SE leave already accounted for). Each explains its effect and offers a way to resolve it.
9. **One reference date across every screen** (today is 18 Nov in the copy's data). No "next campaign starts 16 Nov" while 18 Nov is today, and status, days left and run rates must all agree with that date.
10. **Offers and incentives:** customer offers are view-only. The offer's eligibility and validity are checked against the audience and the campaign period. A proposed SE incentive shows its configuration fields and follows the Incentives & Payouts rules. Incentive approval (SEP/VP) is separate from campaign approval.

## 4. To verify or show (P0, end to end)
- **Approval tracking:** request → decision → changes requested → edit and resubmit.
- **Beat plans:** what activating a campaign does to beat-plan priorities, and how competing priorities are resolved. At least a clear statement and a link into Beat Plans.
- **What the SE sees:** a short preview of the campaign as it appears in the SE app (named initiative, its customers prioritised and why, highlighted products, the SE's target).
- **Editing or cancelling a live campaign:** which fields can change, and what happens to targets and progress already made.

## 5. Still open: ask the user, don't assume
- "SE earns ₹5 per unit": keep it with a "Provisional" label (default), or cut it?
- "Set focus day" links into Beat Plans with the campaign and stores pre-filled (default).
