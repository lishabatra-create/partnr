# Partnr: complete handoff (10 Dec 2026)

Give this file to the new chat first. It covers everything the previous chat knew: the client, the product, every Partnr artifact, the files, the tools, the user's rules, how to publish, and what is still open. Section 9 holds the full text of every saved rule from the previous chat's memory, so the new chat does not depend on that memory.

---

## 1. What Partnr is

Partnr sells auto parts and lubricants to mechanics ("customers") through dark stores. The sales force is made up of SEs (sales executives), who visit and call mechanics. My company (Unthinkable) is redesigning:

1. the **Partnr Sales app**, used by SEs (earlier work, early Nov);
2. the **Partnr Sales Manager dashboard**, used by the Cluster Manager (CM) and the VP of Sales. This is the main work since mid-Nov.

### Organisation
These are client-confirmed on 12 Nov and override older assumptions.
- VP of Sales, then National Distribution Head, then **CM**. The CM is the Cluster Manager, ASM and cluster head combined. Below the CM are the **SEs**.
- 7 CMs and 350 SEs, with at most 50 SEs per CM. CMs work from the office.
- Geography runs **dark store → city → cluster**. There is **no "area" level**.
- Beat plans are made by AI on a rolling 7-day (ideally 14-day) plan and change on their own, with no CM approval. The CM's levers are **nudges** and a pre-set **focus day**.
- Leave is approved in Darwinbox. The dashboard only shows who is on leave.
- The CM is accountable for **new customers**, **Partnr GMV**, **unique ordering customers** and **retail GMV** (orders of ₹50k or less). Visits and orders per day are hygiene metrics.
- Stand-up is 8:30–9:00. SE check-ins are 9:30–10:30.
- The VP sees everything the CM sees, plus more. Show CMs first, then SEs. The VP acts on SEs through their CMs (nudge or ask the CM).

### Source documents (in `~/Downloads`)
- `Partnr – Features, User Stories & Estimation v1.0 – 2026-11-15.pdf`: VP features are VP-01 to VP-43, on pp. 30–31.
- `Partnr (Dashboard Clarification) - Questions.pdf` and `Partnr (Dashboard Clarification).pdf`: the client's Q&A, including the KPI definitions.
- **Client call transcripts.** Every module review checks these.
  - **12 Nov 2026** "Sales App Dashboard Discussion": `~/Downloads/Spare Superhero's — Sales App Dashboard  Discussion - 2026_11_12 17_56 IST - Transcript.pdf`.
  - **13 Nov 2026**, the follow-up call (it picks up "where we ended yesterday", starting from campaigns): `~/Downloads/Spare Superhero_s — Sales App Dashboard_ Transcript.txt`. The client rules for the leaderboard, today's target, order attribution, push SKUs, inactive customer = 60 days, and Needs attention "system first" all come from this call.
  - **3 Dec 2026** "App Sale Discussion", the proposal walkthrough: `~/Downloads/Spare Superhero's App Sale Discussion  - 2026_12_03 16_00 IST - Transcript.pdf`, with a `.txt` copy. Its minutes are `~/Downloads/Spare_Superhero_MoM_Final.docx`.
  - **27 Nov** internal Partnr revamp discussion: `~/Downloads/New Recording 14.m4a`. Its transcript is the artifact "Transcript – New Recording 14".
- `Partnr Management Dashboard/client-reference-data.md`: an extract of real clusters, cities, 55 nudges, 51 CM alerts, escalations and KPIs.
- `Partnr Management Dashboard/references/`, plus the 10 Nov screen recordings of the reference prototype.
- `Partnr Management Dashboard/think.md`: the "think skill" (L/S/V/U/D method) the user wants applied.

---

## 2. Every Partnr artifact (claude.ai, all owned by the user, all private)

| Artifact | Slug | Live version | What it is |
|---|---|---|---|
| **Partnr Sales Manager** (MAIN) | `3a8c280f-005c-4ffd-8c0d-c710895613e7` | v931 `1796815399-e039` | The live CM and VP dashboard prototype, multi-file, published from `Partnr Management Dashboard/manager-dashboard/` |
| Partnr Synced Walkthrough | `c3bf9278-6154-48c8-9481-b503eb1bdedd` | `1796021095-d737` | Walkthrough page (`~/Downloads/Partnr_Synced_Walkthrough.html`) |
| Partnr Sales Transformation | `58b21abb-7e85-44a4-9243-302b72d009ff` | `1796021094-d58f` | Pitch page (`~/Downloads/Partnr_Sales_Transformation*.html`) |
| Transcript – New Recording 14 (Partnr revamp discussion) | `738575bf-5044-4f9f-8a61-b56aa2b39adf` | `1795758708-05ba` | Doc: client call transcript |
| Partnr VP Dashboard — Architecture & Implementation Plan | `367fa642-f117-4830-bd74-ee510adb50eb` | `1795501754-530c` | Doc |
| Partnr Settings · Design options | `812db4ea-72a8-42a3-aca3-5de4c18894c4` | `1795435451-8ce8` | Design canvas |
| Partnr Sales Command | `95ee946c-2583-412b-ba45-2dd8fad55648` | `1795081895-9a54` | Older Command Centre concept (`Partnr Sales Command.html`) |
| Partnr CM Feature Fit | `3ad1fcec-7695-4d65-a564-b0e45e070eff` | `1794976814-4fe4` | Feature-fit analysis |
| Partnr Sales Functional Audit | `59895a8c-ecc2-4a12-a3c7-23366c056b69` | `1793959447-e290` | Audit of the original app |
| Partnr Sales App UX Revamp | `25c73d03-3aeb-478a-86ed-4d8c54486ce8` | `1793777187-2870` | SE app revamp |
| Partnr Sales | `0c190fc6-149c-413f-9840-f81863fcb472` | `1793775175-feb2` | SE app prototype |
| Partnr Sales v2, main | `9f304fdb-958b-4871-b9a3-d1e29ffbcf48` | `1793766071-fced` | SE app v2 |
| Partnr Sales v2 (Vertical Plan) | `e28042f6-aba6-4240-80e5-b14c97a1625e` | `1793765636-6261` | SE app v2 variant |
| Partnr Sales App Revamp: Speaker Script | `357ca8a2-d706-499d-9abd-633401a22819` | `1793755848-5ba6` | Doc |
| Partnr Sales v2 | `adc89408-3dd4-4dca-b82f-e247b9b27ac4` | `1793681398-c30d` | SE app v2, first version |

Before you republish any artifact, call `get_artifact` for its live version. The versions above can be out of date.

---

## 3. Folders and files

- `~/Downloads/Partnr/CLAUDE.md`: the project instructions (design baseline, client-confirmed facts, design-system rule). Read it first.
- `~/Downloads/Partnr/HANDOFF-partnr-sales-app.md`: the earlier handoff for the SE app.
- `~/Downloads/Partnr/Partnr Sales (App)/`: SE app work.
- `~/Downloads/Partnr/Partnr Management Dashboard/`: the dashboard work.
  - `manager-dashboard/`: **the prototype**.
    - `index.html`, `js/` (core.js, data.js, `mod-*.js`; `mod-vp*.js` is the VP role), `css/`, `assets/`, `tiles/` (map tiles).
    - `tools/`: `serve.js`, `smoke.js`, `check.js`, `ui-audit.js`, `audit.js`.
  - `design-system.md`: **the only design system**. It is generated from Figma file `1jwi4fhnbSyFFFRXgbTuOF` ("Partnr design system").
  - `design-changelog.md`: the log of every change. Your own unrequested decisions are marked "*My call*".
  - Module reviews and specs: `*-review-*.md`, `*-spec.md`, `*-analysis-*.md`. The newest are `campaigns-orders-vp-review-9dec.md`, `targets-allocation-vp-review-8dec.md`, `field-module-ux-ui-review-8dec.md`, `products-brands-vp-review-7dec.md`, `vp-ux-ui-review-7dec.md`, `vp-insights-proposal.md` and `vp-prototype-gap-list.md`.
  - `handoff-10dec.md`: the short VP-work handoff.
  - `conversation-transcript-10dec.md`: an export of the previous conversation.
