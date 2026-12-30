# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Spec rule Draft, Published, Built with an owner stamp (`npm run spec`), a local SonarQube check with a target of zero
  (`npm run cqbp`) and a name-search check (`npm run seo:check`).
- Redesign (U-17 to U-20, `specs/redesign.md`):
  - navy and orange design with Familjen Grotesk on every site page, and one header and footer everywhere;
  - a projects carousel: Sluice with a small message check, Zero with two recordings, and EDD with this
    site's own requirement counts;
  - the experience as a timeline that opens one job at a time, with every detail kept;
  - a new terminal with 14 commands, a phone layout, the four original themes and the name in block letters;
  - a 404 page in the site design.
- Name search (`specs/name-search.md`): the title and description start with the name, `WebSite` and `ProfilePage`
  structured data list its spellings, and the `www` and `tijothomas-dev.vercel.app` hosts redirect (308) to
  `https://tijothomas.dev`.
- Gates `media`, `spec_status`, `lighthouse_terminal`, `CG15_cqbp` and `CG16_seo`; browser tests in Firefox and WebKit.
- Projects platform (U-13, U-14, `specs/projects.md`): `src/content/work.ts` is the project registry.
  - `/play/<slug>` is served from the project's own Vercel deployment through a `beforeFiles` rewrite
    when its origin env var is set (`SLUICE_ORIGIN` for Sluice); otherwise an in-site "Demo coming
    soon" page links to the case study. A value that is not a bare `https://` origin fails the build.
  - `/play/*` is `noindex` and gets a same-origin CSP; `'wasm-unsafe-eval'` only for WebAssembly demos.
  - `docs/ai/PROJECT_HOSTING.md`: the contract every mini project follows.
  - `/projects` (U-15): one card per visible project, with "Read the case study" and, once the demo is
    deployed, "Play".
  - `/work/sluice` case study (U-15): Problem, Why it matters (with sources), Architecture (today and the
    planned target, server-rendered SVG diagrams), Evaluation ("Evaluation in progress") and Trade-offs.
    Text from the owner's `docs/ai/sluice/ARCHITECTURE.md` only.
  - The sitemap lists `/projects` and the case studies.
  - Gates (U-16): `third_party` (no script from another host on `/projects`, `/work/sluice`,
    `/play/sluice`), `lighthouse_projects` and `lighthouse_case_study` (PROJ-AC-15); `use_client` now
    requires those pages to be static. `lighthouse.mjs` takes `--path`.
  - Owner checklist for putting Sluice live (`docs/ai/PROJECT_HOSTING.md`).
