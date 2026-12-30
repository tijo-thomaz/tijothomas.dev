# Modern Web Guidance pass 2: UI review for the refresh

- **Date:** 2026-12-30 · **Requested by:** owner ("use the modern web guidance to review the ui and create spec for the updating of this portfolio")
- **Scope:** the public site on branch `projects-platform` (`b42da8e`). The terminal is out of scope, as in pass 1 (`mwg-pass.md`).
- **Output:** `specs/ui-refresh.md` (Approved 2026-12-30, 26 ACs; UI-AC-27 to 32 were added later the same day, see `upkeep-review.md`). No source code was changed.
- **Not live yet:** `/projects` and `/work/sluice` return 404 on tijothomas.dev. Findings about them apply to this branch only.

## Method
1. `legacy-scan src`: 1 finding, `ExperienceTimeline.tsx:57`, the same `toSorted()` item that pass 1 dropped.
2. The existing production build, rendered in Chromium at 1440 px and 360 px: `/`, `/projects`, `/work/sluice`, `/play/sluice`, `/privacy` and an unknown URL. The build is from 2026-11-26 15:25, before the last two commits; it was not rebuilt.
3. Computed styles, line lengths, target sizes and reflow measured by script.
4. Guides read: `navbar`, `card`, `scrollspy`, `state-aware-sticky-headers`, `cross-document-transitions`, `improve-next-page-load-performance`, `typography`, `browser-ui-theming`, and parts of `dark-mode` and `accessibility`.

Not done: Firefox, Safari, a screen reader, and a new Lighthouse run.

## Findings
P1 = visible defect. P2 = usability gap. P3 = polish.

| # | P | Finding | Evidence | Fix |
|---|---|---|---|---|
| R-01 | P1 | Case-study lists have no bullets or numbers. The diagram numbers its steps, but the list that explains them does not | `list-style-type: none` on `.case-bullets` and `.case-steps`: the Tailwind reset removes markers and `globals.css` never restores them | Set `disc` and `decimal`; use `padding-inline-start` |
| R-02 | P1 | The `h4` "The tool gateway" looks like body text | Weight 400, Inter. The heading rule covers `h1` to `h3` only | Add `h4` to the rule |
| R-03 | P1 | Lines are too long at 1440 px. `typography`: at most 80 characters | Work card summary 152, case-study paragraphs 140, bullets 139, `dd` 134, experience bullets 117 | Cap the text elements with `max-inline-size` in `ch`, not the cards |
| R-04 | P1 | Text links are not underlined. "Read the case study" looks like a bold label | `text-decoration-line: none` on work, contact, footer and source links | Underline text links; keep nav links and buttons as they are |
| R-05 | P3 | Small targets with a mouse. `accessibility`: at least 24×24 px. The WCAG spacing exception may apply | Work links 23 px, footer links 21 px, source links 20 px | `min-block-size: 1.5rem` |
| R-06 | P2 | Every card's link has the same accessible name (`card` guide) | "Read the case study" on each card | Add the project name as visually hidden text |
| R-07 | P2 | The card border reacts to hover, but clicking the card does nothing | `.work-card:hover` with no link on the card | Link the title and stretch it with `::after`; keep "Play" above it |
| R-08 | P2 | Sub-pages have no navigation. The brand name is the only way back, and nothing suggests it is a link | 0 `nav` elements on `/projects`, `/work/sluice` and `/privacy` | Reuse `Nav` with `/#…` links, plus the skip link |
| R-09 | P1 | No page links to `/projects`, although the sitemap lists it | 0 links to `/projects` on any page checked | Link it from the Work section and from case studies |
| R-10 | P2 | The mobile header is tall: brand plus two rows of links | 166 px of a 740 px screen | Tighter padding so 4 links fit one row. No menu button or script needed |
| R-11 | P2 | No navigation after the first screen on a long page | `/` is 4,845 px high at 1440 px and 8,407 px at 360 px | Sticky header from 40rem up, with `scroll-padding-block-start` (**D2**) |
| R-12 | P1 | White space below the footer on short pages | `/projects` footer ends at 636 px of 900 px | `min-block-size: 100dvh` column on `body`; `main` grows |
| R-13 | P1 | The 404 page is the framework default: no brand and no links | 0 links, no site CSS | Add a branded 404 page |
| R-14 | P1 | At 360 px the sign boards cover the Work building and the bottom of its label. They are outside the link, so they also take its taps | Work label ends at y=370, the board starts at y=363 | `pointer-events: none` on the boards; hide them on narrow screens (**D3**) |
| R-15 | P2 | Nobody can copy text. `browser-ui-theming`: don't apply `user-select: none` to content; it breaks copying, translation tools and assistive "read from here" | `user-select: none` on `body` | **D1** |
| R-16 | P2 | Two strings are out of date or internal: a post subtitle still says "PromptShield", and the Experience intro explains missing logo files to visitors | `src/content/posts.ts`, `src/content/profile.ts` | **D4** |
| R-17 | P3 | Page changes are a hard cut | No `@view-transition` rule | A short cross-fade in CSS only (**D5**) |

