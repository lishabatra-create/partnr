# Manager app (Cluster Manager, separate demo)
Read `rules.md`, then this page. Layers: `fix85` (style), `fix85js` (all screens, made-up team data, demo steps). Address `#/manager`, always starts at sign in. Demo menu: module 16 "Manager app".
**Decided (designer, 20 Dec):** sign in, then straight to Mechanics. No home, no start of day, no beat plan, no orders, no recording. Tabs: Mechanics (Top 50 first), SEs, My visits, Profile. Visit = check in, check out, save.
**Client (call, 42:11 to 47:17):** manager never logs in as an SE; a manager's check-in never counts as the SE's visit; joint visits are found by the system from both check-ins, so nobody picks "with an SE".
**My choices, designer to confirm:** Top 50 = best sales in the last 90 days; note at check-out is optional; location permission after sign in; Directions and Call buttons.
**In the code:** the bundle shows `window.CM85.App` for `/manager` and shares parts through `window.__cm85` and `window.__m14`; sign in is the sales app's `Login` with `onDone`. Karan Desai's 42 mechanics are the sales app's; the other 49 SEs are made up. Not in Figma yet.