- Security headers on every response (U-11, ADR-P1): HSTS (two years, `includeSubDomains`, no preload),
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`
  and a baseline CSP that blocks framing, plugins and `<base>`. The site routes get a stricter CSP (scripts,
  styles, images, fonts and connections from the site only; no forms or frames). `/terminal` keeps the
  baseline only. `x-powered-by` is gone.
- Gate `CG10_sourcemaps` (`scripts/check-sourcemaps.mjs`, PLAT-AC-26): no `*.map` file is served (U-11).
- `/privacy`: a static privacy notice from `src/content/privacy.ts`. It covers the controller (contact
  through LinkedIn, no email), Vercel request logs and Web Analytics, Supabase counters and browser
  storage on `/terminal`, the legal basis, processors, retention, rights and complaints. There is a
  "Privacy" link in the site footer. The terminal's privacy modal now drops its inaccurate claims
  ("No IP Tracking", "Data stays in your browser") and links to `/privacy`. The stale "Groq AI" credit
  is removed from the terminal (U-10).
- SEO for `/` (U-09):
  - meta title and description, canonical URL, Open Graph and Twitter card (`summary_large_image`);
  - a 1200×630 share image (`/opengraph-image`);
  - `sitemap.xml` and `robots.txt`;
  - `Person` structured data (LinkedIn and GitHub only; no email or phone);
  - the site favicon.
- `/work/<slug>` and `/writing/<slug>`: one noindex placeholder each, with `TechArticle` JSON-LD on
  writing. Other slugs are 404s (U-09).
- The Lighthouse gate is enforced: ≥ 95 in all four categories (U-09).
- `/`: the isometric CityMap in the hero, ported from the mockup. Its four buildings link to Work,
  Experience, Writing and Contact. Buildings lift and highlight on hover and keyboard focus (150 ms),
  and the car drives in once over 5 s (12 s before the modern-web-guidance pass: WCAG 2.2.2).
  Reduced motion turns the map's animation and transitions off. The
  signposts show the timeline cities from `src/content` (U-08).
- Browser checks for `/`: axe at 360 and 1440 px, a keyboard Tab walk, target sizes, the first
  viewport and horizontal overflow (`@axe-core/playwright` 4.14.0) (U-08).
- `/` now has every section: Selected work (status badges, "Not yet measured" for unmeasured
  metrics, planned items hidden unless `SHOW_PLANNED=true`), the Experience timeline (newest first,
  gap tile), How I work (5 steps) and Writing ("Coming soon" rows, links only with a URL). Every nav
  link now resolves (U-07).
- `/`: the arrow cursor over headings, text, badges and tiles instead of the text-selection I-beam,
  and no text selection on the site pages. Links and buttons show the hand. The terminal is
  unchanged (owner request, U-07).
- `src/lib/visible.ts` and `src/lib/format.ts`: the build-time planned filter, month and range
  formatting, and work badges (U-07).
- The `view-source` gate is enforced, with expected strings taken from `src/content` (SEO-AC-09, U-07).
- `tailwind.site.config.js`: the site stylesheet no longer includes terminal utilities. The minified
  site CSS went from 52,241 to 9,683 bytes, measured before the U-07 section styles were added (U-07).
- `/` is the real home page shell, server-rendered from `src/content/` with no client JS of our own:
  skip link, navigation, hero, highlights, contact (LinkedIn and GitHub only) and footer with a
  "Terminal mode" link. Site CSS tokens follow the mockup (U-06).
- Gates `use_client` (`scripts/check-use-client.mjs`, HOME-AC-03: no `"use client"` module in the site
  or its imports, `/` static) and `literals` (`scripts/check-literals.mjs`, CONT-AC-12: no copy longer
  than 3 words in `src/components`; allow-list `scripts/literals-allowlist.json`) (U-06).
- `src/content/` (`types.ts`, `profile.ts`, `experience.ts`, `work.ts`, `posts.ts`): typed content for `/`,
  the single source of every fact and line of copy. Each value cites its row in the owner facts sheet
  (CONT-AC-10). `Profile` has no email, phone or WhatsApp field (CONT-AC-15) (U-05).
- `src/lib/flags.ts`: `isShowPlanned()` parses `SHOW_PLANNED`; only the exact string `"true"` shows
  planned items (CONT-AC-05) (U-05).
- `scripts/check-unreachable.keep.txt`: modules kept on purpose before a route imports them; each entry
  needs a `# reason` (U-05).
- Gates `CG10_pii_scan` (`scripts/pii-scan.mjs`, CONT-AC-14: no email, `mailto:`, `tel:`, `wa.me` or phone
  number in any served build file; allow-list `scripts/pii-allowlist.json`) and `CG10_groq`
  (`scripts/check-groq.mjs`, TERM-AC-10) (U-04).
- `scripts/build-no-env.mjs`: CG1 builds with no `NEXT_PUBLIC_*` or Supabase env (PLAT-AC-03, U-02).
- `/` is a hello-world page served by its own `(site)` root layout (Inter + Space Grotesk,
  `metadataBase` from `src/lib/site.ts`, zoom enabled) (U-03).
- `/v2` permanently redirects (308) to `/terminal` (TERM-AC-04).
- Gates: `check-imports` in CG9 (PLAT-AC-09, HOME-AC-04), `check-renames` (PLAT-AC-10, exceptions
  in `scripts/rename-exceptions.json`) and `scripts/css-diff.mjs` (R17).
- Quality gate pipeline: `gates.yml` and `npm run gates` (`scripts/gates.mjs`), with per-gate JSON
  evidence under `edd-docs/construction/<unit>/gates/` (U-01).
- `npm run spec:check`: fails on uncited, unknown or stale-pending acceptance criteria (PLAT-AC-19).
- Gate scripts: `check-gitignore` (PLAT-AC-18), CycloneDX SBOM (PLAT-AC-25), lint report, diff
  coverage, docs check, Lighthouse (mobile, median of 3) and view-source (both report-only for now).
- Playwright harness (`npm run test:e2e`) with a smoke test of `/` against a production build.
- `scripts/paths.mjs`: the single list of source folders used by every gate script.

