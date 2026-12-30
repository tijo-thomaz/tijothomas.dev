# Review: U-17 to U-20
Independent review (edd-reviewer, static reading): changes requested. 0 blockers, 5 majors, 5 minors, 7 nits.

| # | Finding | Result |
|---|---------|--------|
| 1 major | The count line on the EDD slide said "planned upkeep work", which was not true for all | Fixed: "have no test or check yet" |
| 2 major | Terminal help texts were not in `src/content` | Fixed, with a test |
| 3 major | No record of the video frame check | Fixed: `scripts/media-review.json`, checked with the hash of each file |
| 4 major | No gate ran the browser tests | Fixed: gate `e2e` |
| 5 major | Personal contact data in old notes and test fixtures | Removed, with a test that keeps it out. The owner approved a rewrite of the history |
| 6 to 10 minor | Line break hid a match; texts without a fact row; browser shortcuts; scroller without a name; case-study classes | Fixed |
| 11, 12 nit | No Safari and no real touch test | Open: owner checks on a phone |
| 13 nit | The slide name could be announced early on a very slow phone | Accepted |
| 14 to 16 nit | 404 page not scanned, list role in Safari, old texts | Fixed |
| 17 nit | The videos show the Windows user name | Open: owner decides |
