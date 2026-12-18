# Handoff: Partnr Sales Executive app prototype (state at 10 Dec 2026)

Written for a new chat that will work on all Partnr artifacts together. This file covers the **Sales Executive (SE) mobile app** work from the long "Partnr Sales App" conversation (2–4 Nov 2026, plus a standalone export). The **VP / CM dashboard** work has its own handoff: `~/Downloads/Partnr/Partnr Management Dashboard/handoff-10dec.md`. Read both.

---

## 1. All Partnr artifacts (from the artifact list, 10 Dec)

| Artifact | Link | What it is | Last change |
| --- | --- | --- | --- |
| **Partnr Sales** (SE app, this handoff) | https://claude.ai/artifact/2VeUo8YseLU4gFzH74ehGu (slug `0c190fc6-149c-413f-9840-f81863fcb472`) | The shared mobile prototype for field sales execs. Live version `1793775175-feb2`. | 4 Nov |
| Partnr Sales Manager (VP/CM dashboard) | https://claude.ai/artifact/8EKguDKfkBghyUGmtn8Q2i (slug `3a8c280f-…`) | Manager dashboard, see the dashboard handoff | 9 Dec |
| Partnr Synced Walkthrough | https://claude.ai/artifact/RAy4gizQKqZfVNwShH2sic | Walkthrough page | 30 Nov |
| Partnr Sales Transformation | https://claude.ai/artifact/BxFJC7U4wXtHD3jyQqurez | Presentation page | 30 Nov |
| Transcript – New Recording 14 (Partnr revamp discussion) | https://claude.ai/artifact/FGNga5wKT1uxACy2LFAYEi | Doc | 27 Nov |
| Partnr VP Dashboard — Architecture & Implementation Plan | https://claude.ai/artifact/7jKnmLiMtpoZqvVFZauX5U | Doc | 24 Nov |
| Partnr Settings · Design options | https://claude.ai/artifact/GxBuQ19LcAMZub2wCPJ2b5 | Design | 23 Nov |
| Partnr Sales Command | https://claude.ai/artifact/KWptk5cKr8ob7Ksw64vdr7 | Earlier command-centre page | 19 Nov |
| Partnr CM Feature Fit | https://claude.ai/artifact/8GH13XYiBZy4zYrjjZJw3C | Page | 18 Nov |
| Partnr Sales Functional Audit | https://claude.ai/artifact/C4GaEFQbeyqhGQ4TeavnGx | Audit page | 6 Nov |
| Partnr Sales App UX Revamp | https://claude.ai/artifact/5fa8rZr6kXFiXVJ2XYChzw | Revamp page | 4 Nov |
| Partnr Sales v2, main / v2 (Vertical Plan) / v2 | https://claude.ai/artifact/Lf8ASBSUGFMua1Dqqu3wvX · https://claude.ai/artifact/UyDmN4EQPEMugiC82GGTxR · https://claude.ai/artifact/NTerXwGxTLM1ezhpHG224T | Older v2 explorations of the SE app (the "v2 homepage" was brought into Partnr Sales on 4 Nov) | 3–4 Nov |
| Partnr Sales App Revamp: Speaker Script | https://claude.ai/artifact/7c5Y2uyaNjiq9orHWUTqgc | Doc | 4 Nov |

All are private to the user. Only the first row was built in this conversation. The rest are listed so the new chat knows they exist; open each one before assuming what's in it.

---

## 2. Folders on disk

- `~/Downloads/Partnr Sales App/`: **working copy of the SE app** (this handoff). Has `CLAUDE.md`, `DESIGN-SYSTEM.md`, `source/`, `.claude/skills/`.
- `~/Downloads/Partnr/`: umbrella folder with its own `CLAUDE.md` (org hierarchy, client-confirmed facts from 12 Nov). It holds `Partnr Management Dashboard/` (dashboard) and `Partnr Sales (App)/` (another copy of the SE app files).
- `~/Downloads/Partnr Sales App v2/`: a v2 copy with the same CLAUDE.md / DESIGN-SYSTEM.md layout.
- `~/Downloads/Partnr files/`: reference material, including `Partnr_Sales_Management_Complete_Context.md`, the SE business Q&A PDF, the UX audit PDF and older HTML builds.
- `~/Downloads/Partnr-Sales-Prototype.html` and `Partnr Sales App/export/Partnr-Sales-Prototype.html`: **standalone offline copy** (3 Nov). Every image and font is inlined, about 13 MB. It's out of date: it doesn't include the 4 Nov changes.

