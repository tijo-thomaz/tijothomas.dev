// PROJ-AC-14 (U-16): find the scripts a page's server HTML loads, and those on another host.
// Counted: <script src>, <link rel="modulepreload"> and <link rel="preload" as="script">. Inline
// scripts are not loads; stylesheets, fonts and images are covered by the site CSP.

/** A tag's attributes as a lower-case-keyed object (quoted values only, as Next renders them). */
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/\s([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) out[m[1].toLowerCase()] = m[2] ?? m[3];
  return out;
}

/** Every script URL the HTML asks the browser to load, in document order. */
export function scriptUrls(html) {
  const tags = html.match(/<(script|link)\b[^>]*>/gi) ?? [];
  return tags.flatMap((tag) => {
    const a = attrs(tag);
    if (/^<script/i.test(tag)) return a.src ? [a.src] : [];
    const rel = (a.rel ?? '').toLowerCase().split(/\s+/);
    const isScript = rel.includes('modulepreload') || (rel.includes('preload') && (a.as ?? '').toLowerCase() === 'script');
    return isScript && a.href ? [a.href] : [];
  });
}

/** The script URLs that do not resolve to `origin` (protocol-relative URLs included). */
export function foreignScripts(html, origin) {
  const host = new URL(origin).origin;
  return scriptUrls(html).filter((url) => new URL(url, `${host}/`).origin !== host);
}
