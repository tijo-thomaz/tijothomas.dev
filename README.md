# tijothomas.dev

Personal site of Tijo Thomas: a Next.js 16 (App Router, Turbopack) + React 19 app deployed on Vercel. `/` is the static,
server-rendered home page built from `src/content/`; the interactive terminal lives at `/terminal`, and
`/v2` redirects there (308). See `edd-docs/inception/plan.md`.

## Folder rules

All app code lives under `src/`; the repo root holds only config, docs and these folders:
`src/`, `specs/`, `edd-docs/`, `scripts/`, `e2e/`, `public/`, `docs/` (PLAT-AC-08).

| Folder | Holds | May import |
|--------|-------|------------|
| `src/app/(site)/` | public routes; its own root layout (no terminal CSS, theme or SEO block) | components, content, lib (never terminal) |
| `src/app/(terminal)/` | `/terminal`; root layout, metadata and content of the terminal | terminal, content, lib |
| `src/components/` | site UI | anything except `src/terminal` |
| `src/content/` | site content as typed data | `import type` only |
| `src/lib/` | shared helpers (`site.ts`: `siteUrl`) | anything except `src/terminal` |
| `src/terminal/` | the terminal: window, commands, themes | terminal, lib |

- `@/*` maps to `./src/*` (tsconfig and Vitest), e.g. `@/lib/site`, `@/terminal/commands`.
- `src/components`, `src/content` and `src/lib` never import `src/terminal`; `src/terminal` never
  imports `src/components` or `src/content`; no import cycles (PLAT-AC-09, `check-imports`).
  Nothing reachable from `(site)` imports `src/terminal` (HOME-AC-04).
- The old terminal was moved into `src/terminal/` in one commit and later replaced (`specs/redesign.md`).
  `scripts/rename-exceptions.json` records each replaced file (PLAT-AC-10, `check-renames`).

## Security headers

Static edge headers from `next.config.js` `headers()` (ADR-P1; values in
`edd-docs/inception/threat-model.md` §6). There is no nonce and no per-request code, so `/` stays
prerendered.

