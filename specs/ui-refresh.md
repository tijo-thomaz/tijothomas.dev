# UI refresh
Status: Published
Published: 2026-12-31 by Tijo Thomas, "approved" (sha256:868e7c303b7efdaa)
Prefix: UI
Traces: `edd-docs/construction/mwg-pass-2.md` (findings R-01 to R-17, owner decisions D1 to D5); `edd-docs/construction/upkeep-review.md` (R-18)

"Site pages" means `/`, `/projects`, `/work/<slug>`, `/writing/<slug>`, `/privacy` and the `/play/<slug>` fallback. "Sub-pages" means all of them except `/`. An AC marked **[Dn]** holds only if the owner takes the recommended answer to that decision; otherwise it is retired.

## Acceptance criteria
### Case study and reading
- **UI-AC-01** — Given `/work/sluice`, when styles compute, then every `.case-bullets` list has `list-style-type: disc`. _Traces: R-01 · Verify: e2e_
- **UI-AC-02** — Given `/work/sluice`, when styles compute, then the target architecture steps (`ol.case-steps`) have `list-style-type: decimal`. _Traces: R-01 · Verify: e2e_
- **UI-AC-03** — Given `/work/sluice`, when styles compute, then every `h4` has `font-weight` ≥ 600 and a font size no larger than its parent `h3`. _Traces: R-02 · Verify: e2e_
- **UI-AC-04** — Given `/` and `/work/sluice` at 1440 px, when I count characters per rendered line in card summaries, experience bullets and case-study `p`, `li` and `dd`, then no line has more than 80. _Traces: R-03 · Verify: e2e_

### Links and cards
- **UI-AC-05** — Given a site page, when styles compute, then `.work-link`, `.contact-link`, `.footer-link` and the case-study source links have `text-decoration-line: underline`. _Traces: R-04 · Verify: e2e_
- **UI-AC-06** — Given a fine pointer at 1440 px, when I measure the links named in UI-AC-05, then each is ≥ 24 CSS px high. _Traces: R-05 · Verify: e2e_
- **UI-AC-07** — Given a work card with a case study on `/projects`, when it renders, then the accessible name of its "Read the case study" link starts with that text and contains the item name. _Traces: R-06 · Verify: unit_
- **UI-AC-08** — Given a work card with a case study on `/projects`, when I click its summary text, then the browser goes to the case study. _Traces: R-07 · Verify: e2e_
- **UI-AC-09** — Given a work card on `/projects` with both a case study and a play origin, when I click "Play", then the browser goes to `/play/<slug>`, not to the case study. _Traces: R-07 · Verify: e2e_

### Header and navigation
- **UI-AC-10** — Given a sub-page, when it renders, then `nav[aria-label="Main"]` has the brand → `/`, then `/#work`, `/#experience`, `/#writing`, `/#contact` in that order. _Traces: R-08 · Verify: unit_
- **UI-AC-11** — Given a sub-page, when it renders, then "Skip to content" is the first focusable element and targets a focusable `main`. _Traces: R-08 · Verify: unit_
- **UI-AC-12** — Given `/`, when it renders, then `section#work` has a link to `/projects`. _Traces: R-09 · Verify: unit_
- **UI-AC-13** — Given `/work/<slug>`, when it renders, then a link to `/projects` comes before the `h1`. _Traces: R-09 · Verify: unit_
- **UI-AC-14** — Given a 360×740 viewport, when `/` loads, then `.site-header` is ≤ 120 CSS px high and all 4 section links share one row. _Traces: R-10 · Verify: e2e_
- **UI-AC-15** — **[D2]** Given a viewport ≥ 40rem wide, when `/` is scrolled to `#experience`, then `.site-header` stays at the top of the viewport. _Traces: R-11 · Verify: e2e_
- **UI-AC-16** — **[D2]** Given the sticky header, when I Tab forwards and backwards through `/`, then no focused element is covered by the header. _Traces: R-11 · Verify: e2e_

### Page frame and 404
- **UI-AC-17** — Given `/projects` at 1440×900, when it loads, then the bottom edge of the footer is ≥ 900 px from the top of the page. _Traces: R-12 · Verify: e2e_
- **UI-AC-18** — Given an unknown URL, when requested, then the response is 404 with the site font and colours, exactly 1 `h1`, robots `noindex`, and links to `/` and `/projects`. _Traces: R-13 · Verify: e2e_

### CityMap on narrow screens
- ~~**UI-AC-19** — Given a 360 px viewport, when I tap any visible point of a building, then the browser goes to that building's section, including where a sign board is drawn over it. _Traces: R-14 · Verify: e2e_~~ (retired: 2026-12-31, the city drawing is removed, `redesign.md`)
- ~~**UI-AC-20** — **[D3]** Given a viewport ≤ 40rem wide, when `/` loads, then no sign board is displayed and the place names are still in the HTML. _Traces: R-14 · Verify: e2e_~~ (retired: 2026-12-31, the city drawing is removed, `redesign.md`)

### Text selection, copy and motion
- **UI-AC-21** — **[D1]** Given a site page, when styles compute, then headings, paragraphs and list items have `user-select` other than `none`, and the cursor over them is still `default`. _Traces: R-15 · Verify: e2e_
- **UI-AC-22** — **[D4]** Given the content modules, when scanned, then "PromptShield" appears only in the `formerName` and `formerSlug` fields, and no visitor-facing string mentions monogram tiles or missing logo files. _Traces: R-16 · Verify: unit_
- **UI-AC-23** — **[D5]** Given `prefers-reduced-motion: no-preference` and a browser with cross-document view transitions, when I go from `/` to `/projects`, then a view transition of ≤ 250 ms runs. _Traces: R-17 · Verify: e2e_
- **UI-AC-24** — **[D5]** Given `prefers-reduced-motion: reduce`, when I go from `/` to `/projects`, then no view transition runs. _Traces: R-17 · Verify: e2e_

### Regression
- **UI-AC-25** — Given axe-core at 360 px and 1440 px, when it runs on each sub-page and on the 404 page, then there are 0 violations. _Traces: R-08, R-13 · Verify: e2e_
- **UI-AC-26** — Given a 320 px viewport, when each site page loads, then `document.documentElement.scrollWidth ≤ 320`. _Traces: R-10 · Verify: e2e_

### Edge cases (added 2026-12-30)
- **UI-AC-27** — Given a work item whose name, subtitle and stack entry are each 60 characters with no spaces, when its card renders at 320 px, then `document.documentElement.scrollWidth ≤ 320` and no text is clipped. _Traces: R-03 · Verify: e2e_
- **UI-AC-28** — Given 0 visible work items, when `/` renders, then the empty-state line replaces the carousel in `section#work`, with no link to `/projects` (amended 2026-12-31, `redesign.md`). _Traces: R-09 · Verify: unit_
- **UI-AC-29** — Given JS is disabled, when each sub-page loads, then its nav, `h1`, content and footer are visible and every nav link works. _Traces: R-08 · Verify: e2e_
- **UI-AC-30** — Given a 32 px root font size at 360 px width, when each site page loads, then `scrollWidth ≤ 360` and no nav link is clipped. _Traces: R-10 · Verify: e2e_
- **UI-AC-31** — Given a sub-page, when I follow `/#experience` and then press Back, then the first step shows the Experience `h2` fully inside the viewport and Back returns to the sub-page. _Traces: R-08, R-11 · Verify: e2e_
- **UI-AC-32** — Given print media without background graphics, when any site page is printed, then all text has a contrast of ≥ 4.5:1 against white. _Traces: R-18 · Verify: e2e_
