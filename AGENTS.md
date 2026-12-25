# Working in this repo with designers

The people asking you for changes here are **designers, not developers**. They know the product and the design well, but not git, terminals, GitHub or Vercel. Your job is to take care of all of that for them and explain things in plain words.

The first half of this file covers how to work with the designers and how changes go live. The second half, **Design baseline**, has the design rules: personas, the client's confirmed facts, the design system and how each prototype is built.

## Talking to designers

- Use plain language. Say "save a checkpoint" or "publish", not "commit" or "push". If you have to use a technical word, explain it in a few words the first time.
- Never ask them to run a command, edit a config file or read a log. Do it yourself and tell them the result.
- Show changes instead of describing them. Open the page in the preview browser, or share a screenshot, before you say something is done.
- When something goes wrong, tell them what it means for them ("your change isn't live yet") and what you are doing about it. Don't paste error output.
- Ask questions only about design decisions. Make technical decisions yourself and mention them briefly.

## What's in the repo

| Folder | What it is | Live address |
| --- | --- | --- |
| `Partnr Management Dashboard/manager-dashboard/` | Cluster Manager and VP dashboard (desktop) | https://partnr-dashboard.vercel.app |
| `Partnr Sales (App)/` | Sales executive app (phone) | https://partnr-sales-app.vercel.app |
| `Partnr Management Dashboard/*.md` | Specs, reviews and design notes | – |
| `PARTNR-COMPLETE-HANDOFF.md`, `HANDOFF-partnr-sales-app.md` | Background and history | – |

Both prototypes are plain HTML, CSS and JavaScript. There's no build step and nothing to install except Node.js.

## Previewing a change

Run the prototype locally and open it in the preview browser:

- Dashboard: `node "Partnr Management Dashboard/manager-dashboard/tools/serve.js" 5178` → http://localhost:5178
- SE app: `node "Partnr Sales (App)/tools/serve.js" 5174` → http://localhost:5174. Check it at phone size (390×844).

## Publishing: pushing to `main` puts it live

GitHub repo: https://github.com/lishabatra-create/partnr (private). Vercel watches the `main` branch. **Every push to `main` redeploys both live sites within about a minute.** So:

1. **Only push when the designer says to publish**, or clearly asks for the change to go live. Saving work locally (committing) is fine at any time; tell them it's saved but not live yet.
2. Make small commits with clear messages that describe the design change ("Overview: move Needs your attention above Field activity"), not the code.
3. After pushing, wait for the deploy, open the live address and confirm the change is there. Then give the designer the link. You can see deploy status with `gh api repos/lishabatra-create/partnr/commits/main/statuses`.
4. If a push is rejected because someone else published first, run `git pull --rebase`, preview again, then push. Resolve conflicts yourself; ask the designer only if two design changes truly clash.

Work straight on `main` unless the designer asks for a draft or a version to review first. In that case use a branch: Vercel gives every branch its own preview link, so you can share it without touching the live sites.

## Things to protect

- **The live sites are public.** Anyone with the link can open them. Don't add real customer data, real phone numbers or real personal details to the prototypes. Use made-up demo data.
- **The GitHub repo is private** because it holds client material: call transcripts, client documents and real email addresses. Don't make it public, and don't add people to it, unless the designer confirms the client is fine with it.
- Never commit passwords, tokens or `.env` files.
- Files listed in `.gitignore` (zip and tgz archives, `HANDOFF-PACKAGE-11dec/`, `_to_delete/`, generated screenshots) stay out of git on purpose.
- Don't delete files, rewrite history (`git push --force`, `git reset --hard` on pushed work) or change Vercel or GitHub settings without asking first.

## First-time setup on a new computer

If git or GitHub isn't set up, do it for the designer:

1. Check `gh auth status`. If the GitHub CLI isn't installed and Homebrew isn't available, download the official release from https://github.com/cli/cli/releases into `~/.local/bin`.
2. Run `gh auth login --web`. Give the designer the one-time code and the link, and wait while they approve it in their browser.
3. Run `gh auth setup-git` so git uses that sign-in.
4. Set `git config --global user.name` and `user.email` to the designer's name and email. Ask them which to use.
5. If the designer can't see the repo, they need an invite from the repo owner (lishabatra-create).