- **Baseline, every path** (`/:path*`, including `/terminal` and 404s):
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains` (no preload);
  - `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy`, `X-Frame-Options: DENY`
    and `Cross-Origin-Opener-Policy: same-origin`;
  - a CSP of `frame-ancestors 'none'; object-src 'none'; base-uri 'none'`. It restricts no scripts or
    connections, so the terminal is unchanged.
- **Site CSP** (`/`, `/privacy`, `/projects`, `/work/*`, `/writing/*`, the OG image, the sitemap and robots): a later rule
  overrides the baseline CSP.
  - `script-src 'self' 'unsafe-inline'`: Next's inline RSC data needs `'unsafe-inline'` on a static page.
  - `connect-src`, `img-src` and `font-src` are `'self'`. Vercel Analytics is first-party.
  - `object-src`, `base-uri`, `form-action`, `frame-src` and `frame-ancestors` are `'none'`.
  - `upgrade-insecure-requests`.
  - `'unsafe-eval'` and the analytics debug host are added in development only.
- **`/play/<slug>/*`** (projects platform, threat-model §6.5): a third rule set from
  `src/lib/projects.ts`, added after the others. It sets `X-Robots-Tag: noindex`, and a CSP that depends
  on whether the demo is deployed:
  - **deployed:** `'self'` only, with no inline or eval script and `'wasm-unsafe-eval'` only for
    WebAssembly demos;
  - **not deployed:** the site CSP, because the in-site "Demo coming soon" page is served.
- **Other settings:** `poweredByHeader: false`, and no browser source maps (`CG10_sourcemaps` gate,
  PLAT-AC-26).
- **Tests:** `e2e/headers.spec.ts` and `e2e/csp.spec.ts` read the headers from a production build for each
  route class, because a wrong rule order fails silently.

### Vulnerability remediation timeframes (SEC-13)
- **Critical:** fixed within 7 days of the advisory.
- **High:** within 30 days.
- **Moderate:** at the next release.
- `CG10_audit` blocks a release with any high or critical advisory that has a fix.

## Mini projects (`/play/<slug>`)

`src/content/work.ts` is the project registry. A project with a demo names the env var that holds its
origin (`playOriginEnv: 'SLUICE_ORIGIN'`).
- **Env var set** to a bare `https://<name>.vercel.app` (in Vercel → Settings → Environment Variables,
  then redeploy): `/play/<slug>` is served from that deployment, and the URL stays on tijothomas.dev.
- **Env var unset:** `/play/<slug>` shows "Demo coming soon" and links to the case study.
- **Any other value** fails the build.

Every project follows the rules in `docs/ai/PROJECT_HOSTING.md`: base path, static only, same-origin
assets, no analytics. `/work/promptshield` redirects (308) to `/work/sluice`. The build runs on Node 24
(`engines`), because `next.config.js` loads the TypeScript registry directly.

## Design

Navy page (`#0f1b2d`), orange accent (`#ff7a33`), Familjen Grotesk. Colours are custom properties at the
top of `src/app/(site)/globals.css`; the site stylesheet is plain CSS. Rules are in `specs/redesign.md`.

- **Server first.** Only the files in `scripts/client-islands.json` may be client components, and only `/` may use
  them: `Carousel.tsx` (buttons, arrow keys, position text) and `MessageCheck.tsx` (the Sluice demo).
  Without script, the slides scroll and controls that need script are hidden.
- **Projects carousel** (`WorkSection.tsx`, `slides.tsx`): native scroll snap; never moves by itself.
- **Message check** (`src/lib/message-rules.ts`): three fixed rules in the browser. No request, nothing stored.
- **Experience** (`ExperienceTimeline.tsx`): native `<details name>`, so one job is open at a time and every
  bullet is in the HTML.
- **Recordings** (`public/media/`): 1280x720, at most 8 MB, loaded only when played. The `.vtt` files hold the
  spoken words and are off by default.
- **Requirement counts** on the EDD slide: run `node scripts/spec-status.mjs` after a change to `specs/` or
  to the criterion IDs in tests. The `spec_status` gate fails when they differ.

## Terminal

`/terminal` is `noindex`. Its commands are in `src/terminal/commands.ts`; their text is built on the server from
`src/content` by `src/lib/terminal-content.ts`, so a fact is written once. The four themes keep the
colours of the original terminal (`src/terminal/globals.css`).

## Content

Every fact and line of copy on `/` lives in `src/content/*.ts`, typed by `src/content/types.ts`.
Components render it and add no facts of their own.

The privacy notice at `/privacy` comes from `src/content/privacy.ts`. Each statement cites the
compliance requirement it rests on (`// CMP-xx` in `edd-docs/inception/compliance.md`); CMP references
are allowed only in that file. A test scans the terminal code for every `localStorage` key, so a new
key fails the build until the notice lists it. The terminal header links to `/privacy`.

- Every value cites its row in `edd-docs/questions/` (`1.1-facts.md`, or `2.1-redesign-facts.md` for `// P-xx`): `// F-xx` for a fact, `// C-xx` for
  copy, or `// RQ-xx` for an approved requirement decision. `src/content/facts.test.ts` fails on a
  missing reference, an unknown row, or a row the owner did not confirm (CONT-AC-10).
- Do not add a value without an owner-confirmed row. Owner details not supplied yet (notice period,
  Opteamix bullets) stay `null` or absent, and the page omits them.
- No email address, phone number or WhatsApp link, anywhere (ADR-P5, CONT-AC-15).
- URL fields are `https://` only (CONT-AC-13).

### `SHOW_PLANNED`

Work items and posts with status `planned` are hidden unless `SHOW_PLANNED` is exactly `true` at build
time (`isShowPlanned()` in `src/lib/flags.ts`, CONT-AC-05). `TRUE`, `1` or an unset variable hide them.

## Getting started

```bash
npm ci                 # npm >= 11 (packageManager pins npm@11.21.3; no --legacy-peer-deps needed)
npm run dev            # next dev
```

| Script | What it does |
|--------|--------------|
| `npm run dev` / `build` / `start` | Next.js dev server, production build, production server |
| `npm run lint` | Oxlint (`.oxlintrc.json`) with 0 warnings allowed; `npm run lint:fix` applies safe fixes |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Vitest unit tests (colocated `*.test.ts(x)`); e2e is **not** part of it |
| `npm run test:scripts` | `node:test` checks of the repo and gate scripts (`scripts/*.test.mjs`) |
| `npm run test:e2e` | Playwright (`e2e/`) against `next build && next start` on a free port. Carousel, timeline and terminal also run in Firefox and WebKit |
| `npm run spec` / `cqbp` / `seo:check` | Spec status and owner stamp, local SonarQube check, name-search check |
| `npm run spec:check` | AC traceability gate (see below) |
| `npm run gates -- --unit U-NN` | Runs every quality gate in `gates.yml` and writes evidence |

## Specs and tests

`specs/*.md` hold the numbered acceptance criteria (`<PREFIX>-AC-NN`); rules are in `specs/README.md`.

1. Every test name cites the AC IDs it proves, e.g. `it('HOME-AC-01 renders exactly one h1', …)`.
   Gate scripts print the AC ID in their check names (`PASS PLAT-AC-18 …`).
   `spec:check` counts only those: titles of `test`/`it`/`describe` (incl. `.skip`, `.each` …) in
   test files and `e2e/`, and string literals in other `scripts/**/*.mjs`. Comments never count.
2. `specs/pending.txt` lists ACs whose unit is not built yet, one per line. When a unit lands,
   delete its IDs from that file. What is left is not built or not tested yet.
3. `npm run spec:check` fails, naming the ID, when an AC is neither cited nor pending, when a test
   cites an unknown ID, or when `pending.txt` lists an ID that is already cited or does not exist.

## Quality gates

`gates.yml` (repo root) lists the gates; `scripts/gates.mjs` runs them:

```bash
npm run gates -- --unit U-01                  # all gates; base from edd-docs/construction/U-01/base.txt
npm run gates -- --unit U-01 --base 35521e2 --only CG2_lint,spec
```

- Each unit records its start commit in `edd-docs/construction/<unit>/base.txt` (or pass `--base`).
  CG5 (diff coverage) and CG14 (docs) diff against it; the run fails if it is missing.
- Each gate writes `edd-docs/construction/<unit>/gates/<id>.json` (status, exit code, duration,
  output tail) and `<id>.log`. The run exits 0 only if every **enforced** gate passes.
- Status `blocked` (exit 78) means a required tool is missing, e.g. `gitleaks` for the CG10 secret
  scans. Install it to run those gates; a blocked gate never counts as a pass.
- `lighthouse` is enforced (SEO-AC-10): mobile, median of 3 runs on `/`, with Performance,
  Accessibility, Best Practices and SEO each ≥ 95, CLS ≤ 0.05, LCP ≤ 2.5 s and TBT ≤ 150 ms.
  `lighthouse_projects` and `lighthouse_case_study` apply the same budgets to `/projects` and
  `/work/sluice` (PROJ-AC-15; `--path`; in Git Bash set `MSYS_NO_PATHCONV=1` when running it by hand).
- `third_party` is enforced (PROJ-AC-14): `/projects`, `/work/sluice` and `/play/sluice` answer 200 from
  `next start` and their server HTML loads no script from another host. `use_client` also requires
  those three to be prerendered static.
- `e2e` is enforced: every browser test in Chromium, and the carousel, timeline and terminal in Firefox and WebKit.
- SEO: head tags for `/` come from `profile.seo` (`src/app/(site)/page.tsx` metadata). Also from
  content: `opengraph-image.tsx` (1200×630, bundled font, no network fetch), `src/app/sitemap.ts` and
  `robots.ts`, and the `WebSite` and `ProfilePage` JSON-LD (`specs/name-search.md`). JSON-LD is written only through `src/lib/json-ld.ts`, which
  escapes `<`; it is the one file allowed `dangerouslySetInnerHTML` (PLAT-AC-23).
  `/writing/<slug>` serves one noindex placeholder. `/work/<slug>` serves the case study of each visible
  project with `caseStudy: true` (indexable; content in `src/content/case-studies/<slug>.ts`). Any
  other slug is a 404. The sitemap lists `/`, `/projects` and the case studies, never `/play/`.
- `view-source` is enforced (SEO-AC-09). It fetches `/` from `next start` with no JavaScript and checks
  that every string the page renders from `src/content` is in the server HTML
  (`scripts/lib/content-strings.mjs`, respecting `SHOW_PLANNED`). It names any missing string.
- `lighthouse_terminal` (RED-AC-35) checks the accessibility score of `/terminal`. `media` (RED-AC-24) checks the videos.
  `CG15_cqbp` (RED-AC-34) needs the local SonarQube server and `SONAR_TOKEN`; without them it is blocked.
  `CG16_seo` (NAME-AC-08) runs the name-search check on the local build.
- The `(site)` stylesheet uses `tailwind.site.config.js` (`@config`), whose content globs exclude the
  terminal; the terminal keeps `tailwind.config.js`.
- CG1 runs `node scripts/build-no-env.mjs`: `npm run build` with every `NEXT_PUBLIC_*` and `*SUPABASE*`
  env var removed (PLAT-AC-03). It refuses (exit 2) if `.env`, `.env.local`, `.env.production` or
  `.env.production.local` exists, since Next would load it. The site has no database.
- `CG10_pii_scan` and `CG10_groq` read the build that CG1 just made, so they run after it. A pii-scan
  match is fixed at the source; `scripts/pii-allowlist.json` only lists non-contact numbers, each
  with a reason.
- `use_client` (HOME-AC-03) also reads that build: the public site and everything it imports ship no
  `"use client"` module of ours except `scripts/client-islands.json`, only next, react and @vercel/analytics packages, and `/` is static.
- `literals` (CONT-AC-12): components hold no copy longer than 3 words; put text in `src/content/*.ts`.
  `scripts/literals-allowlist.json` takes exceptions, each with a reason.
- CG1 and the runtime gates build into `.next/`. Do not run them in a checkout where `next dev` is
  running; use a separate git worktree.
- Gate scripts never hard-code source folders: they read them from `scripts/paths.mjs`.
- `node scripts/css-diff.mjs --base <css> --head <css>` compares two Tailwind builds and fails when a
  removed class is still used under `src/` (run the builds in scratch worktrees).

## Linting

Oxlint only (no ESLint). Errors everywhere, including the CG7 limits (complexity 10, 400 lines per
file, 50 per function, 4 params, nesting 3). No warnings either: `npm run lint` runs
with `--max-warnings 0`.
