# Sanitising and project upkeep
Status: Approved (owner, 2026-12-30: "yes")
Prefix: UPK
Traces: `edd-docs/construction/upkeep-review.md` (gaps G-01 to G-14, owner decisions E1 to E4); extends `projects.md` and `docs/ai/PROJECT_HOSTING.md`

A "zone" is a sub-project's own deployment, served at `/play/<slug>`. The "zone check" (`npm run zone:check -- <slug> <url>`) runs before an origin env var is set and again after each zone release. The "upkeep check" (`npm run upkeep`) covers every registry item and prints one line per problem. An AC marked **[En]** holds only if the owner takes the recommended answer; otherwise it is retired.

## Acceptance criteria
### Content and input
- **UPK-AC-01** — Given every string in `src/content`, when scanned, then none has a control, zero-width or bidirectional-override character. _Traces: G-01 · Verify: unit_
- **UPK-AC-02** — Given every string in `src/content`, when scanned, then none contains an HTML tag or an HTML entity. _Traces: G-01 · Verify: unit_
- **UPK-AC-03** — Given every URL in `src/content`, when parsed, then it has no username, password, port, IP address, `localhost` or Vercel preview host (`-git-`). _Traces: G-02 · Verify: unit_
- **UPK-AC-04** — Given `/work/`, `/play/` and `/writing/` followed by `Sluice`, `%2e%2e%2f`, `%3Cscript%3E`, `%00` or 2,000 characters, when requested, then the response is 4xx and its visible text does not repeat the input. _Traces: G-03 · Verify: e2e_
- **UPK-AC-05** — **[E1]** Given `**<img src=x onerror=alert(1)>**` typed in the terminal chat, when the message renders, then it appears as text and no `img` element exists. _Traces: G-04 · Verify: unit_
- **UPK-AC-06** — **[E1]** Given `src/`, when scanned for `dangerouslySetInnerHTML`, then the only use is in `src/lib/json-ld.ts`. _Traces: G-04 · Verify: gate_

### Registry edge cases
- **UPK-AC-07** — Given two registry items with the same `playOriginEnv`, when validated, then the config throws and names both slugs. _Traces: G-05 · Verify: unit_
- **UPK-AC-08** — Given an item with both `caseStudy: true` and `caseStudyUrl`, when validated, then the config throws and names the slug. _Traces: G-05 · Verify: unit_
- **UPK-AC-09** — Given an item with `wasm` or `indexPlay` but no `playOriginEnv`, when validated, then the config throws and names the slug. _Traces: G-05 · Verify: unit_
- **UPK-AC-10** — Given an item that is not live and whose `target` month has passed, when the upkeep check runs, then it reports the slug and month. The build does not fail. _Traces: G-06 · Verify: unit_

### Zone check
- **UPK-AC-11** — Given a zone, when checked, then `<url>/play/<slug>/project.json` returns 200 with a `slug` equal to the registry slug and a `repo` equal to the expected repository; otherwise the check fails. _Traces: G-07 · Verify: gate_
- **UPK-AC-12** — Given a zone, when its entry page, a deep route and every asset they load are requested, then no response has `Set-Cookie` or `Service-Worker-Allowed`. _Traces: G-08 · Verify: gate_
- **UPK-AC-13** — Given a zone opened in a fresh browser context with one example run, when storage is read, then `document.cookie` is empty, 0 service workers are registered, and every new `localStorage`, `sessionStorage` and IndexedDB name starts with `<slug>:`. _Traces: G-08 · Verify: gate_
- **UPK-AC-14** — Given a zone, when it runs one example under the `/play` CSP, then 0 requests go to another host and 0 `securitypolicyviolation` events fire. _Traces: G-09 · Verify: gate_
- **UPK-AC-15** — Given `/play/<slug>` on a preview or production URL of the portfolio, when its headers are read, then there is exactly 1 `Content-Security-Policy`, equal to the registry's zone CSP. _Traces: G-09 · Verify: gate_
- **UPK-AC-16** — Given a zone's files, when scanned, then there are 0 `*.map` files, 0 secrets and 0 matches of the CONT-AC-14 contact patterns. _Traces: G-10 · Verify: gate_

### Upkeep check
- **UPK-AC-17** — Given the registry and case studies, when the upkeep check runs, then it requests every `https://` link and reports each one that does not end in 200 after 2 tries. Hosts that refuse automated requests (403, 429, 999) are listed as "check by hand", not as broken. _Traces: G-11 · Verify: unit_
- **UPK-AC-18** — Given an item whose origin is set, when the upkeep check runs, then the zone checks UPK-AC-11, 12 and 15 run on production and each failure is reported with the rollback step "remove `<ENV>` and redeploy". _Traces: G-12 · Verify: unit_
- **UPK-AC-19** — Given each item's repository, when the upkeep check runs, then it reports critical or high Dependabot alerts, alerts being turned off, and a default branch with no commit for 180 days (not for archived items). _Traces: G-11 · Verify: unit_
- **UPK-AC-20** — Given an item with `repoUrl`, when the upkeep check runs, then it reports the repository if it is not public. _Traces: G-10 · Verify: unit_
- **UPK-AC-21** — Given any check that cannot run (no network, no token, rate limit), when the upkeep check ends, then that check is reported as "not checked" and the exit code is not 0. _Traces: G-11 · Verify: unit_
- **UPK-AC-22** — **[E2]** Given the portfolio repository, when a week passes, then a scheduled GitHub workflow has run the upkeep check with read-only permissions, and a failure notifies the owner. _Traces: G-11 · Verify: gate_

### Retiring a project
- **UPK-AC-23** — **[E3]** Given an item with status `archived`, when its card renders, then it has an "Archived" badge and no "Play" link, even with its origin set. _Traces: G-13 · Verify: unit_
- **UPK-AC-24** — **[E3]** Given an archived item with a case study, when `/play/<slug>` is requested, then the response is a temporary redirect (307) to `/work/<slug>`, which still returns 200. _Traces: G-13 · Verify: e2e_
- **UPK-AC-25** — **[E4]** Given the list of retired deployment URLs, when the upkeep check runs, then it reports each one that still returns 200. _Traces: G-14 · Verify: unit_