**Decide in the new chat which SE-app folder is the master.** This handoff assumes `~/Downloads/Partnr Sales App/`.

---

## 3. Who uses the SE app and how it should feel

- Field sales executives who visit mechanics' shops. Write for a Class-10 reading level: simple words, big readable text, one main action per screen.
- "Don't simplify by removing business functionality. Simplify how it's presented and completed."
- "Modify the existing design, don't redesign everything." Keep the Partnr look: Urbanist type, neutral ink UI, dark primary buttons, blue `#163A7F` for selection and heroes, gold for money.
- It's a mobile prototype, so check every change at phone width (390×844).
- Source-of-truth order when rules clash: the user's instruction, then `DESIGN-SYSTEM.md`, then `CLAUDE.md`, then the `ui-ux-pro-max` skill.

Feedback the user gave repeatedly (treat as standing rules):
- Don't copy the home page literally. Follow its visual language instead.
- Keep card styles consistent across sections: radius 8, border `#E9ECF1`, soft shadow, no left strokes.
- Red stays subtle and is used only for "needs attention". Don't repeat the same text twice on a card.
- Order status must match delivery issues (a failed delivery isn't "On the way").
- Keep ordering from the **Orders tab** separate from ordering **during a visit**. The Orders tab has no timer and no REC pill, shows an "Ordering for" card, and the order isn't linked to the visit.
- Font sizes, colours, spacing and card styles must be consistent on every screen. Home is the exception: it has its own look.
- Section headings are 14 px / 700, uppercase, colour `#3B3F48`. Sub-text is 14 px and darker, not grey 12 px.

---

## 4. How the SE app is built (important)

`index.html` is a compiled Vite/React bundle (one minified file, fonts inlined). Since 2 Nov it's **built from `source/`**:

- `source/app.base.js`: the prettified original bundle. **Never edit it.**
- `source/patch_app.py`: exact `rep(old, new)` string patches to the original app (routes, reducer cases, delegations to the new code). Writes `source/app.js`.
- `source/journey/*.jsx`: the new screens. They're concatenated and wrapped as `const PJ = (() => { … })();`, compiled with esbuild (`--jsx-factory=h --jsx-fragment=Frag`), then inserted before `Km(document.getElementById("root")).render(`.
- `source/journey.css`: all `pj-` styles. It ends with a consistency layer scoped to `.screen:not(.is-home)`.
- Build: `cd source && python3 build.py` (`node_modules` holds only esbuild). It writes `../index.html` from `../index.original.html` plus the source.
- Lowercase component names would become HTML tags, so the JSX uses aliases (`Sheet=ze`, `Page=ae`, `TopBar=xe`, `Avatar=zt`, `Segmented=sn` and so on, listed in `00_core.jsx`). Icons come from the `Ic` map.

Journey files:

| File | Contents |
| --- | --- |
| `00_core.jsx` | `DEFAULT_CFG` / `cfgOf`, `STOCK`, visit types, cart/price helpers, `RecPill`, `Qty`, `Label` |
| `05_tasks`, `12_attendance`, `14_requests` | Tasks, attendance, requests (added by the partner session) |
| `10_startday.jsx` | Start-day card (close X, leave options, selfie) |
| `20_previsit.jsx` | Brief before a visit: goal box, pitch carousel, offer tickets, single earning goal, GPS check pop-ups |
| `30_visit.jsx` | Active visit: REC pill, order status card, goal, carousels, past orders, tools, Finish / Place order |
| `35_catalog`, `36_catalog_more` | Product catalog, part types, product page, bulk confirm (partner session) |
| `40_order.jsx` | Ordering: Browse, Quick/Bulk tabs, cart (cart and checkout on one page), Order placed |
| `50_finish.jsx` | Finish visit and next-shop card |
| `60_demo.jsx` | Demo controls and demo dock (simulate every state) |
| `70_orders.jsx` | Orders module: overview, needs-attention carousel, list, details, tracking, problems, returns, buy again, choose mechanic |
| `81_beat`, `82_calls`, `83_opps`, `90_mechanics`, `95_nudges`, `97_incentives`, `98_lb` | Beat plan, calls, opportunities, mechanics, nudges, incentives, leaderboard (mostly partner session) |
| `99_export.jsx` | What `PJ` exposes to the patched app |

Demo-only rules (**not** approved business rules) live in `DEFAULT_CFG` / `STOCK` and can be changed from Demo controls: geofence 100 m, bulk minimum, delivery ETAs, quick fee, leave approval, short-visit minutes, stock, returns allowed, complaint steps, tracking times.

Order states: Placed (seed "Confirmed"), Out for delivery, Delivered, Cancelled. Issues shown on top of a state: Delayed, Not delivered, Returning to store, Returned, Pending, no ETA.

### ⚠ The source is behind the published app

On 4 Nov another session (the partner's) published work straight into `index.html`: the v2 home screen, status-bar blue `#2457C5`, drawer and cart tweaks, a shorter Quick/Bulk card, and neutral target cards at 0. **That work isn't in `source/`.** Running `build.py` now would quietly remove it. Before the next source build:
1. Read the live artifact and diff it against a fresh build.
2. Port every extra CSS/JS block that the live version has into `source/`. Look for the CSS comment blocks dated 4 Nov and the `<style id="pj-compact-1104">` tag.
3. Rebuild, then confirm the build contains everything the live version has.

Until then, make small fixes as CSS/JS on top of the live `index.html` (as was done on 4 Nov), and mirror them into `source/journey.css` too.

The local `index.html` was last synced on 16 Nov (`index.before-nov16.html` is the copy from before that). Always re-read the live artifact before editing.

---

## 5. Publishing the SE app

The project `CLAUDE.md` rule: every change is published to the shared artifact in the same turn, never left local-only.

1. **Sync first.** `get_artifact` on slug `0c190fc6-149c-413f-9840-f81863fcb472` gives the live version. `read_artifact` reads the page; it's about 4,300 lines, so read it in parts. If the live copy differs from local, update local first.
2. Make the change, then check it at 390 px width.
3. Publish with `base_version` set to the live version:
   - `edit_version` for small text replacements;
   - or `publish_files` with `index.html` plus any changed asset paths.

   Never create a new artifact for this.
4. On a conflict, merge onto the newer version. Never force over the partner's work unless the user explicitly says so.
5. Tell the user the version number and which files changed.

Never publish: `CLAUDE.md`, `DESIGN-SYSTEM.md`, `source/`, `index.original.html`, `index.before-nov16.html`, `export/`, or `people/` files with spaces in their names. The artifact holds 109 files, all referenced by relative paths (`./assets/…`, `people/…`, `places/…`, `products/…`, `brand/…`, `shops/…` and the loose root images), so keep the folder layout as it is.

Note: the publishing tools changed. CLAUDE.md still describes the old `Artifact` tool. Today the tools are the `claude-artifacts` MCP (`get_artifact`, `read_artifact`, `edit_version`, `publish_files`, `read_comments`/`reply_comment`/`resolve_comment`). The procedure itself is the same.

Comments: the user leaves feedback as comments on the artifact. Read them, apply them, reply with what changed and which version, then resolve them. Another session may answer the same thread, so check the thread before replying.

---

## 6. Local preview

`.claude/launch.json` has `partnr-local`. It serves a scratchpad mirror on port 5174, because the sandbox can't serve straight from Downloads. That scratchpad path belonged to the old session and is probably gone. Point it at a new folder, copy `index.html` plus the asset folders there, and preview.

To sign in to the demo without the OTP screen, set the saved state (localStorage key `partnr-se-app-v1`) to `auth: {loggedIn: true, onboarded: true}`. Useful routes:
- `#/`
- `#/orders`
- `#/orders/new` (choose a mechanic)
- `#/orders/new/m31?step=list&cat=Engine+oil`
- `#/order/<mechanicId>` (ordering during a visit)
- `#/leaderboard`
- `#/more`: the Demo controls are here.

Standalone export: the script that inlined every asset (it also handles the `Jt` path helper and the runtime `people/${id}.jpg` paths) was in the old scratchpad and is gone. Re-create it if a fresh offline copy is needed:
- inline every static path as a data URI;
- add a small shim that maps `img.src` for the `people/`, `places/` and `shops/` folders;
- patch `const Jt=e=>`./${e}`` so it passes `data:` URLs through unchanged.

---

## 7. What was done in this conversation (2–4 Nov)

1. Redesigned check-in → visit → order → finish from the user's spec, keeping every business function.
2. Start-day card: close X; consistent info-panel padding and colours.
3. Brief:
   - light-blue mechanic header;
   - dark-blue goal box with 3 equal points;
   - the original product carousel and coupon tickets;
   - a single earning goal.
4. GPS check as pop-ups:
   - success shows your location and the distance to the shop;
   - fail shows "2 km away" with Get directions / Try again / "Shop location wrong?".
5. Visit-type ribbons made visible.
6. Active visit:
   - one recording display (REC pill only);
   - no call or mic during a visit;
   - consistent headers.
7. Quick/Bulk kept. Cart and checkout merged into one page: REC pill, tabs, items, arrival, price, Place order.
8. Finish visit:
   - only "Visit again" preselected;
   - design-system selected state;
   - bottom buttons never hidden;
   - softer cards.
9. Readability round:
   - bigger names;
   - beat cards say "Check in" and have no call button;
   - brand logos;
   - "For him" filter and Recommended pill;
   - offers applied in the cart;
   - celebratory incentive card;
   - blue gradient for the next shop.
10. Offer pills:
    - light green with dark green text;
    - ordering never fails unless a demo error is switched on;
    - yellow order cards during the visit;
    - quieter in-visit goal.
11. Full Orders module from the user's spec, then several feedback rounds:
    - docked "Place new order" button;
    - compact overview with a Today / This week toggle;
    - tiles: Total (grey), Placed, Out for delivery, Delivered, Cancelled;
    - subtle needs-attention carousel;
    - one recent order per state;
    - Track only for orders on the way, otherwise View details;
    - Place order opens a mechanic picker page.
12. Consistency review of every screen except home.
13. Overview tiles made compact (published as v14).
14. Standalone offline HTML export, copied to `~/Downloads`.
15. 4 Nov artifact comments, published as v89 and all three threads resolved:
    - removed "% OFF on MRP" from product cards;
    - one-line Quick/Bulk switch (46 px);
    - tighter spacing inside product cards.

    In the same window the partner session published v86–88 (home status bar and others). The live version is now `1793775175-feb2`.

---

## 8. Open items for the SE app

- **Sync `source/` with the live artifact** (section 4) before any big change.
- Two demo photos are missing from the project: `IMG_2231.jpg` (the "with photo" demo option) and `IMG_3302.jpg`. They show up blank.
- The standalone export in Downloads is from 3 Nov. Regenerate it if the user wants an offline copy.
- The project `CLAUDE.md` still names the old `Artifact` tool. Update it to the `claude-artifacts` tools when convenient.
- Check the dashboard handoff for cross-app items. For example, the CM dashboard facts confirmed on 12 Nov (dark store → city → cluster, AI beat plans with no manual visit inserts, leave approved in Darwinbox) may affect SE-app screens such as the beat plan, leave and start day.

---

## 9. Key reference docs

- `~/Downloads/Partnr Sales App/DESIGN-SYSTEM.md`: SE app design system (§7.13 journey, §7.14 Orders, §7.15 consistency layer).
- `~/Downloads/Partnr Sales App/Partnr SE Clarification — Business goals (confirmed) - Q&A.pdf`: SE business rules.
- `~/Downloads/Partnr Sales App/Partnr_English_Reconstructed_Transcript.txt`: client call transcript.
- `~/Downloads/Partnr Sales App/Sales_App_Vendor_Request_Readiness (1).xlsx`: vendor request list.
- `~/Downloads/Partnr/CLAUDE.md`: org hierarchy and client-confirmed facts (12 Nov).
- `~/Downloads/Partnr/Partnr Management Dashboard/design-system.md`: the dashboard design system, generated from Figma file `1jwi4fhnbSyFFFRXgbTuOF`. It's a different system from the SE app's, so don't mix them unless the user says so.
- `~/Downloads/Partnr files/Partnr_Sales_Management_Complete_Context.md`: wider context.
