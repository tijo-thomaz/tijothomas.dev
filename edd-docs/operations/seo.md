# Name search: baseline and owner steps

Goal (owner, 2026-12-31): the site on Google's first page for "tijothomas" and "tijo thomas". A position cannot be promised. The handle is the realistic first target; the full name is shared with other people who already rank.

## Baseline, 2026-12-31 (live site)
`node scripts/name-search.mjs https://tijothomas.dev/ --name "Tijo Thomas" --handle tijothomas --also https://www.tijothomas.dev/ --also https://tijothomas-dev.vercel.app/`

| Result | Check |
|--------|-------|
| PASS (8) | 200 without noindex, indexing allowed, title starts with the name, name in the visible text, one h1, canonical, robots.txt, home page in the sitemap |
| FAIL (7) | Name missing in the description; no `WebSite` data; no `ProfilePage` data; no `sameAs` in it; no handle in the data; `www` answers 200; `tijothomas-dev.vercel.app` answers 200 |
| BLOCKED (2) | In the Google index; position for the name (Search Console needed) |

Three queries in a general web search tool did not return the site. That tool is not Google, so it does not prove the site is missing from Google.

## Only the owner can do these
1. Google Search Console: add the domain, verify it with the DNS record, submit `https://tijothomas.dev/sitemap.xml`, then request indexing of the home page.
2. Bing Webmaster Tools: import the site from Search Console.
3. LinkedIn: set the website field to `https://tijothomas.dev`.
4. GitHub: change the website field of the `tijothomas.dev` repository from the `vercel.app` address to `https://tijothomas.dev`, and set the same address on the Zero and EDD repositories.
5. Vercel: set `www.tijothomas.dev` to redirect to `tijothomas.dev` (the code redirect in NAME-AC-06 covers it until then).

## Measurements
Search Console, query report, 2, 4 and 8 weeks after release.

| Date | Query | Impressions | Clicks | Average position |
|------|-------|-------------|--------|------------------|
