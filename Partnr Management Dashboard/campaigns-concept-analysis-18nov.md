# Campaigns: does the module make sense? (18 Nov 2026, concept analysis)

Sources checked: the 12 Nov call transcript, the clarification-questions answers, the 16 Nov feature index, `CLAUDE.md`, and the five 10 Nov reference recordings (client prototypes: the SE tracker, PULSE, Category Brand Pulse, the manager prototype and Salestrack).

## 1. The short answer

**Not as built.** Our Campaigns module (the original and the "new" copy) models a **marketing campaign manager**:
- central and CM-owned campaigns that run for weeks;
- five objectives, including cross-sell and repeat purchase;
- customer offers, attribution funnels and campaign GMV;
- a six-step wizard and a National Head approval chain.

The client never described that. When the client says "campaign", they mean something much smaller.

## 2. What the client actually means by "campaign"

| Source | What it says |
|---|---|
| 12 Nov call, Sreejith | "Tomorrow I'm planning to do a **reactivation drive**, so that day I want all my guys … to reactivate … I give them the list of stores." It runs for chosen **stores or SE cohorts** (new stores push new customers, old stores push reactivation). It's set **a day before, or that morning, never mid-day**. "**70% priority reactivation for that day**, then a beat plan is made accordingly." |
| 12 Nov call | The drive types named are **Partnr brand, reactivation and new-customer drives** (KYC done, never transacted). "We will define the metrics as well." |
| 12 Nov call, cohorts | Cohorts and targets are set centrally. "CMs will only be responsible for any **specific campaigns** … at least on a monthly [basis]. Campaigns, yes. It can be different for different places." |
| Clarification answers | "**CMs can run specific campaigns, with approval**; cohorts stay central." Example: "a **reactivation drive for 6–8 SEs** in one area. Needs a separate incentive tool, **Sandeep's approval and a spending limit**." |
| Feature index (16 Nov) | **CM-23 "Focus day / campaign day setup": Confirmed by client** (under Beat Planner). **SE-09 "Campaign / focus-day mode": Confirmed.** SE-48 "Campaign progress" (SE app): Confirmed, low. **CM-59 "Campaigns in my area": Low, locked internally.** X-24 "Admin campaign authoring": only *Proposed*. |
| Client prototypes (10 Nov) | No campaigns screen at all. The manager prototype has **"8 at risk of missing gate · Run a drive →"**. The SE app lists **customer tasks by type** (First order · Reactivation · Repeat purchase · Partnr). |

So for the CM, **a campaign is a drive**:
- **Who:** chosen dark stores or SE cohorts (often 6–8 SEs).
- **What:** one priority (reactivation, Partnr, or new customers). Optionally, a share of the day (for example 70%).
- **When:** a day, or a few days, decided the day before or that morning.
- **Customers:** the AI rebuilds those SEs' beat plans around the matching customer list.
- **Incentive:** optional. The CM designs it; SEP/VP approve it within a spending limit.
- **Result:** judged on a metric set for the drive.

**This is the same thing we built separately as "Focus day" in Beat Plans.** We split one client concept across two modules and inflated one half into a marketing tool.

## 3. What the CM can actually do (levers)

1. **Plan a drive:** type, stores or cohorts, day(s), share of the day. This is the CM's main campaign lever.
2. **Attach a local incentive** to a drive: the CM designs it, SEP/VP approve it, with a spending limit (about 1% of GMV was mentioned).
3. **Push SKUs to pitch** from offers that are already live (the CM picks 10–15). Offers themselves are central and read-only.
4. **During the drive: call or nudge** the SEs who aren't working the drive list.
5. **See** the central campaigns running in their area (read-only, low priority).

What the CM **cannot** do:
- edit visits or customer lists by hand;
- assign customers;
- create offers;
- change cohorts or central targets;
- change a drive mid-day.

## 4. What the CM wants to see, by moment

