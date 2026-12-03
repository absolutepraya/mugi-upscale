// Pure helpers for the Worker. Free of Worker globals so Node can test them.

export const PRODUCTION_HOST = "mugi.abhipraya.dev";

/**
 * True when the client asks for Markdown at least as strongly as HTML.
 * Browsers list text/html and never text/markdown, so they keep getting HTML.
 * Wildcards are ignored on purpose: a client that sends only "*\/*" gets HTML.
 */
export function prefersMarkdown(accept) {
  if (!accept) return false;
  let markdown = 0;
  let html = 0;
  for (const part of accept.split(",")) {
    const [rawType, ...params] = part.trim().split(";");
    const type = rawType.trim().toLowerCase();
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const q = qParam ? Number(qParam.slice(2)) : 1;
    if (Number.isNaN(q)) continue;
    if (type === "text/markdown") markdown = Math.max(markdown, q);
    if (type === "text/html" || type === "application/xhtml+xml") html = Math.max(html, q);
  }
  return markdown > 0 && markdown >= html;
}

/** The site has one page, so only the homepage has a Markdown version. */
export function isHomepage(pathname) {
  return pathname === "/" || pathname === "/index.html";
}

/** Rough token estimate (about four characters per token) for the x-markdown-tokens header. */
export function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

/** Previews and workers.dev URLs must never be indexed, or they would compete with production. */
export function isProductionHost(hostname) {
  return hostname === PRODUCTION_HOST;
}