### Fixed
- The terminal's GitHub links, including the CV text, pointed to `github.com/tijo-thomas`; they now
  point to `github.com/tijo-thomaz` (F-68) (U-05 and RCA-01, fixing U-04). A test checks every GitHub
  link in shipped source against F-68.
- This changelog: a text replacement in the U-04 docs commit had pasted the file header into the
  middle of the file (U-05). A test now checks the changelog's structure (RCA-01).
- `pii-scan` (CONT-AC-14): a phone number followed by a dates line, or written with dots, is no longer
  missed; `public/` is scanned too (U-04 review).
- The terminal's LinkedIn and GitHub buttons open with `noopener,noreferrer`; the offline chat reply
  uses the single "turned off" message (U-04 review).
- Gate hardening from the U-05 and U-06 reviews:
  - `check-literals` parses TSX and also scans the `(site)` routes.
  - `check-use-client` allows exact packages only and fails on unresolved imports.
  - Stale `check-unreachable` keep entries fail.
- `/`: the footer focus ring meets 3:1 contrast, and the contact links open in the same tab (U-06 review).

### Changed
- PromptShield is now **Sluice** ("Guardrail gateway for AI agents", formerly PromptShield), status
  "In progress": its old deployments are gone (P-01..P-04). `/work/promptshield` redirects (308) to
  `/work/sluice` (U-13, U-14).
- `/work/<slug>` now serves case studies (indexable) instead of a noindex placeholder; SEO-AC-07
  amended (U-15). The home Sluice card links to its case study.
- `<body>` has `suppressHydrationWarning`, so attributes added by browser extensions (for example
  ColorZilla) no longer show as a hydration error in development.
- `siteUrl` in `src/lib/site.ts` now comes from `profile.siteUrl` (U-05).
- `check-unreachable` no longer treats tests of keep-listed modules as tests of dead code (U-05).
- The terminal no longer shows an email address, phone number or WhatsApp link: `contact`, the resume
  text, `git log` and the chat contact buttons point to LinkedIn and GitHub (U-04, SQ-05). The prompt
  reads `tijo@tijothomas:~$`.
- The chat assistant is turned off: it answers with a fixed "turned off" message and sends no request
  (U-04, SQ-01, ADR-P2).
- `check-renames` requires a later deletion of a moved file to be declared; `check-unreachable` also
  checks imports in `e2e/` specs and `scripts/*.test.mjs` (U-04).
- Upgraded to Next.js 16.4.6 (Turbopack) and React 19.3.1; lucide-react pinned to 0.577.0;
  vitest 3.2.7 with `tinypool` overridden to 2.2.0 for GHSA-5gmw-xhrv-c9v3 / GHSA-85c8-ppgw-ccpr (U-02).
- The Supabase client is created lazily by `getSupabase()`; with no env the terminal and
  `/api/analytics` work and analytics is a no-op instead of a build error or 500 (TERM-AC-06).
- The terminal now renders in its declared font, JetBrains Mono: Next 16 `next/font` emits the
  plain family name, which the terminal's CSS font stack already named. Under Next 14 it fell
  back to Consolas.
- App code moved under `src/` (U-03): the terminal and every module it uses now live, unchanged,
  in `src/terminal/` and are served at `/terminal` (noindex, follow; canonical `/terminal`).
  `@/*` maps to `./src/*`. The VersionSelector v1 entry points to `/terminal`.
- Tailwind `content` and Vitest `include` list only `src/` globs; the temporary U-00 globs are gone.
- The Oxlint `legacy-terminal` override is exactly `src/terminal/**`.
- Linting moved from ESLint (`next lint`) to Oxlint 1.95.0 with the CG7 complexity limits as errors
  (PLAT-AC-14, PLAT-AC-16). Lint now takes under 1 s.

### Removed
- The city drawing, the old terminal with its chat, sounds, zoom, version selector and visitor counters,
  `/api/analytics`, and the packages `@supabase/supabase-js`, `class-variance-authority`, `clsx`, `lucide-react`,
  `tailwind-merge` and `tailwind-scrollbar` (U-18, U-19).
- `/api/chat` and its Groq handler, the terminal `http` client, the hidden SEO block in the terminal
  layout and the Groq, service-role and rate-limit entries in `.env.example` (U-04).
- `@next/bundle-analyzer`, the `analyze` script and the unused `images` config (U-02).
- `.eslintrc.json`, `eslint` and `eslint-config-next` (PLAT-AC-15).
- Storybook, dead code and `/v2`-only modules (U-00).
