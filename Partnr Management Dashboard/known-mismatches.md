# Known mismatches in the dashboard

Found on 21–22 December 2026 while working on the CM's Settings and My profile. Rechecked on 22 December against the dashboard version published on 21 December: **2 is fixed, 1 and 3 are still open**. They sit outside Settings and profile, so they are noted here for whoever is updating the rest of the dashboard. Tick one off when it's fixed.

## 1. Nudges sent to more SEs than the CM has

- [ ] The CM has **48 SEs** (My profile → Your coverage), but group nudges say they went to more. It shows on My profile → Activity log and in the nudge data other pages use.

| Nudge sent to | Count shown | SEs really in that group |
| --- | --- | --- |
| All SEs | 138 | 48 |
| Yellow cohort · NC1 | 37, 65, 83, 152, 166 | 18 |
| Gurgaon SEs | 33, 54, 78, 82, 104 | 10 |
| Faridabad SEs | 140, 155 | 6 |

**Suggested fix:** use the real size of each group.
**For developers:** the counts are random (`ri(20, 174)`) in `manager-dashboard/js/data.js`, where `D.nudges` is filled. Cohorts are only final after `js/mod-team.js` has run, so set the counts after that. Don't store the recipients in `n.ses`: that field counts towards the daily nudge limit.

## 2. A "National Head" who isn't in the hierarchy

- [x] Fixed by the dashboard team on 21 December. The dashboard now says VP, Meera Kapoor, everywhere.

## 3. The Nudges number in the sidebar changes from 20 to 19

- [ ] It shows **20** until the Nudges or My Team page is opened, then **19**. At that point the Nudges page itself still says 20 ("Escalated to you" and "Needs your nudge").

**Suggested fix:** the sidebar and the page should show the same number, whichever page is opened first.
**For developers:** the number comes from `P.navNudges` in `js/mod-nudges3.js`. The cause hasn't been found yet.
