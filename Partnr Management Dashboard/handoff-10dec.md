# Handoff: Partnr VP dashboard work (state at 10 Dec 2026)

## Where things are
- Prototype: `Partnr Management Dashboard/manager-dashboard/`. Serve with `node tools/serve.js 5178`.
- Checks, all run from `manager-dashboard/`:
  - `node tools/smoke.js`: the leaflet LOAD ERROR is pre-existing and can be ignored.
  - `node tools/check.js --vp`: design-system rules.
  - `node tools/ui-audit.js --shots --out <file> <routes>`: layout at 1440, 1024, 768 and 390, with screenshots in `tools/ui-shots/`.
  - Smoke can say "No errors" while a page shows "failed to load". After every change, load each touched route and search the page text for errors.
- Live artifact:
  - Slug: `3a8c280f-005c-4ffd-8c0d-c710895613e7`.
  - Live version: **v931 `1796815399-e039`**.
  - v930 was mine (VP Campaigns and Orders). v931 was the peer session's (`css/controls.css` only: gridline colour).
- Publishing procedure:
  1. Check the live version with `get_artifact`.
  2. Download the live copies of the files you changed and diff them against local. Only your own changes may differ.
  3. Call `publish_files` with only your changed files and `base_version` set to the live version.
  4. Message the peer session `local_f4c0c2e8-006a-4bc5-8461-fd57a71f02d6` with the list of files you edited.
  - Never republish `index.html`.
  - Never publish `css/controls.css`: the peer owns it.

## Rules (see CLAUDE.md and the memory index; the most important ones)
- `design-system.md`, generated from Figma file `1jwi4fhnbSyFFFRXgbTuOF`, is the only design system.
- Log every change in `design-changelog.md`. Mark your own unrequested decisions "*My call*".
- Do the work yourself; no subagents. Review with the `partnr-ux-review` skill, then the `partnr-ui-review` skill. Both must pass before anything is called done.
- Confirm before changing anything the user didn't ask for. Picture feedback applies only to the element shown.
- Follow the `dashboard-section-headers` skill for every title.
- No left strokes. No divider after the last row. Tables sit in a hairline frame (8px radius), never edge to edge.
- New CSS class names use the prefix `vco-`, because `vp-*` names collided with existing classes.

## Just finished (published in v930): VP Campaigns and Orders rebuild
- Review findings and build plan: `campaigns-orders-vp-review-9dec.md`. Changelog: the "9 Dec 2026" section.
- Files:
  - `js/mod-vp3.js`: campaign model, list, calendar, CM requests and approve modal.
  - `js/mod-vp13.js`: five-step create flow `#/vpcampnew` and campaign page `#/vpcampaign/<id>`.
  - `js/mod-vp9.js`: Orders, with tabs overview, attention, cancel and log, and order page `#/vporder/<id>`.
  - `js/mod-vp14.js`, `js/mod-vp17.js`, `js/mod-vpins.js`.
  - `css/spacing.css`: the appended `vco-*` blocks.
- Code notes:
  - Route wrappers in `mod-vpins` and `mod-vpverdict` wrap the `vpcampaigns` render. Edit the inner functions rather than replacing the route.
  - In `mod-vp9.js`, the Orders sample data uses `hm()`/`rnm()`, a mixed hash. Field health below it still uses the plain `rn()`.
- Backups taken before the change are in the old session scratchpad (`*.co0.js`). The scratchpad may be cleared.

## Open items
1. **Question for the user:** should every bar chart get gridlines? (comment db39d983). Still unanswered.
2. Known minor hits, left as they are:
   - Header buttons are 36px across the whole app.
   - Breadcrumb links fall short of the tap-size guideline everywhere.
   - On the order page, the "North Cluster 1" link is 17px tall at tablet and phone widths.
   - The UI audit flags an AI-strip "overlap" on the Sales impact tab at 768. It is a false positive: two bold names wrap.
3. Standing reminders to bring up with the user:
   - VP Settings must also control the CM dashboard.
   - Action Centre needs proper categorisation.
   - The cluster names in `mod-vp.js` are placeholders; the user will send the real names.
4. Related sessions:
   - Peer session for Product and field module review: `local_f4c0c2e8-006a-4bc5-8461-fd57a71f02d6`.
   - Fork with a CM Overview wireframe, not built yet: `local_65409c8d-138c-488d-ad6c-91ec4331a26b`.
   - Sessions `campaigns-rework` (`local_3e296b81…`) and `se-calls-extra-visits-gl` (`local_78a70df2…`), both idle.
