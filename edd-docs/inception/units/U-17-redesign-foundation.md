# U-17 to U-20: redesign
Depends on: `specs/name-search.md` and `specs/redesign.md` being **Published**. Order: U-17, U-18, U-19, U-20.
Flags: hot-path: `/` (Lighthouse) · critical: no · ai: no

| Unit | Scope | Criteria |
|------|-------|----------|
| U-17 Search and foundation | Changes to other specs, name search, colours, font, page frame, sub-pages | NAME-AC-01 to 08; RED-AC-01, 02, 04, 05 |
| U-18 Home | Carousel, slides, recordings, timeline; the city drawing is deleted | RED-AC-03, 06 to 24 |
| U-19 Terminal | New terminal on the original themes; old terminal code is deleted | RED-AC-25 to 33 |
| U-20 Quality and release check | SonarQube at zero, Lighthouse, three browsers, docs, independent review | RED-AC-34 to 37 |

## Definition of Done (each unit)
Tests that carry the criterion IDs are written first; `npm run gates` is green; the IDs are removed from `specs/pending.txt`; the review has no open blocker or major finding; README and CHANGELOG are updated; `## Patterns used` is filled in below.

## Patterns used
Filled in during the build.
