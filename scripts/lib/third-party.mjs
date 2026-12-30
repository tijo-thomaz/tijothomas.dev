// PROJ-AC-14 (U-16): find the scripts a page's server HTML loads, and those on another host.
// Counted as script loads: <script src> (HTML and SVG href / xlink:href), <link rel="modulepreload">,
// <link rel="preload" as="script">, and <iframe src> (a frame can run any script). A <base href> on
// another host, an import map and an <iframe srcdoc> are reported too, since they change or hide where
// scripts come from (U-16 review #3). Inline scripts are not loads; the site CSP covers the rest.
// Runtime-injected scripts are not in the server HTML: e2e/projects.spec.ts checks those requests.

/**
 * A tag's attributes, keys lower-cased, quoted or unquoted values. The first occurrence of a name
 * wins, as in the browser. `<script/src=…>` parses like `<script src=…>`.
 */
function attrs(tag) {
  const out = {};
  const body = tag.replace(/^<[a-z]+/i, ' ');
  for (const m of body.matchAll(/[\s/]([a-z:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/gi)) {
    const key = m[1].toLowerCase();
    if (!(key in out)) out[key] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return out;
}

const tagName = (tag) => tag.match(/^<([a-z]+)/i)[1].toLowerCase();

function isScriptPreload(a) {
  const rel = (a.rel ?? '').toLowerCase().split(/\s+/);
  return rel.includes('modulepreload') || (rel.includes('preload') && (a.as ?? '').toLowerCase() === 'script');
}

// The URL each tag loads as script, by tag name (base is handled in foreignScripts).
const LOADS = {
  script: (a) => a.src || a.href || a['xlink:href'],
  iframe: (a) => a.src,
  link: (a) => (isScriptPreload(a) ? a.href : undefined),
  base: () => undefined,
};

const loadsOf = (tag) => [LOADS[tagName(tag)](attrs(tag))].filter(Boolean);

const TAGS = /<(script|link|iframe|base)\b[^>]*>/gi;

/** Every script URL the HTML asks the browser to load, in document order. */
export function scriptUrls(html) {
  return (html.match(TAGS) ?? []).flatMap(loadsOf);
}

/**
 * The script URLs that do not resolve to `origin` (protocol-relative URLs included), plus markers for
 * a foreign <base href>, an import map and an <iframe srcdoc>.
 */
export function foreignScripts(html, origin) {
  const host = new URL(origin).origin;
  const tags = html.match(TAGS) ?? [];
  const base = tags.filter((t) => tagName(t) === 'base').map((t) => attrs(t).href).find(Boolean);
  const resolveBase = base ? new URL(base, `${host}/`).href : `${host}/`;
  const markers = [
    ...(base && new URL(resolveBase).origin !== host ? [`<base href="${base}">`] : []),
    ...tags.filter((t) => tagName(t) === 'script' && (attrs(t).type ?? '').toLowerCase() === 'importmap').map(() => '<script type="importmap">'),
    ...tags.filter((t) => tagName(t) === 'iframe' && 'srcdoc' in attrs(t)).map(() => '<iframe srcdoc>'),
  ];
  const foreign = scriptUrls(html).filter((url) => new URL(url, resolveBase).origin !== host);
  return [...foreign, ...markers];
}