Already good: no horizontal overflow at 320 px on the five pages measured, none on `/` with WCAG text spacing, static HTML with no client components, logical source order, reduced-motion and forced-colours rules.

## Owner decisions (answered 2026-12-30: "yes" to every recommended answer)
- **D1: text selection.** You asked for no selection in U-07. The guide advises against it, and recruiters may want to copy your title, stack or a role.
  - (a) **Recommended:** allow selection and keep the arrow cursor. Changes the U-07 test in `e2e/cursor.spec.ts`.
  - (b) Keep selection off. UI-AC-21 is retired.
- **D2: sticky header.**
  - (a) **Recommended:** sticky from 40rem up; not on phones, where it would use too much of the screen.
  - (b) Not sticky. UI-AC-15 and UI-AC-16 are retired.
- **D3: sign boards on phones.** You chose to enlarge them in U-08 (choice c). At that size they cover the Work building.
  - (a) **Recommended:** hide the boards at 40rem and below. The enlarged building labels stay, and the places are still in the timeline.
  - (b) Keep them and only let taps through. UI-AC-20 is retired; the overlap stays.
- **D4: copy.** Both values need a row in the facts sheet, so the wording is yours. Suggested:
  - Post subtitle: "Measuring Sluice against 100 test prompts".
  - Experience intro: "Nine years, newest first."
- **D5: page transitions.**
  - (a) **Recommended:** a cross-fade of ≤ 250 ms. Firefox keeps the normal page change.
  - (b) None. UI-AC-23 and UI-AC-24 are retired.

## Approved specs this touches
The owner approved these changes on 2026-12-30. PROJ-AC-10 and HOME-AC-13 are amended; the code and tests follow in U-17 and U-19.
- **PROJ-AC-10 and HOME-AC-13:** the card title becomes a second link to the case study.
- **U-08 owner choice (c)** (not an AC): superseded if D3 is (a).
- **U-07 owner request** (not an AC): superseded in part if D1 is (a).

Existing tests that look up the link by the exact name "Read the case study" need updating for UI-AC-07: `src/app/(site)/projects/projects.test.tsx` and `src/components/WorkSection.test.tsx`.

## Considered and left out
- **Dark mode:** you decided "light only for now" in pass 1 (D2). Not reopened.
- **Active-section highlight (`scrollspy`):** the native CSS works only in Chrome and Edge, and the guide requires a script for `aria-current`. That works against the no-client-code rule (HOME-AC-03) for a small gain.
- **Prefetching (`improve-next-page-load-performance`):** pages are small and static. If added later, exclude `/terminal` and `/play/*`.
- **Mobile menu popover (`navbar`):** 4 links fit one row, so a hidden menu would only add a tap.
- **Shared card rows (`subgrid`):** only one card is visible today. Revisit when planned items ship.

## Suggested units
| Unit | Covers | ACs |
|---|---|---|
| U-17 Reading and link fixes | R-01 to R-07, R-15, R-16 | UI-AC-01 to 09, 21, 22 |
| U-18 Page frame | R-08 to R-13 | UI-AC-10 to 18, 25, 26 |
| U-19 Map and transitions | R-14, R-17 | UI-AC-19, 20, 23, 24 |

U-17 has no dependency on the others. In U-18, the 404 page needs a short check first: the app has two root layouts, so a site-wide 404 probably needs Next's `globalNotFound` option, which is off by default in the installed version.
