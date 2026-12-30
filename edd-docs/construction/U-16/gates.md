# U-15 + U-16 /projects, /work/sluice case study, projects gates: gate record

- **Date:** 2026-11-26 · **Branch:** `projects-platform` · **Base:** `b1f1989` (U-14 gate record)
- **Commits:** U-15 `959cbfd` (red), `311f0a9` (feat), `010bb5f` (review fixes); `848dfe4`
  (`suppressHydrationWarning` on `<body>`); U-16 `abcf45e` (red), `d32383a` (feat), `a8091ca` (review fixes)
- **Reviews:**
  - `../U-15/review.md`: changes-requested (0 blockers, 1 major, 7 minors, 4 nits). The major and
    minors 2–7 were fixed in `010bb5f`. Minor 8 (no link to `/projects`) and the `/projects`
    description are owner decisions.
  - `review.md` (U-16): changes-requested (0 blockers, 1 major, 5 minors, 4 nits). The major and all
    minors were fixed in `a8091ca`. Nit "`848dfe4` has no test" was not taken: the flag is a React
    dev-only behaviour with no DOM output to assert.
- All runs below were in a scratch worktree, after `npm ci`, with no env vars set.

## Run 1 at `d32383a`: `node scripts/gates.mjs --unit U-16 --base b1f1989`
- **25 of 27 enforced gates passed.** The two that failed:
  - **`lighthouse` (`/`):** TBT median 163 ms (runs: 117, 203, 163).
  - **`lighthouse_case_study`:** one of the 3 runs crashed in Lighthouse (`NO_NAVSTART`) and the
    gate counted it as a 0 score.
- **Cause:** the e2e suite was running in the main checkout at the same time, competing for CPU.

## Lighthouse re-runs at `d32383a` (nothing else running; background load 24–32% CPU)
| Gate | Page | Perf | A11y | BP | SEO | LCP | TBT median (runs) | Result |
|---|---|---|---|---|---|---|---|---|
| `lighthouse` | `/` | 96 | 100 | 96 | 100 | 940 ms | 233 ms (178, 233, 324) | FAIL |
| `lighthouse_projects` | `/projects` | 99 | 100 | 96 | 100 | 786 ms | 148 ms (221, 148, 99) | PASS |
| `lighthouse_case_study` | `/work/sluice` | 99 | 100 | 96 | 100 | 785 ms | 145 ms (120, 164, 145) | PASS |
| `lighthouse` (again) | `/` | 99 | 100 | 96 | 100 | 925 ms | 112 ms (113, 112, 90) | PASS |

CLS is 0 on every run. The evidence in `gates/lighthouse/` holds the last run of each gate.

**Is the `/` failure a regression?** No:
- `/` ships the same JavaScript at `b1f1989` and `d32383a`: 7 scripts, 573,008 bytes. Its HTML grew
  by 301 bytes (the new card link).
- The unchanged `b1f1989` build, measured the same day on the same machine, gave TBT 179, 120 and
  150 ms (median 150, exactly at the limit). In U-14 it measured 126 ms.
- So on this machine TBT moves by about ±80 ms between runs, whatever the code.
- **Risk:** the TBT margin is thin on all three pages (U-16 review nit). A CI runner or a quieter
  machine would give steadier numbers.

## Run 2 at `a8091ca`: the review fixes, every gate except the three Lighthouse gates
**All 24 PASS**, including CG1_build, use_client, CG2_lint, CG4_tests, CG5_coverage, CG7_complexity,
CG14_docs, spec, view-source and third_party. Lighthouse was not re-run: `a8091ca` changes only gate
scripts, tests and docs, and the app build is byte-identical.

## Other checks (main checkout, `a8091ca`)
- **e2e:** 82 passed, 0 failed (`PW_CHANNEL=chrome`). This includes the runtime script-host check on
  `/projects`, `/work/sluice` and `/play/sluice`.
- **Unit and script tests:** vitest 442/442 and node tests 266/266.
- **spec:check:** 0 pending; every PROJ AC is cited.
- **Console:** a clean Chrome on the owner's `next dev` showed 0 console errors on `/`, `/projects`,
  `/work/sluice`, `/play/sluice` and `/privacy`. The two dev-overlay errors came from the ColorZilla
  extension (`cz-shortcut-listen` on `<body>`).

## Open for the owner
- The headers on a proxied zone response (threat-model §6.5): step 6 of the owner checklist in
  `docs/ai/PROJECT_HOSTING.md`, on the first preview with `SLUICE_ORIGIN` set.
- P-05/P-06 (new Sluice summary and stack text), the `promptshield.vercel.app` terminal link, a
  link to `/projects`, and the `/projects` meta description.
