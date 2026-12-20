# Manager app (Cluster Manager, separate demo)
Read `rules.md`, then this page. Layers: `fix85` (style), `fix85js` (all screens, made-up team data, demo steps). Address `#/manager`, always starts at sign in. Demo menu: module 16 "Manager app".
**Decided (designer, 20 Dec, rounds 2 and 3):**
- Sign in, then Home: the SE Home top bar and blue gradient (photo opens Profile, bell opens Notifications), search, chips All, Top 50, then the SE app filters. Three tabs: Home, SEs, Visits. Sign out is in Profile. No start of day, beat plan, orders or recording.
- Card: no three-dot menu. Navigate (secondary) and Start visit (primary), SE in the strip at the bottom, AI reason on every card, exactly as in Figma Band=Manager. No line under "Top 50 mechanics". "You visited today" never shows on the card, only on the mechanic page.
- Mechanic page: same order as the SE app's Mechanic profile. Quick actions Call, Navigate, Start visit (no bottom button), Why visit (AI), Orders, Customer stage, Visits, What they buy, Recent orders, Details.
- Visit page: Talk about (AI), Your note (optional), Sales, What they buy, Recent orders. Check out saves at once, no "are you sure" and no minimum time.
- Bottom bar: Home, SEs, Visits, 84 high, the open tab has a filled blue icon in a pale blue pill. Details rows: label and value both 12.
- SEs have photos, never initials (`people/se/`, stock portraits from the dashboard demo). Not checked in first, then on leave, then checked in; chips with counts. Visits: no summary line.
- No internet: check in and check out still work, saved on the phone ("Not sent yet"), sent when back online. Demo steps 16D.
**Client (call, 42:11 to 47:17):** manager never logs in as an SE; a manager's check-in never counts as the SE's visit; joint visits are found by the system from both check-ins, so nobody picks "with an SE".
**Confirmed (20 Dec):** Top 50 = best sales in the last 90 days; the note is optional. **To confirm:** location permission after sign in.
**In the code:** the bundle shows `window.CM85.App` for `/manager` and shares parts through `window.__cm85` and `window.__m14`; sign in is the sales app's `Login` with `onDone`. AI texts: `why(r)` and `talk(r)`, worked out from the mechanic's own orders. Karan Desai's 42 mechanics are the sales app's; the other 49 SEs are made up. `.cm-hs` is in the status bar script's SKIP list, so Home keeps its blue status bar.
**Figma:** Mechanic card 271:90 `Band=Manager` 565:523 (matches the app); Mechanic card menu 565:587 is not used any more; code boxes fill the width in Input field 130:758. Full screens: not for now (designer).
