# Earnings, Targets, Profile & Leave
Read `rules.md`, then this page. Layers: fix181–fix199 (yours: fix79, fix180, fix180js).
**Owns:** Earnings `#/targets`, campaign and target lists `#/targets/…`, Your targets `#/performance`, Profile `#/profile`, Leave (also its card on Home), Location reports, Pending returns `#/requests/returns`, complaints, help. Figma pages Earnings 277:2, Targets 314:2, Profile 2:2, Leave 386:2.
**Where in the code:** leave card `LeaveCard180`, `SE180.kind`, 8:50 am rule `SE79.deadline`; Leave and Location reports pages `.se79-page`; request cards `.se180-rc`.
**Decided:** leave can be changed until 8:50 am on its day. Cohort rules are placeholders. Help shows CM, National Head and HR only. Behind is yellow, Missed (closed week) red. Earnings and Targets were matched to Figma 277:2 and 314:2 in fix181 (20 Dec): scheme titles 14/16 Medium, hero amount 40/48, inner headers = global Screen header; every scheme card shows its tip.

## To do
Nothing open from the designer. The 20 Dec list is done (global layer fix82).
Location reports: `SE82Loc` (choose mechanic, then the report sheet), opened by the event `se82-loc`; new reports come first in the list. One demo garage photo is used on every report.
