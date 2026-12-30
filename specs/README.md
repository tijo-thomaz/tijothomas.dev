# specs/

These files are the canonical, testable requirements for this repo. Rationale, NFR reasoning and history live in `edd-docs/` (`edd-docs/inception/prd.md`). Code and tests follow `specs/`.

## Rules
1. **One file per feature:** `specs/<feature>.md`, kebab-case, e.g. `home.md`.
2. **Header:** each file starts with these lines:
   ```
   # <Feature name>
   Status: Draft | Published | Built
   Prefix: <PREFIX>
   Traces: <FR/US IDs from edd-docs/inception>
   ```
   - **Draft:** being written. No feature code yet.
   - **Published:** the owner approved this text. Only the owner publishes: `npm run spec -- publish specs/<feature>.md --by "<owner>" --quote "<their words>"` stamps the date, the words and a hash. An edit after that fails the check until the file goes back to `Draft` (`npm run spec -- draft <file>`) and is published again.
   - **Built:** every AC has a test and the gate record exists: `npm run spec -- built <file> --evidence <gate record>`.
   - `Approved` is the older name for Published. Files approved before 2026-12-31 keep it until their next change.
3. **Numbered ACs:** `<PREFIX>-AC-NN`, two digits, never reused or renumbered. Retire an AC by striking it through and adding `(retired: <reason>)`. Never delete the line.
4. **Gherkin-light:** one bullet per AC, in the form *Given … when … then …*, with one observable outcome. Use numbers instead of adjectives ("≤ 0.05", not "low").
5. **Trace and verify tag:** each AC ends with `_Traces: FR-xxx, US-xx · Verify: unit | e2e | gate_`.
   - `unit`: Vitest + Testing Library, colocated `*.test.ts(x)`.
   - `e2e`: Playwright against `next build && next start`.
   - `gate`: a script in the gate pipeline (Lighthouse, view-source, import graph, `npm ls`, …). It prints the AC ID in its check name.
6. **Tests cite ACs:** every test name contains the AC ID(s) it proves, e.g.
   `it('HOME-AC-01 renders exactly one h1', …)` or `test('TERM-AC-03 /v2 redirects to /terminal', …)`.
   A test may cite several ACs.
7. **Coverage gate:** `npm run spec:check` fails when:
   - any AC in `specs/*.md` (not retired) has no citing test or gate check, or
   - any test cites an AC ID that does not exist.
8. **Keep it short:** no rationale or design in specs. If you need more than one line, the AC is too big; split it.

## Index
| File | Prefix | Feature |
|------|--------|---------|
| `home.md` | HOME | The `/` page: sections, CityMap, a11y, motion, responsive; `/privacy` page |
| `content.md` | CONT | Content rules: facts, metric null, `SHOW_PLANNED`, placeholders, no contact PII (build scan) |
| `seo.md` | SEO | Metadata, OG, sitemap, robots, JSON-LD, crawlability, Lighthouse |
| `terminal-route.md` | TERM | `/terminal`, `/v2` redirect, version selector, chat disabled, terminal PII strip |
| `projects.md` | PROJ | Projects platform: registry, `/play/<slug>` rewrites and fallback, `/projects`, `/work/sluice` case study (Approved 2026-11-26) |
| `platform.md` | PLAT | Next 16, Oxlint, folder structure, dead code, Storybook removal, test/build config, spec gate, security headers, supply chain |
| `ui-refresh.md` | UI | UI refresh: case-study reading, links and cards, shared header, 404, CityMap on phones (Approved 2026-12-30) |
| `project-upkeep.md` | UPK | Sanitising content and input, registry edge cases, sub-project checks and upkeep (Approved 2026-12-30) |
| `name-search.md` | NAME | Search for the owner's name: structured data, one address (Published 2026-12-31) |
| `redesign.md` | RED | Navy and orange home page, new terminal, Zero recordings, code quality at zero (Published 2026-12-31) |

Paths (amended 2026-11-24): app code lives under `src/` (`src/app`, `src/components`, `src/content`, `src/lib`, `src/terminal`), and `@/*` maps to `./src/*`. `specs/`, `scripts/`, `e2e/`, `edd-docs/`, `public/` and `docs/` stay at the repo root. AC IDs did not change.

Amended after PG3 (2026-11-23): 93 ACs (HOME 28, CONT 15, SEO 11, TERM 12, PLAT 27).
