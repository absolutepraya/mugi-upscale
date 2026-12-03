import { estimateTokens, isHomepage, isProductionHost, prefersMarkdown } from "./negotiate.mjs";

// Serves the static build. Two additions on top of plain assets:
// - "Accept: text/markdown" on the homepage returns index.md, for AI agents.
// - Every host other than production gets "X-Robots-Tag: noindex", so previews stay out of search.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const readOnly = request.method === "GET" || request.method === "HEAD";
    let response;

    if (readOnly && isHomepage(url.pathname) && prefersMarkdown(request.headers.get("accept"))) {
      const assetUrl = new URL("/index.md", url);
      const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
      if (asset.ok) {
        const text = await asset.text();
        const headers = new Headers(asset.headers);
        headers.set("Content-Type", "text/markdown; charset=utf-8");
        headers.set("x-markdown-tokens", String(estimateTokens(text)));
        headers.delete("content-length");
        response = new Response(request.method === "HEAD" ? null : text, { status: 200, headers });
      }
    }

    response ??= await env.ASSETS.fetch(request);

    const isHtml = response.headers.get("content-type")?.includes("text/html");
    const production = isProductionHost(url.hostname);
    if (!isHtml && !isHomepage(url.pathname) && production) return response;

    const changed = new Response(response.body, response);
    if (isHtml || isHomepage(url.pathname)) changed.headers.append("Vary", "Accept");
    if (!production) changed.headers.set("X-Robots-Tag", "noindex");
    return changed;
  },
};
