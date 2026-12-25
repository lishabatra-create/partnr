# Partnr CM dashboard wireframes

Grayscale-style wireframes for the Cluster Manager dashboard. The user is a **designer, not a developer**: use plain words, run everything yourself, and show changes rather than describing them.

Product facts, personas and rules for talking to designers are in `/Users/user/.t3/projects/partnr/AGENTS.md` (the main Partnr project). Read it first. This folder is separate from that project and from the live sites.

## What's here

- `view/`: the wireframes to open and click through. Start at `view/index.html` (a copy of `Main.html`).
- `gen.py`: the current source. All screens are generated from it; edit this, not the generated pages.
- `pages/`: Customers, Offers, Products, Targets & incentives and SE detail. These are hand-built interactive pages (with scripts), merged on 25 Dec 2026 from `~/Downloads/Partnr CM dashboard wireframes`. Edit their content here; `gen.py` adds the shared nav and top bar. Incentives is a tab inside Targets & incentives, and there is no separate Incentives page.
- `project/`: generated screens and `canvas.json` (board layout and sticky notes) for the online version.
- `prev/`: generated preview pages and screenshots.
- `gen_v1.py` to `gen_v47.py`, `ed*.py`, `new.py`, `old/`: earlier versions and one-off edit scripts. Keep; don't run.
- `h.json`, `m.txt`: measured screen heights.

## Design system (required)

The user's rule from 25 Dec 2026: this project must follow the design system exactly. It lives in the main project at `/Users/user/.t3/projects/partnr/design-system/` (this folder has no copy).

- Each branch of the Partnr project has its own design system (user, 25 Dec 2026): `design-system/` is for `dashboard-new`; the older `Partnr Management Dashboard/design-system.md` is for `main`. These wireframes belong to `dashboard-new`, so never use the older one here.
- **Check that the Partnr project is on `dashboard-new` before running `gen.py`** (`git -C /Users/user/.t3/projects/partnr branch --show-current`). `design-system/` isn't on `main`, so switching to `main` removes the folder and the rebuild fails.
- New parts go straight into `design-system/` once the user approves them; they don't have to be in Figma first.
- Before designing or building anything, read `DESIGN_SYSTEM.md` in full, then `tokens.css` and every file in `components/`.
- Use only its tokens and components: no new colours, font sizes, spacing, radii or shadows.
- If a screen needs something the system doesn't cover, stop, tell the user what's missing, and propose an extension built from existing tokens. Never invent it silently.
- Before calling any screen done, run it against `CHECKLIST.md` and report the result, including every failure.
- Converted on 25 Dec 2026: all screens use the system. The hand-built pages use `pages/pages.css` (tokens only). Extensions approved that day (option cards, calendar day cells, notes) are in `design-system/components/extensions.html`. Layout helpers are in `ds/wf.css`.

## Component guide (preferred, 25 Dec 2026)

`component-guide.md` lists the parts and blocks that exist in the built dashboard code (snapshot of branch `release-0.0.1`). The user prefers reusing its parts (section 4) wherever possible and keeping the design system within them. It's a preference, not a hard rule. The design system still sets the look (Poppins and tokens, not the guide's Inter and hex values). When a screen needs a part the design system lacks but the guide has, propose adding it to the design system first.

Where the code and the design system disagree, the design system wins (user, 25 Dec 2026): toasts sit bottom right (code: bottom centre), tables have no Export button (code has one), and filters read "Status: All" (code: "Status **All**"). Developers need to be told about these three; include them in any change list or handoff.

## Making a change

1. Edit `gen.py`, then run `python3 gen.py`. It writes `project/` and `prev/`.
2. If heights changed, run `bash shot.sh` (uses Chrome, makes temporary `u_*` folders), then `python3 gen.py` again.
3. Refresh `view/`: for each screen in `prev/*.html`, change `.dc.html` links to `.html` (when followed by `"` or `#`) and remove the trailing `<script>onload...</script>`. Copy `Main.html` to `index.html`.
4. Show the user.

## Other copies

- Online: https://claude.ai/artifact/9KHQoh5c4f3E4pNUjecffY. Update it only when the user asks.
- `~/Downloads/Partnr CM dashboard wireframes`: the newer version of the five screens in `pages/`, merged on 25 Dec 2026.
- `~/Downloads/Partnr CM dashboard wireframes 2`: an old copy, the same as `gen_v20.py`. Ignore it.

- GitHub: a snapshot is in the Partnr repo on `dashboard-new`, in `CM Dashboard Wireframes/` (`view/` at the top, sources in `_source/`). Update it when the user asks.

This git repo is local only. Don't add a remote or publish it without asking.
