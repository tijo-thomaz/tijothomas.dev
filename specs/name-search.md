# Name search
Status: Published
Published: 2026-12-30 by Tijo Thomas, "approved" (sha256:d59eafe37a968286)
Prefix: NAME
Traces: owner request, 2026-12-31 (first page for "tijothomas" and "tijo thomas"); `edd-docs/operations/seo.md` (baseline)

A position in Google cannot be promised, so no criterion claims one. These criteria cover what the site controls. The owner's own steps are in `edd-docs/operations/seo.md`.

## Changes to other specs (applied in the first build commit)
- `seo.md` SEO-AC-01: the description of `/` also contains the owner's name.
- `seo.md` SEO-AC-06: retired, replaced by NAME-AC-02 to NAME-AC-04. The escaping rule for `<` moves to NAME-AC-05.

## Acceptance criteria
- **NAME-AC-01** — Given `/`, when its HTML is read, then the title starts with "Tijo Thomas" and the description contains "Tijo Thomas". _Traces: owner request · Verify: unit_
- **NAME-AC-02** — Given `/`, when its JSON-LD is parsed, then a `WebSite` block has `name` "Tijo Thomas", `url` `https://tijothomas.dev/` and `alternateName` ["tijothomas", "tijothomas.dev"]. _Traces: owner request · Verify: unit_
- **NAME-AC-03** — Given `/`, when its JSON-LD is parsed, then a `ProfilePage` block has a `mainEntity` of type `Person` with `name` "Tijo Thomas", `alternateName` "tijothomas", and `jobTitle`, `url`, `knowsAbout` and `sameAs` from `profile.ts`. _Traces: owner request · Verify: unit_
- **NAME-AC-04** — Given any page except `/`, when its JSON-LD is parsed, then it has no `WebSite` block. _Traces: owner request · Verify: unit_
- **NAME-AC-05** — Given content with a `<`, when it is written as JSON-LD, then the raw block contains no `<`. _Traces: SEC-09 · Verify: unit_
- **NAME-AC-06** — Given a request to any path on `www.tijothomas.dev` or `tijothomas-dev.vercel.app`, when the server answers, then the status is 308 and `location` is the same path on `https://tijothomas.dev`. _Traces: owner request · Verify: e2e_
- **NAME-AC-07** — Given a request on a Vercel preview address or on `localhost`, when the server answers, then no redirect to `https://tijothomas.dev` happens. _Traces: owner request · Verify: e2e_
- **NAME-AC-08** — Given a production build, when `npm run seo:check` runs against it, then 0 checks print FAIL. _Traces: owner request · Verify: gate_

## Open questions
- none
