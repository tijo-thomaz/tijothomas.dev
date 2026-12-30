# Project hosting contract: mini projects under tijothomas.dev/play/<slug>

Every mini project keeps its own repo and its own Vercel project (free tier, no custom domain).
Visitors only ever see `https://tijothomas.dev/...` URLs: the portfolio serves `/play/<slug>` from
the project's deployment through a Next.js multi-zone rewrite. This file is the contract each
project follows. Specs: `specs/projects.md` (PROJ-AC-01..16).

## How the portfolio side works
- **Registry:** `src/content/work.ts`. A project with a demo sets `playOriginEnv` (for example
  `'SLUICE_ORIGIN'`), plus `wasm: true` if it runs WebAssembly. Every value cites a fact row in
  `edd-docs/questions/2.0-projects-facts.md`.
- **Env var set** (Vercel → portfolio project → Settings → Environment Variables), e.g.
  `SLUICE_ORIGIN=https://sluice-xyz.vercel.app`: `/play/sluice` and `/play/sluice/*` are rewritten
  to `https://sluice-xyz.vercel.app/play/sluice/*` (`beforeFiles`, so they win over the in-site page).
- **Env var unset:** `/play/<slug>` is the in-site "Demo coming soon" page with a link to the case
  study (and the repo, once it is public). Never a broken link.
- **Bad value** (not a bare `https://<name>.vercel.app` origin): the portfolio build fails and names
  the env var. Use the project's **production** domain (Vercel → project → Domains), not a
  per-deployment URL: those sit behind Vercel's login. Env changes take effect on the next portfolio
  deployment (redeploy after setting the var).
- **No trailing slash.** The portfolio redirects `/play/<slug>/` to `/play/<slug>` (308) before any
  rewrite, so the demo's entry URL is `/play/<slug>`. Deep paths (`/play/<slug>/assets/x.js`) are
  proxied as they are.
- **Links** from the portfolio to a demo are plain `<a href="/play/<slug>">`, never `next/link`:
  client-side navigation would not leave the portfolio's app.

## The contract (every mini project)
1. **Base path `/play/<slug>/`, static Vite build.** Every route and asset lives under it, including
   a direct reload of a deep route. Next.js zones are not supported: the zone CSP below blocks the
   inline scripts Next needs.
   - `vite.config.ts`: `base: '/play/<slug>/'` and `build.outDir: 'dist/play/<slug>'`, so the files
     really sit under that path on the zone's deployment (Vercel output directory: `dist`).
   - `vercel.json` on the zone: `{ "trailingSlash": false, "rewrites": [
     { "source": "/play/<slug>", "destination": "/play/<slug>/index.html" },
     { "source": "/play/<slug>/((?!assets/).*)", "destination": "/play/<slug>/index.html" } ] }`.
     This serves the entry without a slash (no redirect loop with the portfolio) and sends every
     deep route to the SPA. Never add a redirect that appends a slash.
2. **Static or client-side only.** No server code, no secrets, no API keys, no paid APIs, no
   keep-alive jobs. Anything a visitor's browser can download is public.
3. **Same origin only.** The portfolio sends this CSP on `/play/<slug>/*`: scripts, styles, images,
   fonts, workers and connections from `'self'` only; `'wasm-unsafe-eval'` only when the registry
   item has `wasm: true`; no inline or eval script; no frames; `frame-ancestors 'none'`. Bundle
   everything; load nothing from another host (no CDN fonts or scripts).
4. **Send no CSP of your own** (or one at least as permissive): browsers enforce both policies.
5. **Header link** "← tijothomas.dev" to `https://tijothomas.dev/` and, when it exists, a link to
   the case study `/work/<slug>`.
6. **Same favicon** as the portfolio (`public/favicon.svg` from the portfolio repo, copied into the project).
7. **No analytics, cookies or trackers of your own.** Local browser storage (e.g. IndexedDB) only
   for the visitor's own data, with a "Clear" control; nothing leaves the browser.
8. **`noindex` by default.** The portfolio adds `X-Robots-Tag: noindex` on `/play/<slug>/*`. Only a
   project that ships its own title, description and canonical may set `indexPlay: true`.
9. **No invented numbers.** Any metric shown comes from the project's own eval report, with its date.

## Adding a new project (checklist)
1. Add the fact rows (P-xx) and the registry item in `src/content/work.ts` (`slug`, `playOriginEnv`,
   `wasm` if needed, `caseStudy` once `/work/<slug>` exists).