---

# Design baseline (applies to every design change)

Use these facts for all requirements, screens, workflows and design prompts. Where an older spec or note in the repo disagrees, this section wins.

## Organisational hierarchy (3 levels)
1. **VP** of Sales
2. **CM**, Cluster Manager: the **primary dashboard persona**. The dashboard also has VP views.
3. **SPOC**, also called SE (Sales Executive): uses the Partnr Sales app.

There is no ASM, National Distribution Head or any other level. Don't use those terms.

## Team and geography
- 7 CMs and 350 SPOCs. **Each CM has about 50 SPOCs.**
- CMs work **from the office**.
- **Geography: dark store → city → cluster.** No "area" level anywhere.

## What the CM does
- **Accountable for** new customers, Partnr GMV, unique ordering customers and retail GMV. Visits and orders per day are hygiene metrics.
- **Leave:** SPOCs apply for leave in the SE app. The CM approves or rejects it in the manager dashboard.
- **Reassignments:** the CM is responsible for reassigning SPOCs' customers.
- **Targets and incentives:** some incentives are designed centrally. The CM can also set daily targets.
- **Beat plans:** AI generates a rolling 7-day (ideally 14-day) plan and **updates it on its own, with no CM approval**. The CM only sees what changed. There are no manual visit inserts or manual plans. The CM's levers are **nudges** and a pre-set **focus day**: campaign priority for chosen stores or SPOC groups, set a day ahead or that morning, never mid-day.
- **Times:** stand-up 8:30–9:00; SPOC check-ins 9:30–10:30.
- **Not for the CM:** mapping organic customers to SPOCs, SPOC transfers, account creation.

## Critical principle
More SPOCs must not proportionally increase what a CM reviews manually. Aggregate routine activity; surface exceptions, opportunities and decisions that need intervention.

## Visual direction
On this branch (`dashboard-new`), follow the `design-system/` folder (see the next section). Older visual notes (Nov refresh, §6.69, `#/system` sheet) are retired as of 8 Dec 2026.

## Design system (must follow)
Each branch has its own dashboard design system (user, 25 Dec 2026):

- **`dashboard-new` (this branch): the `design-system/` folder.** Read `DESIGN_SYSTEM.md` before any dashboard design change, follow it exactly, and check the result against `CHECKLIST.md`.
- **`main` (the older branch): `Partnr Management Dashboard/design-system.md`**, made from the Figma file "Partnr design system" (key `1jwi4fhnbSyFFFRXgbTuOF`). Don't use it on this branch.

On this branch a new part goes straight into the `design-system/` folder once the designer approves it. It doesn't have to be in Figma first.

## Prototype
`Partnr Management Dashboard/manager-dashboard/` — serve with `node tools/serve.js 5178`.

## Sales executive app (Partnr Sales)
- Lives in `Partnr Sales (App)/`. **This git repo is the source of truth** (moved off the claude.ai artifact on 18 Dec 2026). Don't publish to or edit the old artifact (https://claude.ai/artifact/2VeUo8YseLU4gFzH74ehGu) unless the user asks.
- `index.html` was taken from the artifact's last live version, `1797496349-9956` (17 Dec). It's one compiled file: the original Vite/React bundle plus CSS/JS layers on top (`<style id="fixNN">`, `<script id="fixNNjs">`, `se-layer`, `ps-tokens`). Add a change as a numbered layer instead of rewriting existing ones. Each area has its own chat and its own layer numbers: read `sales-app-notes/rules.md` and that area's page (`home`, `beat-plan`, `mechanics`, `orders`, `earnings-profile` or `globals`), nothing else in that folder.
- Its design rules are the ones in the 15–17 Dec layers (Sparsh's Figma components, Poppins) and `HANDOFF-partnr-sales-app.md`; the dashboard's `design-system.md` doesn't apply here unless the user says so.
- Run it with `node "Partnr Sales (App)/tools/serve.js" 5174`; missing files are logged as `404`. Check every change at phone width (390×844).
- Known missing demo photos: `IMG_2041.jpg`, `IMG_2231.jpg`, `IMG_3302.jpg`.
