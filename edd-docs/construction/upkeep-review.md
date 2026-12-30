# Sanitising and sub-project upkeep: review

- **Date:** 2026-12-30 · **Requested by:** owner ("add edge cases we need to sanitize the portfolio and sub projects as well needs to be maintained")
- **Output:** `specs/project-upkeep.md` (Approved 2026-12-30, 25 ACs) and UI-AC-27 to 32 in `specs/ui-refresh.md`. No source code was changed.
- **Method:** read the registry, rewrite, CSP, JSON-LD and content code, their test titles, threat model §6.5 and `docs/ai/PROJECT_HOSTING.md`; made read-only requests to the old demo, the source links and the Sluice repository.

## Main risk
A demo at `/play/<slug>` runs as tijothomas.dev, so it shares cookies, browser storage and service workers with the portfolio. The rules in `PROJECT_HOSTING.md` cover most of this, but only as text: nothing checks them.

## Already covered (not repeated in the new spec)
Slug format and uniqueness, bare `https://<name>.vercel.app` origins, `noindex`, the zone CSP, `<` escaping in JSON-LD, `https://`-only links, no email or phone in the build, a case study for every item that claims one, and 404 for unknown slugs.

## Gaps
| # | Gap | Evidence |
|---|---|---|
| G-01 | Pasted text can carry invisible characters, HTML or entities | Content tests check placeholders, contact details and URL schemes only |
| G-02 | A link with credentials, a port or a preview host passes validation | CONT-AC-13 checks the scheme only |
| G-03 | Malformed and very long route input is untested | One e2e test, for an unknown `/play` slug |
| G-04 | The terminal chat puts typed text into raw HTML | `ChatMessages.tsx:73`, known as T-20. It affects only the person typing; I found no way to trigger it from a link |
| G-05 | Conflicting registry fields are accepted | `registryProblems` checks slugs and env names only |
| G-06 | A target month can pass unnoticed | `fde-cloud-spine` and `fde-mcp-gateway` both say 2026-12. They are hidden while `SHOW_PLANNED` is off |
| G-07 | A wrong but valid origin would show someone else's site under your domain | `sluice.vercel.app` already serves a Next.js site titled "Sluice". It does not look like yours: your demo is not deployed yet and is planned as a Vite app |
| G-08 | A demo could set cookies, register a service worker or overwrite the terminal's storage | Same origin; threat model §6.5 accepts the storage part |
| G-09 | Header behaviour through the Vercel rewrite is still unverified | Threat model §6.5, "Not yet verified" |
| G-10 | Nothing checks a sub-project for secrets or source maps, or that a linked repository is public | The Sluice repository is private today. Scan its full history before making it public |
| G-11 | Nothing runs on a schedule: links, dependencies and stale repositories go unnoticed | No `.github` folder in the portfolio |
| G-12 | If a zone goes down, visitors see its error. The "Demo coming soon" page appears only when the env var is unset | `playRewrites` is fixed at build time |
| G-13 | There is no way to retire a project | `WorkStatus` is `live`, `in-progress` or `planned` |
| G-14 | The old PromptShield demo is still online, although the project brief says it is gone | See below |

R-18 (used by UI-AC-32): the "How I work" section and the footer use white and light text on a dark background. Browsers drop backgrounds when printing by default, so that text would be nearly invisible on paper. Found by reading the CSS; not printed.

## Old PromptShield deployment (G-14)
- `https://promptshield.vercel.app` returns 200 with the title "PromptShield - AI Security Testing Platform personal POC".
- `keep-render-alive.yml` in the Sluice repository is set to ping the Render backend every 14 minutes. It still runs; the last run I saw was 2026-12-30 16:33 UTC. It always reports success, because a failed ping only prints a message.
- The health URL it pings answered `{"detail":"Not Found"}` today.
- This breaks contract rule 2 ("no keep-alive jobs"). I changed nothing there.

## Owner decisions (answered 2026-12-30: "yes" to every recommended answer)
- **E1: terminal chat fix.** You put the terminal out of scope earlier.
  - (a) **Recommended:** make this one-file exception, because "sanitise the portfolio" includes it.
  - (b) Leave it. UPK-AC-05 and 06 are retired; T-20 stays deferred.
- **E2: weekly check.**
  - (a) **Recommended:** a scheduled GitHub workflow in the portfolio repository. It needs a read-only token for the private Sluice repository.
  - (b) Run `npm run upkeep` by hand. UPK-AC-22 is retired.
- **E3: `archived` status.**
  - (a) **Recommended:** add it, so finished projects keep their case study.
  - (b) Delete retired projects from the registry. UPK-AC-23 and 24 are retired.
- **E4: old PromptShield deployment.**
  - (a) **Recommended:** take down the Vercel and Render projects and disable the keep-alive workflow. These are your account actions.
  - (b) Keep it online. UPK-AC-25 is retired.

## Still to do in the units
- **PROJ and HOME specs:** `archived` adds a status to HOME-AC-13 and PROJ-AC-05, which need an amendment and re-approval.
- **`PROJECT_HOSTING.md`:** add `project.json`, the `<slug>:` storage prefix, no service workers, and the zone check before setting an env var.

## Suggested units
| Unit | Covers | ACs |
|---|---|---|
| U-20 Content, input and registry checks | G-01 to G-06 | UPK-AC-01 to 10 |
| U-21 Zone check | G-07 to G-10 | UPK-AC-11 to 16 |
| U-22 Upkeep check and retiring | G-06, G-10 to G-14 | UPK-AC-17 to 25 |

U-21 must be done before `SLUICE_ORIGIN` is set for the first time. UI-AC-27, 28 and 32 join U-17; UI-AC-29 to 31 join U-18.