2. Deploy the project as its own Vercel project with the base path above; check
   `https://<project>.vercel.app/play/<slug>` loads, including a deep-route reload.
3. Set `<NAME>_ORIGIN=https://<project>.vercel.app` on the portfolio's Vercel project (Production
   and Preview), redeploy, then check `https://tijothomas.dev/play/<slug>` and
   `curl -I https://tijothomas.dev/play/<slug>`: it must show the portfolio's `X-Robots-Tag: noindex`
   and the zone CSP (one `Content-Security-Policy` header).

## Owner checklist: putting Sluice live at /play/sluice (U-16)
Until step 7 is done, `/play/sluice` on tijothomas.dev stays the "Demo coming soon" page and no card
shows "Play". The headers are checked on a **preview** first (threat-model §6.5): if Vercel did not
apply the portfolio's CSP to the proxied demo, demo code would run on tijothomas.dev unrestricted.

**Before you start:**
- The `projects-platform` branch is merged and live on tijothomas.dev (it adds the `/play` rewrite,
  its CSP and the fallback page). Until then the env var does nothing.
- The Sluice repo meets the contract above, not only `docs/ai/sluice/SLUICE_DEPLOY_PROMPT.md`. That
  prompt does not cover contract rule 1: give the Sluice session this file too, so it sets Vite
  `build.outDir: 'dist/play/sluice'` and adds the `vercel.json` with `trailingSlash: false`. The demo's
  entry URL is `/play/sluice`, without the trailing slash the prompt shows.
- The Sluice build passes locally.

1. **Create the Sluice Vercel project.** Vercel → Add New → Project → import the Sluice GitHub repo
   (it is private, P-07; Vercel's Hobby plan can import private repos from your own account).
   Root directory: the folder that holds the Vite app (`web/` in the deploy prompt). Output
   directory: `dist`. Build command: the one the Sluice repo's README names (it must also build the
   WebAssembly file). Add no environment variables: the demo has no secrets.
2. **Keep the production domain public.** Settings → Deployment Protection: protection may cover
   preview deployments, but the production domain must load without a Vercel login, because the
   portfolio proxies to it.
3. **Note the production domain.** Settings → Domains, for example `sluice-abc.vercel.app`. Not a
   per-deployment URL (`sluice-git-…` or `sluice-<hash>-…`): those change and sit behind the login.
4. **Check the zone on its own.** Open `https://<domain>/play/sluice`, run one example, then reload a
   deep route. Both must work without a redirect to `/play/sluice/`.
5. **Preview first.** Vercel → the portfolio project → Settings → Environment Variables:
   `SLUICE_ORIGIN` = `https://<domain>` (no path, no trailing slash), for **Preview only**. Then
   Deployments → pick a **Preview** deployment → ⋯ → Redeploy (the value is read at build time). A
   wrong value fails that build and names `SLUICE_ORIGIN`.
6. **Check the headers on that preview.** Preview URLs sit behind your Vercel login, so open
   `<preview URL>/play/sluice` in a browser where you are logged in to Vercel → DevTools → Network →
   the `sluice` document → Response Headers:
   - exactly one `content-security-policy`, containing `'wasm-unsafe-eval'` and `default-src 'self'`;
   - `x-robots-tag: noindex`, `strict-transport-security` and `x-frame-options: DENY`;
   - the demo runs an example with 0 errors in the console.

   Copy those headers to me: they close threat-model §6.5. **If the portfolio CSP is missing or there
   are two CSPs, stop here** and tell me: the zone must then send the headers itself (contract
   rule 4). Delete the Preview variable meanwhile.
7. **Then production.** Add `Production` to the same variable. Deployments → filter **Production** →
   the current production deployment → ⋯ → Redeploy. (Redeploying "the latest" deployment may pick a
   preview and leave tijothomas.dev unchanged.) The live site stays on the previous deployment if
   the build fails.
8. **Verify on tijothomas.dev.**
   - `curl -sI https://tijothomas.dev/play/sluice`: the same headers as step 6, status 200.
   - `curl -sI https://tijothomas.dev/play/sluice/`: 308 to `/play/sluice`.
   - In the browser: `/projects`, the home card and `/work/sluice` now show "Play".
9. **Rollback:** delete `SLUICE_ORIGIN` (both environments) and redeploy production as in step 7.
   `/play/sluice` is the in-site page again.