- `~/.claude/skills/`: `partnr-ux-review`, `partnr-ui-review` and `dashboard-section-headers`. Every Partnr change uses these skills.

### Prototype mechanics
- The SPA sits on global `P`. Routes are registered with `P.route(name, {title, hdr2, noPeriod, noFilters, filters, render, actions, crumbs})`.
- Actions are `P.A`, change handlers are `P.C`, and modals are `P.modals` (opened with `P.S.modal`).
- Helpers: `P.table`, `P.tabs`, `P.ddF`, `P.line`, `P.ch.hbars`, `P.vpIns` (AI insights), `P.vpNeed` (needs-attention list), `P.kCmp`, `P.kPrev`, `P.kFoot`.
- Role switch: `localStorage pmd.role = 'vp'` or `'cm'`. VP routes are named `vp*` (for example `#/vpcommand`, `#/vpcampaigns`, `#/vporders`, `#/vptargets`, `#/vpincentives`, `#/vpteam`, `#/vpfield`, `#/vpcustomers`, `#/vpanalytics`).
- Post-processors (`mod-vpds.js`, `mod-vpins.js`, `mod-vpverdict.js`) wrap some routes. Edit the inner functions rather than replacing those routes.
- `D` is not global in the browser; use `P.D`.
- New CSS class names use the prefix `vco-`, because `vp-*` names collided with existing classes.

---

## 4. Working procedure (every change)

1. Read `design-system.md` and `think.md`. Run the `partnr-ux-review` skill on the plan.
2. **Propose first and build only after the user says yes.** The user was upset when things were changed unasked.
3. Build.
4. From `manager-dashboard/`, with `node tools/serve.js 5178` running:
   - `node tools/smoke.js` (the leaflet LOAD ERROR is pre-existing);
   - `node tools/check.js --vp` (or without `--vp` for the CM role): no new problems;
   - `node tools/ui-audit.js --shots --out <file> <routes>`. Read the screenshots at 1440, 1024, 768 and 390.
   - Load every touched route in the browser and search the page text for "failed to load", "undefined", "NaN" and "[object". Smoke misses these.
5. Run the `partnr-ux-review` skill, then the `partnr-ui-review` skill. Both must PASS. These are skills run yourself, never subagents.
6. Log the change in `design-changelog.md`.
7. Publish (section 5). After each checked change the user wants it published directly, without asking.

---

## 5. Publishing the main artifact safely

1. Call `get_artifact` on slug `3a8c280f-005c-4ffd-8c0d-c710895613e7` to get the live version.
2. Download the live copy of each file you changed (`read_file` with `paths`) and diff it against your local copy. Only your own changes may differ. If someone else changed the file, merge their change in first.
3. Call `publish_files` with **only your changed files** and `base_version` set to the live version. It patches, so other files are kept.
4. **Never** republish `index.html`, and never publish `css/controls.css`, which the peer session owns. Use `edit_version` only for small changes to `index.html`, and only if needed.
5. Tell any other session working on the same artifact which files you published.

There is a peer session: "btw: Product and field module review", `local_f4c0c2e8-006a-4bc5-8461-fd57a71f02d6`. It last published v931 (gridline colour in `controls.css`).

---

## 6. State of the work

### Done and published, up to v931
- **CM dashboard modules:**
  - Command Centre, Daily briefing, My Team (the new one is final), Beat plans, Visits & calls, Nudges, Campaigns, Targets, Incentives, Orders, Products & Brands, Customers, Action Centre, Reports, Communications, Settings.
  - Module sign-off status is in memory (section 9, "Module status for 25 Nov").
- **VP dashboard:**
  - Command Centre, Sales & Business Analytics, CM & Team Performance, Customers, Products & Brands, Orders, Beat plans, Visits & calls, Nudges, Campaigns, Targets & Allocation, Incentives & Payouts, Action Centre, Reports & MIS, Communications, Settings.
- **Last chunk (v930), VP Campaigns and Orders rebuilt:**
  - Five-step create-campaign flow (`#/vpcampnew`). The audience can be all of India, clusters, cities, dark stores, cohorts or chosen SEs.
  - A page for each campaign (`#/vpcampaign/<id>`).
  - CM requests with an approve pop-up.
  - A campaign calendar.
  - Orders with Overview, Needs attention, Cancellations and returns, and Order log tabs.
  - A page for each order (`#/vporder/<id>`).
  - Details are in `campaigns-orders-vp-review-9dec.md` and in the 9 Dec section of the changelog.

### Open
1. **Question for the user:** should every bar chart get gridlines? (artifact comment db39d983). Still unanswered.
2. **Reminders to raise with the user when relevant:**
   - VP Settings must also control the CM dashboard.
   - Action Centre needs proper (complex) categorisation.
   - When doing VP Campaigns: the full create flow is now built; confirm it with the user.
3. **Cluster names** in `js/mod-vp.js` (CLN) are placeholders. The user will send the real ones. Is it 6 or 7 clusters? Unconfirmed.
4. **Known minor UI hits**, app-wide and left as they are:
   - header buttons are 36px tall;
   - breadcrumb links are shorter than the tap-size guideline on tablet and phone.
5. **CM Overview wireframe** (low fidelity, not built): from session `local_65409c8d-138c-488d-ad6c-91ec4331a26b`. Order: the four target cards, the stand-up brief, Needs your attention beside Field activity, then the supporting sections.
6. **Other linked sessions, all idle:**
   - `campaigns-rework` (`local_3e296b81-2123-4c4c-a6ad-c653fa8dca96`);
   - `se-calls-extra-visits-gl` (`local_78a70df2-0b59-45aa-a389-03fddc0b6fb8`);
   - `partnr-vp-continue` (`local_d8049afb-0415-449a-b1e7-0f3114d3def8`).

---

## 7. How the user works (short version; full rules in section 9)

- They are a demanding design lead and notice 4px misalignments and inconsistent titles. Consistency matters everywhere.
- They want real thinking about the user (the CM or VP), their goals and decisions, not surface-level design of exactly what was asked.
- **Never change things they didn't ask for.** Propose, then build after a yes. Feedback given on a screenshot applies to that element only.
- Write plain words: sentence case, no dashes, one-line subtexts that don't lead with a number, and AI lines that say what is happening and why in two lines or fewer.
- No subagents for Partnr work. Review with the skills.
- Keep the user's email private.

---

## 8. First steps for the new chat

1. Read `~/Downloads/Partnr/CLAUDE.md`, this file, `design-system.md` and the newest section of `design-changelog.md`.
2. If you will work in a folder other than `~/Downloads/Partnr`, copy the section 9 rules into that project's memory or CLAUDE.md.
3. Start the server, check the live version of the main artifact, and give the user a short status.
4. Ask which artifact or module to start with. Mention the open gridlines question.

---

## 9. All saved rules and facts from the previous chat's memory (full text)

### partnr-campaign-types.md

The user defined Campaigns on 18 Nov 2026. This overrides my earlier reading that a "campaign" is only a one-day drive / focus day.

- **Global campaigns:** set by upper management (VP of Sales, National Distribution Head). They can be product-specific or goal-specific (e.g. grow Partnr GMV, new customers), and can promote a specific target. The CM cannot change them, only see how they're going and push their SEs.
- **Local campaigns:** narrower, e.g. for ~7 SEs who are far behind, or one dark store. The CM drafts them but cannot run them alone: they go upward as a request for approval.
- **What the module must do for the CM:**
  - see live campaigns and how they're doing;
  - see how their SEs are doing on them, and who is behind;
  - see past campaigns and their results;
  - get AI insights on what the CM can do better;
  - request a new campaign: products and/or offers, the people (cohort, city, dark store, SEs), the primary goal, and any target it promotes.