| When | Question | What the screen needs |
|---|---|---|
| Day before, afternoon | "Where would a drive move my numbers tomorrow?" | **Suggested drives**: the gap on one of the four numbers × the opportunity in specific stores. For example: "Unique ordering at 76% of pace; Ballabgarh and Okhla have 290 inactive customers → reactivation drive for their 6 SEs." One click opens the plan form, already filled in. |
| Planning | "Set it up and get the incentive approved in time" | A short form: type, stores or cohort, day(s), share, the day's target (suggested), optional incentive with its approval status. Plus the reach it implies: customers on the list and visits per SE. |
| Stand-up, 08:30 | "What do I tell the team today?" | Today's drive in one card: who's in, the customer list size, the target, the SKUs and offer to pitch. |
| Check-ins, 09:30–10:30 | "Are the drive SEs out?" | Drive SEs not checked in, with Call. |
| Afternoon | "Is the drive working?" | Progress against the day's target. Per SE: drive customers visited, and how many ordered. Laggards come with Call or Nudge. |
| Next day / weekly | "Was it worth it? Do it again?" | **Result vs target, and lift vs a normal day** for the same SEs. This avoids needing the unsettled attribution rule. Also incentive spend, and per-store results. |
| Any time, low priority | "What's running centrally here?" | A read-only strip of central campaigns in the area, with the SKUs and offers to pitch. |

## 5. What this means for the current module

| Current piece | Verdict |
|---|---|
| Multi-week campaign records, five objectives (cross-sell, repeat) | **Replace** with drives. The types are reactivation, Partnr and new customers, which map one-to-one to the CM's accountable numbers. Add a type only if the client asks. |
| Six-step wizard with offers, secondary metrics and per-SE week splits | **Replace** with one short "Plan a drive" form. |
| National Head approval chain for campaigns | **Unconfirmed.** The client named approval for the **incentive** (Sandeep, with a spending limit). Whether the drive itself needs approval is an open question; see §7. |
| Campaign GMV, attribution funnels, "SE-influenced %" | **Cut.** Attribution isn't agreed, and a one-day drive is better judged by lift vs a normal day. |
| Per-campaign SE and store tables, nudges | **Keep the idea**, scaled to a drive: per SE, drive customers visited and ordered. |
| Focus day in Beat Plans | **Merge**: the same object as a drive. Beat Plans shows drive days in the plan and links to the drive. |
| "What the SE sees" preview | **Keep, small.** The SE app shows the drive as a customer-task list, as in the client's SE prototype. |
| Central campaigns | **Keep as a read-only strip** (CM-59, low priority) until the client confirms central campaigns exist in a system we can read. |
| "₹5 per unit" | **Cut.** Never mentioned. Incentives are the CM-designed, SEP/VP-approved kind. |

## 6. Proposed shape: "Campaigns" = drives

```
Campaigns                                          [+ Plan a drive]
As of Tue 10 Nov 15:50

┌ Today (8) ───────────────────────────────┐┌ Suggested for tomorrow (4) ┐
│ Reactivation drive · Ballabgarh + Okhla  ││ ✦ Unique ordering 76% of   │
│ 6 SEs · 70% of visits · 84 customers     ││ pace. 290 inactive in      │
│ 23 of 40 reactivations so far   ▬▬▬▬╎    ││ Ballabgarh + Okhla →       │
│ 2 SEs not working the list  [Call][Nudge]││ reactivation drive, 6 SEs  │
└──────────────────────────────────────────┘│ [Plan it]                  │
                                            └────────────────────────────┘
┌ Coming up (6) ─────────────┐┌ Past drives (6) ───────────────────────┐
│ Thu · Partnr · Rohini       ││ Drive · day · target · result · lift vs │
│ incentive: waiting for SEP  ││ a normal day · incentive spend          │
└─────────────────────────────┘└─────────────────────────────────────────┘
Running centrally in your area ▸ (read-only)
```

**Drive page:** what, who and when; progress per SE (list customers visited and ordered) with Call / Nudge; results by store; lift vs a normal day; incentive status and spend.

## 7. Questions only the client can answer

1. **Approval:** does a drive itself need approval, or only its incentive? From whom, and how fast? A drive is set the day before, so a slow approval kills it.
2. **Length:** is a drive one day, or can it run several days or a week?
3. **Metric:** what counts as success for each type? For example, reactivation orders from listed customers that day, or within 7 days.
4. **Types:** only reactivation, Partnr and new customers, or others (category push, repeat)?
5. **Customer list:** AI-generated from type and scope, or can the CM add stores or customers by hand? ("I give them the list of stores.")
6. **Central campaigns:** do brand or category campaigns exist that CMs should see, and where would the data come from?
7. **Spending limit** per drive and per month for incentives.