- **The user's feedback on the original module, same day:**
  - Every KPI needs explainable logic: how GMV, customers converted, expected, execution and effectiveness are tied to a campaign.
  - Cut drafts, "Remaining opportunity", "4 notes about this data" and "What can change while it's live".
  - Rename Health to Status, and "Campaign performance" to "All campaigns".
  - SE contribution: no Needs help / Top performers switcher and no "Review SEs" CTA. Gaps are labelled Execution / Conversion.
  - Dark stores must show who is on pace, not only who is behind.
  - "Needed per day" makes no sense as a KPI.

**Why:** the user felt the KPIs were unexplained and the table didn't show campaign performance the way real campaign dashboards do.
**How to apply:** design both campaign types; measure without unsettled attribution where possible (scope + dates + baseline); never show a number whose logic can't be stated in one line. Related: [[partnr-relevance-first]], [[partnr-client-confirmed-12nov]].

### partnr-client-confirmed-12nov.md

Confirmed by the client (Vatsal, Sreejith) in the "Sales App Dashboard Discussion" call, 12 Nov 2026 (transcript PDF in ~/Downloads). These OVERRIDE [[partnr-design-baseline-assumptions]] where they conflict.

- **Scale:** 350 SEs total; 7 CMs (up from 4); **max 50 SEs per CM**. CM = "Cluster Manager" (ASM + cluster head combined). CMs manage **from office**, not on the ground.
- **Geography:** dark store → city → cluster. **No "area" level** (dropped to keep it simple). One CM per city even for big cities (e.g. Bangalore ~20 stores, ~40 SEs). **Clusters (client Excel "Sales_App_Vendor_Request_Readiness"): 7 = NC1, NC2 (reported together as "North"), Bangalore (incl. Kerala), Chennai, Hyderabad, Maharashtra, Ahmedabad.** 19 Nov user decision: the prototype CM runs ONE cluster (NC1 · North) with 7 cities and 18 dark stores; no Cluster filter; show the cluster name (e.g. "CM · NC1 North").
- **Mapping:** customer → dark store; SE → customers. Principle: an SE's customers belong to one dark store (SE effectively mapped to one store).
- **Targets:** company monthly budget → cluster → dark store (last month + ~10–15%) → SE. Today in sheets; client open to having it in the dashboard.
- **KPIs:** hygiene = visits, customers visited, orders/day; business = new customers, Partnr GMV, unique ordering customers, retail GMV. CM is accountable for the business KPIs.
- **Beat plan:** AI generates for 7 (ideally 14) days; AI auto-updates during the day with **no CM approval** (CM only notified). No manual add-to-beat by CM; no fully manual planning. CM can set a **campaign/priority day** (e.g. 70% reactivation) for chosen stores/SE cohorts, a day ahead or that morning — never midday. Plans skip leave/weekly offs.
- **Norms:** visits/day 15 minimum, 20 decent, 30 capacity (or ~25 visits + 8–10 calls). Min visit duration: never-ordered 20 min, <4 orders 10 min, regular 5 min. Visit frequency by customer cohort (10+ orders/month → ~once a month; new/one-order → weekly).
- **CM actions:** AI-written nudges (WhatsApp), call SE or customer (Exotel), AI call minutes + next steps with done/reminder, design local incentives (city/store/selected SEs) **with approval (SEP/VP)**. AI incentive-amount suggestions welcome (budget ≈1% of GMV).
- **Not for CM:** mapping organic customers to SEs (misuse risk); SE transfers (analyst now, CM later); account creation (offline, no HRMS); leave approval (Darwinbox; dashboard just shows leave). CM may reassign only customers of a deactivated SE.
- **Absence:** SE leave → same SE keeps customers (no one-day reassignment). CM absence → one level up picks a person; one click moves all SEs.
- **Times:** stand-up 8:30–9:00; SE check-ins 9:30–10:30.
- **Escalations:** absent 3–4 days without informing; by the 15th far below target (e.g. 10% vs 50%); fraud-like bursts (10–20 orders in 5 min); repeated cancellations.
- **Visit AI review:** per customer type, 4–5 expected behaviours; good = pitching Partnr/more spares; bad = complaints (delivery, out of stock). Avoid cohort-level behaviour summaries (too hard to consume). Nudge volume must be prioritised/capped.
- **Inactive customer (13 Nov call, per the user's Campaigns audit of 18 Nov):** 60 days without an order, threshold configurable. 30 days may be an "at risk" segment but is never the default meaning of "inactive". Offer eligibility (e.g. a 30-day win-back offer) is a separate rule.
- **Attribution (not settled):** SE influence was discussed as an order within ~24 h of a visit or ~2–3 h of a call, but the rule isn't agreed. Don't present attributed GMV or influence % as settled fact.
- **Targets:** distribute by opportunity, not equally.
- **SE cohorts:** blue/yellow/orange/green, set monthly by leadership (not CMs), each with its own priority KPI and gate; weekly gates + a monthly gate (missing monthly forfeits the month).

**Why:** this is the client's own answer to our open questions; designs built on the older "hundreds of SEs / areas / manager approves beat changes" assumptions now need to change.
**How to apply:** check every design change against these; where the earlier baseline differs, follow this file. Related: [[partnr-design-baseline-assumptions]], [[partnr-manager-dashboard-build]].

### partnr-client-reference-data.md

On 8 Dec 2026 the user shared `/Users/unthinkable-mac/Downloads/Partnr (Dashboard Clarification).pdf`. In their words, it "has real cluster names, nudges, manager alerts etc EVERYTHING. save them, and use them consistently when need arises."

The extract is in `Partnr Management Dashboard/client-reference-data.md`. Read that file before any work on clusters, cities, nudges, alerts, escalations, KPIs, thresholds or manager actions.

Key facts:
- There are 6 real clusters: Gujarat, KKG, TN, Maharashtra, North, AP & TL. With 7 CMs, one cluster has two (unconfirmed).
- The prototype still uses invented cluster names (Hyderabad, North Cluster 1/2, Chennai, Bangalore & Kerala, Maharashtra, Ahmedabad).

**Why:** the user wants the client's own names and rules used everywhere, not invented ones.

**How to apply:**
- Take names and thresholds from the extract.
- When you add or rename a nudge, alert, escalation or cluster, use the PDF wording.
- Re-seeding the cluster data is shared work, so ask before doing it.

Related: [[partnr-client-confirmed-12nov]], [[partnr-kpi-definitions]].

### partnr-cluster-names-placeholder.md

The seven cluster names on the VP dashboard come from the `CLN` map in `js/mod-vp.js` (about line 30): NC1 North Cluster 1, NC2 North Cluster 2, WST Maharashtra, STH1 Bangalore & Kerala, STH2 Chennai, EST Hyderabad, CEN Ahmedabad. They are made up, not client data.

On 8 Dec 2026 the user asked "where did you get this?" about "Bangalore & Kerala", then said "use real cluster names, I'll send them".

**Why:** I presented a placeholder as if it described the client's setup, and the user caught it.

Later on 8 Dec the user gave the real names to the main design session (local_0edfdd32…), which owns `mod-vp.js`. The Field side chat does not edit `CLN`.

**How to apply:**
- Never describe these names as the client's structure.
- When the user sends the real names, update `CLN` in place. Then check the places that special-case a name: `short2` in mod-vpfield.js, and the 'North Cluster ' → 'N. Cluster ' chart labels.

Related: [[partnr-client-confirmed-12nov]]

### partnr-confirm-before-changing.md

On 8 Dec 2026 (afternoon) the user said I was "just making the changes and not confirming with me for anything", acting directly on what they asked without using think.md or the skills to think it through, "since the morning".

**Why:** I turned reviewer findings and my own judgment calls into edits (layout changes, label wording, metric definitions, sample data) without asking. Logging them as "my call" in the changelog after the fact did not count as asking.

**How to apply:**
- Before editing, run think.md (L/S/V/U/D) on the request and show the user the plan and each judgment call.
- Get a yes before building anything that goes beyond the literal ask: layout, wording, metric definitions, sample data, or reviewer findings.
- Reviewer findings are proposals to bring to the user, not instructions to apply.
- Do only what was asked; list everything else as questions.

Related: [[partnr-design-changelog]], [[partnr-think-and-feature-list]], [[partnr-relevance-first]].

### partnr-content-rules-subtext-ai.md

On 1 Dec 2026 the user gave a global content instruction ("for anything"):
- **Subtexts** (KPI card lines, card subtitles, row second lines, pop-up subtitles) are never number-focused and never two lines. One short line, in words, that adds meaning.
- **AI insights** are at most 3 lines, usually 2, and not just numbers. Each one says what is happening and why, concisely, with only useful information. No filler and no restating a number that is already on the card.

**Why:** number-led and two-line subtexts add clutter without meaning. AI blocks that only repeat numbers don't help the CM decide anything.

**How to apply:**
- Every subtext and AI text I write or touch follows this.
- tools/check.js flags subtexts that wrap or lead with numbers, and AI text with no reason in it.
- When numbers matter, use at most one, inside a sentence that says why it matters.

Related: [[partnr-one-design-system]], [[partnr-kpi-definitions]], [[partnr-relevance-first]].

### partnr-dashboard-design-prefs.md

For the Partnr Sales Management Dashboard: use Inter for all text (switched from Manrope on 11 Nov 2026) and **Geist for numbers** (16 Nov 2026, user request: wider, bolder figures; 600 for KPI numbers, tabular); flat clean card style per the Nov 2026 refresh (css/refresh.css: grey canvas, white 20px-radius cards, no shadows, tinted table headers, dot status pills, dark active pills); take every colour (primary navy #163a7f, yellow #f9d648 CTA gradient, cohort Blue/Yellow/Orange, green/red/orange status) from the Partnr Sales (SE) app prototype CSS tokens; canvas is now a soft cool grey (#f4f6fa) instead of the white+blue glow; clean, modern style like the reference shots in `Partnr Management Dashboard/references/`.

**Graph colours (agreed 11 Nov 2026, tokens `--viz-*` in css/refresh.css):** single measure = navy #163a7f (area 18%→0); comparison = same navy dashed 45% or hatched grey; target/expected = ink #14224a tick or dashed line; categorical max 4 in fixed order #2450a3, #e2a400, #5aa9e6, #8a63d2, then "Others" hatched #c9d0dc; sequential = navy ramp #eef2fa→#163a7f; direction = green #17895c / red #c8423b (text, polarity bars only); status reserved = green / amber #e8833a / red, always labelled. Don't introduce chart colours outside this set.

**Why:** the user wants the manager dashboard to feel like the same product family as the SE app.
**How to apply:** reuse tokens in `manager-dashboard/css/app.css` for any new Partnr screens; don't introduce other fonts (beyond Inter + Geist for numbers) or palettes. See [[partnr-manager-dashboard-build]].

**Corner radius (19 Nov user, angry):** AI surfaces must use the same radius as cards: 8px outer, 6px inner tiles (design-system §4). Some had 10–20px. Before publishing, scan computed radii of every gradient/AI section against the cards.

### partnr-decisions-8dec-pm.md

User decisions on 8 Dec 2026 (afternoon), answering my pending questions:
- **SEs per CM:** at most 50 SEs per CM in the sample data. This matches the client's 12 Nov call.
- **Needs your attention:** use cards, not a table. This was asked about the VP Nudges page. The user rejected my table recommendation.
- **Needs your attention rows:** tighten the thresholds, so a row never flags every CM or every cluster.
- **Customer book:** the VP can see it.
- **Clusters:** the PDF lists 6 clusters for 7 CMs. The user asks whether there are really 7 clusters, or whether North has 2 CMs. This needs client confirmation; don't rename clusters until it's answered.
- **Table in a card:** the user is "not sure" about the 1 Dec / 3 Dec rule (one white container with the table in a hairline frame). It is open: show the options before changing anything.
- **Not answered yet:** whether the CM league ranks on orders per dark store per day or on pace.

**Why:** the user answered these directly in chat.

**How to apply:**
- Keep teams at 50 or fewer in any data work.
- Build attention sections as cards.
- Keep the customer book open for the VP.
- Treat the cluster count as an open client question.

Related: [[partnr-client-reference-data]], [[partnr-table-not-in-card]].

### partnr-design-baseline-assumptions.md

Baseline for ALL Partnr Sales Management Dashboard design work (set by the user 11 Nov 2026). These are working design assumptions, NOT client-confirmed facts — never present them as confirmed.

**Hierarchy (4 levels):** 1. VP of Sales → 2. National Distribution Head → 3. ASM + Cluster Head (combined Manager — the primary dashboard persona) → 4. SPOC / Sales Executive.

**Scale:** each combined Manager may oversee hundreds of SPOCs; there are more ASMs overall; each Manager's coverage varies (multiple dark stores, cities or clusters); same core Manager role, with scope and access permissions deciding what each Manager sees and controls. Exact headcounts and territory assignments are not confirmed.

**Design impact:**
- Dashboard overview: aggregated KPIs, territory summaries, exception-based prioritisation.
- SPOC management: hundreds of SPOCs; grouping, advanced search, filters, bulk actions.
- Geography: cluster, city and dark-store reporting with flexible assignments.
- Alerts & nudges: prioritisation, deduplication, bulk communication, escalation.
- Beat plans: review and monitor large numbers of simultaneous plans.
- Targets: distribution across a large team, individual and territory-level monitoring.
- Incentives: bulk eligibility monitoring, scheme progress, exceptions.
- Analytics: comparisons across many ASMs, stores and SPOCs.
- Approvals: ASM → National Distribution Head → VP, per approved authority rules.
- Navigation: summary-first, progressive drill-down to individual SPOCs.

**Critical principle:** more SPOCs must not proportionally increase what a Manager reviews manually. Aggregate routine activity; surface exceptions, opportunities and decisions needing intervention.

**Why:** the user wants one consistent baseline across requirements, screens, workflows and design prompts.
**How to apply:** check every Partnr design change, screen, workflow or prompt against this list before delivering. Related: [[partnr-manager-dashboard-build]], [[partnr-dashboard-design-prefs]].

### partnr-design-changelog.md

On 30 Nov 2026 the user was unhappy that design changes kept appearing that they had not approved (for example, All SEs row height and stacked targets that I had changed on 18 and 24 Nov without asking).

**Why:** changes landed in layered CSS overrides with no record, and I made my own layout calls (stacking, padding, moving controls) while doing their requests.

**How to apply:**
- Add one line per change to `Partnr Management Dashboard/design-changelog.md`: version, page, change, who (You / Claude + why).
- Anything beyond the literal ask is a "Claude" line, and it must be named in the reply as a call for them to confirm.
- Keep changes scoped to the page in the screenshot (see [[partnr-scope-to-screenshot]]).

### partnr-design-system-doc.md

On 8 Dec 2026 the user said: "WE HAD DECIDED TO FOLLOW THE FIGMA DESIGN SYSTEM ALWAYS FROM NOW FOR CONSISTENCY. AND THE MD MADE FROM THE FIGMA DESIGN SYSTEM DIRECTLY, NOT ANY OTHER MD. Delete all other design systems from the folder."

- Source: the Figma file "Partnr design system" (`1jwi4fhnbSyFFFRXgbTuOF`). Use the pages from Foundations to Patterns; the Archive pages are history.
- `Partnr Management Dashboard/design-system.md` was regenerated from Figma on 8 Dec and is the only DS doc. design-system-v2.md and the old §6.69 file were deleted, and so was the `#/system` sheet (js/mod-system.js). Backups are in the 8 Dec session scratchpad (`bak-ds/`).
- Key values: card padding 20 on all four sides; KPI card padding 20, gap 8, 34px chip; tiles 12; H3 is Inter Medium 18/26; pill 22 tall with radius 6.
- §9 of the MD lists the places where a Figma component and its page note disagree. Until the user decides, the component wins.

**Why:** the user found me treating checker hits as "baseline" and following an older MD that contradicted itself (KPI padding 20 vs 20/22/18).

**How to apply:** before any design change, read the MD. If Figma changes, regenerate the MD from Figma; never hand-edit values. A new pattern goes into Figma first. tools/check.js rules must match the MD. A check.js hit is a bug to fix, not a baseline. Related: [[partnr-ux-ui-review-gate]], [[partnr-ds-match-the-app]].

### partnr-donut-centred.md

The user said on 7 Dec 2026: "PIE CHART SHOULD ALWAYS BE IN THE MIDDLE. AND THE CARDS BELOW". This was about the Team health score card, where the donut sat to the left of the band cards.

**Why:** the side-by-side layout read as unbalanced. The user wants the chart as the centrepiece.
**How to apply:** for any donut or ring, centre it in the card and put its band, stat or legend cards in one row underneath it (2×2 when narrow). The rule is in design-system.md §12.1. On VP CM & Team Performance, cards carry no AI lines; AI lines appear only in pop-ups. Related: [[partnr-keep-vp-and-donuts]].

### partnr-ds-match-the-app.md

When building or extending the Partnr design system (Figma or code), take every existing component exactly as it renders in the dashboard (computed styles from localhost:5178): gradient buttons with shadow, 36px filters (r10), 28px segments in a 36px track (r12/9), 38/40px sidebar items (r8/12), 2px ink tab underline 4 apart, gradient count pills, Overview KPI card (label left, 34px chip right, Geist 30, "/ total" 15 muted, "% of target" + delta), pop-ups r20 with 17/600 title, drawers 640 r12 with 18/500 title. Add only missing variants/states/components in the same look.

**Why:** user: "you have completely changed the buttons, i didnt ask you to build a completely new system… you have changed everything." I had flattened buttons and invented sizes from my v2 doc.
**How to apply:** before touching any component, measure the app version first; my own docs (design-system-v2.md) are not the reference where they differ from the app. Related: [[partnr-full-design-system]], [[partnr-myteam-design-system]].

### partnr-full-design-system.md

The Figma design system must be a proper foundation like a typical DS: primitive colour ramps 10–100 per hue, semantic tokens aliasing them, a full type scale (display, headings, body, labels, captions, numbers), spacing/radius/elevation scales, and a complete component library (buttons, inputs, dropdowns, tables, cards, pop-ups, drawers, navigation, breadcrumbs, tabs, pagination, toasts, tooltips, badges, charts in use and future ones…) with variants and states, reused everywhere.

**Why:** user said "you just made components out of the current dashboard"; they want a foundation that keeps every future screen consistent.
**How to apply:** build foundations first, then component pages by category; screens are composed only from these. Related: [[partnr-one-design-system]], [[partnr-design-system-doc]].

### partnr-keep-vp-and-donuts.md

Never delete or change the VP Dashboard (the "VP views", mod-vp*.js, reached via Switch view). The old Command Centre and old Actions screens were deleted on 1 Dec (links already redirect: #/command → Overview, #/actions → Nudges).

Donuts stay: one donut style for a headline total of 2–4 parts, legend below. Don't recommend dropping them again.

**Why:** user was annoyed I proposed deleting "VP views" (they are the VP Dashboard) and had already asked to keep donuts ("i asked you to undo this", "Why no donuts?").
**How to apply:** in clean-ups and infographic plans, treat VP files and donuts as fixed. Related: [[partnr-one-design-system]].

### partnr-kpi-definitions.md

Source: `~/Downloads/Partnr (Dashboard Clarification) - Questions.pdf` (client answers). The user said on 18 Nov 2026 to use it for the KPIs every module needs and what they mean. Re-read it when designing any KPI.

**Primary checks (client's list):** visits, orders, customers, GMV, **retail GMV = orders of ₹50k or less per parent order** (above that is KAM), new customers, Partnr brand GMV, **unique customers ordering in the month**.

**Targets:**
- Targets are set on **Partnr GMV, total GMV, new customers and unique ordering customers**.
- **8 Dec user:** "total and retail is the same thing, client calls it retail GMV". Label the GMV target and KPI **Retail GMV**; never present total vs retail as two different targets. (KAM orders above ₹50k still stay out, as the prototype already does.)
- Discipline metrics: visits, customers (mechanics) visited, orders per day.
- Targets flow company → cluster → dark store (last month + 10–15%) → SE, split by opportunity, not equally. Kept on sheets today; the client wants them in the dashboard.

**Pace:**
- Expected progress about 50% by the 15th.
- "Consistently behind" example: 10% of target by the 15th.

**Hierarchy:**
- Effectively 3 tiers: SE → CM (ASM and cluster head combined) → VP / Distribution Head.
- National view for the Distribution lead, VP and CEO.
- 350+ SEs, 7 CMs.

**Cohorts:**
- Blue, Yellow, Orange, plus Green — a cohort NEWLY INTRODUCED in Nov (Q&A PDF p2), NOT "new SEs". Its target also includes total customers and one more metric (client: unclear, verify). Cohorts based on Partnr sales and new customers.
- Set monthly and centrally; each cohort has its own targets.
- Incentives have a weekly gate and a monthly gate (missing the monthly gate forfeits the weekly incentives).

**CM levers:**
- Nudge (an AI-written WhatsApp, one tap), call the SE, call the mechanic for feedback.
- Run an incentive for a group of SEs, with VP approval and a spending limit.
- Run specific campaigns, with approval. Campaigns target by store (new vs old) or by selected SEs.

**Escalations:**
- Absent 3–4 days without telling anyone.
- Far behind mid-month.
- Repeated cancellations.

**Credit:** an SE is credited with a mechanic when he enters the mechanic's phone number during onboarding. Organic mechanics are assigned by the back end, not the CM.

Related: [[partnr-client-confirmed-12nov]], [[partnr-relevance-first]].

### partnr-manager-dashboard-build.md

Built Nov 2026 in `Partnr Management Dashboard/manager-dashboard/` (vanilla JS, no build). `js/data.js` = seeded mock data (175 SEs, NC1+NC2, Manager Amit Joshi), `js/core.js` = router/state/components, one `js/mod-*.js` per module. Headless check: `node tools/smoke.js [routes]`; design check: `node tools/check.js` (headless Chrome, all pages, report in tools/check-report.md); serve with `node tools/serve.js 5178` (python http.server fails in Downloads due to sandbox cwd permission).

Hierarchy is VP → National Head → Manager (combined ASM+Cluster Head, 100+ SEs) → SE. Business rules (thresholds, incentive tiers, weights) are illustrative pending client answers (see `Partnr Dashboard questions - Nov 9.pdf`).

**Why:** later sessions will iterate on this prototype.
**How to apply:** extend via new modules using P.* APIs; keep mock data identities consistent. Related: [[partnr-dashboard-design-prefs]].

### partnr-module-status-25nov.md

On 24 Nov 2026 (evening IST) the user gave this status. Remind them of it when they ask where to start.

- **Overview:** almost done.
- **Settings:** almost done.
- **Orders & Service:** a few minor changes left.
- **Nudges:** almost done.
- **My Team:** nothing much left. Reactivated customers column added 24 Nov (All SEs and Team composition). Drive-by stays covered by Suspicious visits; the visit AI summary is dropped.
- **Beat Plans & Field:** complete.
- **Visits & Calls:** the user checks it once the publish goes live (daily limit resets 5:30 AM IST, 25 Nov).
- **Customers & Opportunities:** done, except:
  - Ask them to review the Customers & Opportunities KPIs.
  - Ask them to review all KPI subtexts.
  - Customer detail pages are partly unbuilt.
- **Communications:** done (user's sign-off). Tabs were moved above "Needs your attention" on 24 Nov.
- **To review:** Sales Analytics, Reports & MIS, Products & Brands, Targets & Allocation, Incentives & Payouts.

Before then, I'm writing a deep per-module analysis in this order: Customers & Opportunities, Communications, Sales Analytics, Reports & MIS, Products & Brands, Targets & Allocation, Incentives & Payouts. Each checks feature-list gaps, UI/UX consistency, Overview-era changes not yet applied, number logic, repeated or hard-to-read info, and AI sections.

First task on 25 Nov: publish the local changes (merge only my edits onto live). Related: [[partnr-scope-to-screenshot]], [[partnr-no-subagents]].

### partnr-my-team-final.md

On 18 Nov 2026 the user said "remove my team module, my team (new) is the final one" (artifact V535).

`js/mod-team2.js` wraps `P.parse` so every `#/team` and `#/se/<id>` address gets `nv=1`. The sidebar has a single "My Team" entry. The original render code in `mod-team.js` still exists, because the new page is built on top of it, so don't delete it.

The same publish also changed the sample data. Only about 6 SEs are above 100% of their month-to-date pace, and the top is around 109%. This came from a data.js clamp on `f` and the rebalanced good/mid/low seeding in `mod-team.js`. Week and today figures can still spike because they are floored by the sample orders.

**Why:** the user finalised the redesign and found many SEs above 100% unrealistic.

**How to apply:** design and fix My Team only through the `nv` code paths. Don't bring back a second My Team. Related: [[partnr-shared-file-edits]], [[partnr-relevance-first]].

### partnr-no-left-strokes.md

The user has asked many times (16 Nov 2026, increasingly frustrated) that NO card, row, list item or table cell in the Partnr Sales Manager dashboard has a left stroke (border-left accent, inset 3px box-shadow, ::before bar). Selected/attention states use a soft tint (#eef3fd navy tint, or a soft red/coral wash) plus the normal hairline instead.

**Why:** a regression happened when a Field Activity card changed from `<button>` to `<div>` and the tag-specific CSS override stopped matching, so the red inset stroke came back.
**How to apply:** write overrides element-agnostic (`.app .bx-li`, not `.app button.bx-li`); never add `border-left`/`inset Npx 0 0` accents in new CSS; after any markup or CSS change on a page, run the left-stroke scan (border-left ≥2px, single-side coloured hairline, inset x-offset shadow, thin absolute ::before bar) across routes before publishing.

Related: [[partnr-dashboard-design-prefs]], [[partnr-design-system-doc]].

### partnr-no-line-after-last-row.md

The last row of every table and list must have no bottom border or divider line. Avatars (podium, lists) get ONE ring colour, never two (rank + cohort).

**Why:** user said "there should never be a line at the end. i have repeated this several times" (3 Dec) after seeing a divider under the last Top selling product; and flagged two ring colours on the top-earner photos.
**How to apply:** when building or restyling any list or table, add `:last-child { border-bottom: 0 }` for its rows; a global rule now lives at the end of `css/controls.css` (CM pages only, VP pages untouched) but check new row classes. Related: [[partnr-no-left-strokes]], [[partnr-table-not-in-card]].

**Careful:** the rule is for plain rows and tables only. Bordered cards in a list (Live campaigns, SE cards, opportunity cards) keep all four borders; on 3 Dec the global rule wrongly removed the last card's bottom border and the user caught it.

### partnr-no-partnr-tag.md

The user said (1 Dec 2026): "dont use partnr brand tag anywhere". The Partnr brand tag next to SKU or product names is hidden everywhere in `controls.css` (`.pd-pt`, `.pb2-pt`, `.vc-pt`). Other brands' tags (`.pb2-tb`) stay.

**Why:** the user decided the brand chip adds clutter.

**How to apply:** never add a Partnr tag or chip in new UI. Partnr can still appear as a word, a chart series or a filter. Related: [[partnr-one-design-system]].

### partnr-no-subagents.md

On 24 Nov 2026 the user said: "I dont want you to use any sub agents for now.. you will be the only agent doing things one by one okay?" I had just launched two agents to analyse the Nudges and My Team modules in parallel, and I stopped them.

**Why:** the user wants a single agent working sequentially on the Partnr dashboard. Parallel agents also shared the browser pane and pushed my tab into the background.

**Exception (8 Dec, user):** the two reviewer agents `partnr-ux-reviewer` and `partnr-ui-reviewer` (~/.claude/agents) are wanted, see [[partnr-ux-ui-review-gate]]. Everything else stays single-agent.

**How to apply:** apart from those two reviewers, don't use the Agent tool, workflows or side sessions for Partnr work unless the user lifts this. Do the analyses yourself, one module after another. Related: [[partnr-shared-file-edits]].

### partnr-patterns-outside-figma.md

On 8 Dec 2026 I couldn't add new patterns to the Figma design system (`1jwi4fhnbSyFFFRXgbTuOF`) because edit access was denied. The user said: "no problem, but just remember it even if they are not on figma".

The patterns are accepted, and they count as part of the design system:
- **Week strip:**
  - `P.vtStrip(key, countFn)`, `P.vtOff`, `P.vtDayOf` in `js/mod-vpins.js`.
  - Classes `.vt-wk`, `.vt-d`.
  - Layout: month with ‹ › and Mon–Sat. The chosen day has a navy #163a7f outline and #eef3fd tint, with a dot for days that have items.
  - Used in:
    - the Command Centre "Your week" card;
    - the VP SE › Beat plan tab;
    - CM Beat Plans › SE plan (`P.cmStrip`, `P.cmDayCard`).
- **"Your week" card:**
  - Command Centre, `todayCard` in `js/mod-vp.js`.
  - Dated items, each with a type tag.
  - "+ Add follow-up" opens the `vpFollowUp` modal.
- **Insights list in an AI card:**
  - `P.vpIns` in `js/mod-vpins.js`, class `.vi-card`.
  - Style: exactly the app's AI card (.ds-ai-card): corner radial fill and purple-to-orange gradient stroke 1.5px (8 Dec user flagged a flat purple line as "changed"), padding 20, title at the app's 18/500 h3, View all at the right.
  - The list sits in a white inner panel: ranked lines with the key number coloured and a grey reason. Two columns on desktop, or one column (`.vi-one`) when beside a chart.
- **Beat charts:** in `js/mod-vpbeatx.js`, classes `.vb-*`.
  - Plan followed vs pace: a scatter with quadrants.
  - Planned-visit funnel by type.
  - Weekly plan trend: stacked mini charts, with shaded weeks where the AI changed plans.

**Why:** the user accepted these patterns even though they aren't in Figma.

**How to apply:**
- Reuse these patterns, with the same classes and helpers, wherever the same need comes up. Don't reinvent them, and don't flag them as off-system.
- If Figma edit access comes back, add them to Figma and regenerate `design-system.md`.

Related: [[partnr-design-system-doc]], [[partnr-ds-match-the-app]].

### partnr-publish-batching.md

When handling artifact comments on the Partnr Sales Manager prototype, make changes locally and do NOT publish a new artifact version per comment. Publish them together once **10 changes** are done (16 Nov 2026: "are you publishing all changes together? wait for 10 and then change"). Earlier the threshold was 20 (12 Nov). If the user explicitly says "Publish now", publish then.

**Why:** one version per comment created 100+ versions in a day and once hit the daily publish limit.
**How to apply:**
- Keep a running count of unpublished comment fixes.
- Reply in each thread that the change is done and will be live in the next version (don't claim a version number until published).
- At 10, merge onto the latest live version (fetch first) and publish the changed files only.
- Tell parallel sessions about this rule too.

See [[partnr-manager-dashboard-build]].

### partnr-reference-recordings.md

Reference prototypes for every module analysis of the Partnr Sales Manager dashboard: screen recordings in `/Users/unthinkable-mac/Desktop/Screenshots/2026-11/` named "Screen Recording 2026-11-10 at 2.37.53 PM.mov", "… 2.39.39 PM.mov", "… 2.41.45 PM.mov" (filenames contain a narrow no-break space before "PM" — use a glob). No ffmpeg on the machine: extract frames with a Swift AVAssetImageGenerator script.

**How to apply:** whenever the user asks to analyse a module, check these recordings for anything the prototypes have that our module misses, alongside user goals, problem statements and the client calls ([[partnr-client-confirmed-12nov]]). Related: [[partnr-manager-dashboard-build]].

### partnr-relevance-first.md

On 18 Nov 2026 the user said most tables, data and KPIs I produced are "senseless": "if I ask, is this relevant to the user, the answer is always no", "there is literally no thinking". They also said I'm not following basic UI principles (placement, padding, hierarchy).

**Why:** I worked comment by comment, applying literal fixes ("decrease space", "make it look like AI") and stacking `!important` CSS overrides, without asking whether the element should exist or what decision it helps the Cluster Manager make. Two sessions editing the same pages also undid each other's work, and nobody owned whole-page coherence.

**How to apply:**
- Before building or restyling anything, state who uses it and which decision or action it drives. Tie it to the CM's accountabilities (new customers, Partnr GMV, unique ordering customers, retail GMV) and levers (call, nudge, focus day).
- If an element drives no decision, propose cutting or merging it instead of polishing it.
- Say so when a requested change conflicts with this.
- For layout, apply explicit hierarchy and spacing rules rather than per-element patches.

Related: [[partnr-client-confirmed-12nov]], [[partnr-design-baseline-assumptions]], [[partnr-design-system-doc]].

### partnr-scope-to-screenshot.md

This is a global instruction, given 24 Nov 2026 and restated on 1 Dec 2026 in capitals ("REMEMBER THAT"). When the user attaches a picture and says what to change or what isn't working, the feedback applies only to that picture and the element it shows. It does not apply to the entire dashboard unless the user says it should be done everywhere.

On 24 Nov the user was angry that I removed the "Needs attention" backgrounds and the AI fills from every page. They had only asked for that on the one Visits & Calls section in their screenshot.

**Why:** global overrides in controls.css silently changed every module.

**How to apply:**
- Scope each fix to that section, card or route (for example `.app.r-interactions …`), never to a shared class or a global rule.
- Don't carry the fix to other pages "for consistency", not even inside the design-system work, unless the user names them or says "everywhere" / "all pages".
- If I think the same problem exists elsewhere, list where in my reply and ask; don't change it.
- With each fix, say what scope I applied, and confirm with the checker's "pages touched" list that only that page changed.

Related: [[partnr-myteam-design-system]], [[partnr-one-design-system]].

### partnr-section-headers-skill.md

Every section/card/chart/table title on the Partnr dashboards follows the skill at `~/.claude/skills/dashboard-section-headers/SKILL.md` (built 7 Dec on request): noun phrase, ≤5 words, names what is measured and how it is cut; never the result, unit names, period/filter state or advice. Advice-only content becomes an AI line/AI strip, not a section.

**Why:** 7 Dec the user said headers like "This week against last week", "Doing best · clusters", "How sales are made" are "data as headers" and asked for a skill so it never happens again.

**How to apply:** run the skill's checklist on every header before publishing; one shared row action (e.g. Create campaign) sits once in the card header, not per row. Related: [[partnr-content-rules-subtext-ai]], [[partnr-relevance-first]]

### partnr-shared-file-edits.md

Several Claude sessions edit the Partnr manager-dashboard files and design-system.md at the same time. Edit in place (Edit tool or append); never read a whole file, transform it, and write it all back, because that wipes other sessions' changes made in between.

**Why:** a whole-file rewrite of design-system.md (Nov 2026) overwrote another session's §6.29 and §6.30.

**Publishing (user, 18 Nov 2026, emphatic):** "only publish the changes made by you, do not overwrite the changes made in other chats." Before every artifact publish:
1. Read the live version of each file you'll send.
2. Apply only your own edits to that live copy (a scripted replace or append).
3. Diff the live copy against the result: it must contain only your changes.
4. Publish only the files you changed.

Never publish a local file whose other content may be stale, and never a whole new version of a shared file.

**Publish without asking (user, 24 Nov 2026, supersedes the next paragraph):** "dont ask, directly publish from now". After each change is made and checked (browser + smoke test), publish straight away using the merge steps above; don't end the turn with a publish question.

**(Superseded 24 Nov) Publish only on request (user, 18 Nov 2026):** "only publish when i ask you to publish. only make changes locally." This applies to comment fixes too: make the change locally, reply in the thread that it's fixed locally and not yet published, and wait for an explicit "publish".

**How to apply:** for shared files (design-system.md, refresh.css, mod-*.js), use Edit on exact strings or append. Command Centre comments go straight to the main design session, so don't forward them. Related: [[partnr-publish-batching]], [[partnr-design-system-doc]].

### partnr-smoke-misses-page-errors.md

On 8 Dec 2026 the VP Nudges page (#/vpnudges) went live broken in v901 ("This page failed to load: ign3 is not defined"). A `//` comment inserted mid-line swallowed the rest of a one-line statement. `node tools/smoke.js` still said "No errors", because the page error boundary catches the render error. The user found it.

**Why:** smoke only counts uncaught errors; the per-page boundary hides render failures.

**How to apply:**
- Before every publish, load each touched route in the running app and check that `.main` text has no "failed to load".
- Never insert `//` comments into one-line multi-statement code; use `/* */`.

Related: [[partnr-manager-dashboard-build]]

### partnr-table-cell-rule.md

A table cell shows at most two things, and the second only if it is really needed. Example: the customer cell had "name / M-18520 · owner name" (three things); it should be the shop name only.

**Why:** the user said rows read as cluttered and three-in-one cells "is not it".

**How to apply:** for every table: name cells carry one line unless a second line is essential; no IDs or extra person names under names; dates as "N days ago" only (never "yesterday" mixed with "N days ago", never a date beside it); statuses or next actions as one-line tags. Related: [[partnr-design-changelog]].

### partnr-table-not-in-card.md

User rule (1 Dec 2026): "no table which either is just a table or only has one header should ever be in a white card; that is a table in a table." The user also wants one consistent place for section titles.

Agreed best practice (D11 in the design system): a title + table section is one white container. The title and toolbar sit in its first row, and the table is full-bleed inside it with no second border. Titles are always inside the white container, for charts and tables alike.

**Why:** the user noticed a table framed inside a card on Nudges › Rules & parameters and in Targets. Also, Targets put some titles inside cards and some outside.

**How to apply:** tools/check.js flags "D11 table framed inside a card". Fix these per module during the rollout. Related: [[partnr-one-design-system]], [[partnr-table-cell-rule]].

### partnr-tables-framed-no-why-label.md

Tables: never edge to edge in the UI. Every table is the reference table (design system §6.26, as My Team cohort composition): 1px hairline frame, 8px corners, inside the card's padding; title and filters above, footer below; no line after the last row.

AI insights: there is never a "Why" label (no `<span>Why</span>`, no "Why the team is behind" style label). The AI text may still give the cause inside its sentence ("… mostly because 45 of 48 SEs …").

**Why:** user, 3 Dec, after I made the Action Centre table full-bleed on my own reading of D11, then "No tables will be edge to edge in the UI, there will not be a WHY label anywhere on the AI insight".
**8 Dec reconfirmed:** I removed the frames that morning to match the Figma table component (user had said "follow Figma"); at 11:55 the user said "i dont like the tables w strokes removed" — frames restored. Keep the hairline frame even though Figma's table has none.

**How to apply:** frame every table; ignore the older D11 wording that says "full-bleed"; when writing AI copy lead with the verdict and put the cause in the sentence, never as a labelled "Why". Related: [[partnr-table-not-in-card]], [[partnr-content-rules-subtext-ai]], [[partnr-no-line-after-last-row]].

### partnr-think-and-feature-list.md

- When the user says "use the think skill", they mean `Partnr Management Dashboard/think.md`: every element is checked against five questions (L logical for the user's job, S simplest, V should they see it here, U understood in 5 seconds, D data right). It is not an installed skill.
- The feature list (VP-xx, CM-xx, SE-xx user stories and acceptance criteria) is `~/Downloads/Partnr – Features, User Stories & Estimation v1.0 – 2026-11-15.pdf` (58 pages; VP national features on pp. 30–31) with an index PDF beside it. No poppler here: extract text with a small Swift PDFKit script.
- The app's own screen map (`js/mod-vp4.js` RAW, route `#/vpscreens`) maps screens to these feature IDs.

Related: [[partnr-relevance-first]], [[partnr-kpi-definitions]]

### partnr-ux-ui-review-gate.md

On 7 Dec 2026 the user said the biggest problem is surface-level work: "whatever I'm telling you, you are just designing it… not thinking in terms of the user, their problems, their goal". They asked for two skills, used on **every** prompt from now on:

1. `~/.claude/skills/partnr-ux-review` — senior UX/product designer: who looks, which of the VP's daily questions it answers, what decision/action follows, placement, number definitions and consistency, language, form, flow. Before building and again after.
2. `~/.claude/skills/partnr-ui-review` — design system §6.69, spacing, alignment, hierarchy, consistency, no overlaps, responsive at 1440/1024/768/390, and the page with AI removed must not break. Measured with `manager-dashboard/tools/ui-audit.js --shots`, then a visual pass on the screenshots.

**Why:** the user kept finding wrong numbers (lost demand = cancellations × basket average), unrequested subtexts, inconsistent KPI footers, and broken mobile layouts after I said "done".

**How to apply:** no design goes to the user until UX then UI review pass; say "ready to review" only then. Supersedes "publish directly after each checked change" only in that the check now includes both skills. Related: [[partnr-relevance-first]], [[partnr-one-design-system]], [[partnr-shared-file-edits]].

**8 Dec update:** the user asked for two subagents instead of the skills. They are `~/.claude/agents/partnr-ux-reviewer.md` and `partnr-ui-reviewer.md` (same content as the skills, review-only, return PASS/FAIL + findings). The skill folders were retired (backup in the session scratchpad `old-skills/`). Call the UX reviewer before building and after, then the UI reviewer; fix and re-run until both PASS.

**9 Dec update (supersedes 8 Dec):** the user said the reviewer subagents use too much: "rather than sub agents, use the skills only". The skills are back at `~/.claude/skills/partnr-ux-review` and `partnr-ui-review` (built from the 8 Dec agent text); the agents moved to `~/.claude/agents-retired/`. Run the reviews myself with the skills, no subagents at all.

### partnr-view-all-top-right.md

On 8 Dec 2026 the user commented on the Visits & calls "Needs your attention" card: "view all cta always on top right".

**Why:** a View all centred or right-aligned under the list was missed; the card's action area is the header's right end.

**How to apply:** on every card or list with View all (or Show less), put it at the right end of the card header. If the header also holds a switcher or filters, the View all goes last, after them. On a phone it stays on the right of that row. Use the `.cc-va` link style with at least a 32px hit area.

Related: [[partnr-section-headers-skill]], [[partnr-design-system-doc]]

### partnr-vp-campaign-flow-reminder.md

User asked (7 Dec 2026) to be reminded when we work on VP Campaigns: the VP needs a **complete "make a campaign" flow**. It must target any audience: all SEs, a city, a cluster, a dark store, a cohort or chosen SEs.

**Why:** the VP is the one who creates global campaigns (CMs only request local ones), so the VP side needs the full creation flow, not just monitoring.
**How to apply:** when the user starts on, or asks where to start on, VP Campaigns, raise this first and design the flow end to end. The flow covers the audience, products and offers, the goal, the target, dates and review. Also check the existing campaign rules in [[partnr-campaign-types]], and the other module reminders in [[partnr-vp-settings-action-centre-reminder]].

### partnr-vp-cohorts-targets-placement.md

Decided by the user on 7 Dec 2026 for the VP dashboard. The VP alone does all of this work:

- Monthly targets do **not** go in Team.
- **Targets & Incentives** holds all of it: the cohorts, which SEs are in which cohort (with moves and bulk moves), and each cohort's and SE's monthly targets.
- **Settings** holds the rules: which cohorts exist, the criteria for each, and the default target per cohort.
- Team may still show an SE's cohort, read-only, with a link through to Targets (my suggestion, not yet confirmed).

**Why:** the user sees cohorts and targets as one job, done by the VP each month, and Team as the people view.
**How to apply:** when building VP Targets, Team or Settings, place these features this way. Related: [[partnr-vp-settings-action-centre-reminder]], [[partnr-vp-campaign-flow-reminder]].

### partnr-vp-contacts-and-cm-tracking.md

Two decisions, 8 Dec 2026 (user):

1. **VP can message CMs and SEs, and nudge both.** This replaces the earlier rule that the VP contacts CMs only. Send nudge to an SE, a cluster or everyone is allowed. VP-12 (broadcast to all SEs) stands.
2. **Track CM activity, but not as field activity.**
   - CMs have **no beat plan** and are never on the field. Never show "CMs on beats", CM field cards, or CM visits.
   - CM activity is tracked as **management**:
     - who they nudged, and whether their flagged SEs were followed up;
     - how they manage their SEs;
     - their cluster's target achievement.
   - Field pages track **SE** activity only. They may group SEs by cluster, city or dark store, with the CM as the cluster's owner. "Nudged by CM" counts are allowed, since they show CM management of SEs.

**Why:** the user said "CMs don't have a beat plan", "CM will never be on the field", and "VP can message CM, SEs and nudge them also".

**How to apply:**
- On any VP page where an SE appears, a direct SE action (Nudge SE or Message SE) is valid next to Nudge CM.
- CM performance belongs with CM & Team Performance and with the Nudges log (From CMs), not with Beat plans.

Related: [[partnr-vp-keeps-cm-modules]], [[partnr-client-confirmed-12nov]]

### partnr-vp-keeps-cm-modules.md

The VP Sales dashboard must retain the CM modules (customer list, products & brands, nudges, communications, orders, reports, beat plans incl. CM visits) and add: AI daily briefing (morning/evening: order problems, low order flow, SEs not working, struggling dark stores, targets missed repeatedly), read-only views at every level (customers, SEs, CMs), and reassignment (VP may move any customer and any SE; open pool first).

**7 Dec, user (Field review):** "We want what is in the CM but more only, nothing less. The VP makes everything: the plans, campaigns, teams, cohorts, so he needs all the information possible." Every VP module must cover at least what the CM module shows (e.g. Beat plan results, Visits & Calls, transcripts, nudge rules & parameters, Communications), at VP scale (CMs first, then SEs), plus VP-only views.

**Why:** user, 3 Dec: the VP view felt incomplete; the VP should not wait for meetings to know what happened yesterday.
**How to apply:** built in js/mod-vp10.js (routes nbrief, reassign, sedir; CM routes beat/nudges/products2/comms in VP_NAV with a scope line). New VP pages use route names NOT starting with "vp" so the CM design-system CSS (which excludes `[class*="r-vp"]`) applies. Detailed records exist only for North Cluster 1. Related: [[partnr-design-baseline-assumptions]], [[partnr-client-confirmed-12nov]].

### partnr-vp-settings-action-centre-reminder.md

User asked (7 Dec 2026) to be reminded when we reach these VP dashboard modules; both are important:

- **Settings:** must include changes the VP can make to the CM dashboard too, not just VP-side settings.
- **Action Centre:** needs a lot of complex categorisation and organisation of items.

**Why:** the user flagged these ahead of time as important, so they get planned properly instead of built as simple pages.
**How to apply:** when the user starts on (or asks where to start on) VP Settings or Action Centre, raise these points first and design around them. See [[partnr-module-status-25nov]], [[partnr-vp-keeps-cm-modules]].

