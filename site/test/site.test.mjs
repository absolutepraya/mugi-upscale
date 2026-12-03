// Checks the built homepage without a network or a browser. Runs in `pnpm run check`.

import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { build } from "../build.mjs";
import * as content from "../content.mjs";
import { escapeHtml } from "../render.mjs";
import worker from "../worker/index.mjs";
import { PRODUCTION_HOST, isProductionHost, prefersMarkdown } from "../worker/negotiate.mjs";

const here = dirname(fileURLToPath(import.meta.url));
let out;
let html;

before(() => {
  out = build(mkdtempSync(join(tmpdir(), "mugi-site-")), "2026-12-03");
  html = readFileSync(join(out, "index.html"), "utf8");
});

after(() => rmSync(out, { recursive: true, force: true }));

function read(name) {
  return readFileSync(join(out, name), "utf8");
}

function jsonLd() {
  const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
  assert.ok(match, "the page has JSON-LD");
  return JSON.parse(match[1]);
}

function textFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return textFiles(path);
    return /\.(html|md|txt|xml|js)$|_headers$/.test(entry.name) ? [path] : [];
  });
}

describe("homepage HTML", () => {
  it("has the search basics", () => {
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(title.length <= 60, `title is ${title.length} characters`);
    const description = html.match(/<meta name="description" content="(.*?)">/)[1];
    assert.ok(description.length >= 70 && description.length <= 160, "description length");
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<link rel="canonical" href="https:\/\/mugi\.abhipraya\.dev\/">/);
    assert.match(html, /<meta name="robots" content="index, follow/);
    assert.equal(html.match(/<h1[ >]/g).length, 1, "exactly one h1");
  });

  it("has social cards that point at a real image", () => {
    assert.match(
      html,
      /<meta property="og:image" content="https:\/\/mugi\.abhipraya\.dev\/images\//,
    );
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
    assert.ok(existsSync(join(out, content.site.socialImage)));
  });

  it("puts the answer-first summary right under the heading", () => {
    const h1 = html.indexOf("<h1");
    const summary = html.indexOf(escapeHtml(content.hero.summary));
    assert.ok(summary > h1 && summary - h1 < 400);
  });

  it("gives every image alt text and dimensions", () => {
    for (const tag of html.match(/<img [^>]*>/g)) {
      assert.match(tag, / alt="/, tag);
      assert.match(tag, / width="\d+"/, tag);
      assert.match(tag, / height="\d+"/, tag);
    }
  });

  it("links only to local files that exist", () => {
    const refs = [...html.matchAll(/(?:src|href)="(\/[^"#]*)/g)].map((m) => m[1]);
    for (const ref of refs) {
      const file = ref === "/" ? "index.html" : ref.slice(1);
      assert.ok(existsSync(join(out, file)), `missing ${ref}`);
    }
  });
});

describe("structured data", () => {
  it("describes the app, its author and the FAQ", () => {
    const graph = jsonLd()["@graph"];
    const types = graph.map((node) => node["@type"]);
    for (const type of ["WebSite", "WebPage", "SoftwareApplication", "Person", "FAQPage"]) {
      assert.ok(types.includes(type), `has ${type}`);
    }
    const app = graph.find((node) => node["@type"] === "SoftwareApplication");
    assert.equal(app.author["@id"], "https://abhipraya.dev/#person");
    assert.equal(app.offers.price, "0");
  });

  it("matches the visible FAQ word for word", () => {
    const faq = jsonLd()["@graph"].find((node) => node["@type"] === "FAQPage");
    const visible = [...html.matchAll(/<summary><h3>(.*?)<\/h3><\/summary><p>(.*?)<\/p>/g)];
    assert.equal(faq.mainEntity.length, visible.length);
    faq.mainEntity.forEach((question, i) => {
      assert.equal(escapeHtml(question.name), visible[i][1]);
      assert.equal(escapeHtml(question.acceptedAnswer.text), visible[i][2]);
    });
  });
});

describe("files for crawlers and agents", () => {
  it("publishes a sitemap with the build date", () => {
    const sitemap = read("sitemap.xml");
    assert.match(sitemap, /<loc>https:\/\/mugi\.abhipraya\.dev\/<\/loc>/);
    assert.match(sitemap, /<lastmod>2026-12-03<\/lastmod>/);
    for (const [, loc] of sitemap.matchAll(/<image:loc>https:\/\/mugi\.abhipraya\.dev(.*?)</g)) {
      assert.ok(existsSync(join(out, loc)), `sitemap image ${loc}`);
    }
  });

  it("allows crawlers and points them at the sitemap", () => {
    const robots = read("robots.txt");
    assert.match(robots, /^User-agent: \*$/m);
    assert.match(robots, /^Allow: \/$/m);
    assert.match(robots, /^Sitemap: https:\/\/mugi\.abhipraya\.dev\/sitemap\.xml$/m);
  });

  it("publishes llms.txt and a Markdown copy with the whole FAQ", () => {
    assert.match(read("llms.txt"), /^# Mugi\n\n> /);
    const markdown = read("index.md");
    for (const item of content.faq) assert.ok(markdown.includes(`### ${item.q}`), item.q);
  });

  it("has a 404 page that is not indexed", () => {
    const page = read("404.html");
    assert.match(page, /<meta name="robots" content="noindex">/);
    assert.doesNotMatch(page, /rel="canonical"/);
  });
});

describe("copy rules", () => {
  it("uses no em dashes or middle dots", () => {
    for (const file of textFiles(out)) {
      const text = readFileSync(file, "utf8");
      assert.ok(!text.includes("—"), `em dash in ${file}`);
      assert.ok(!text.includes("·"), `middle dot in ${file}`);
    }
  });

  it("names the AGPL and no other license for Mugi", () => {
    for (const file of textFiles(out)) {
      const text = readFileSync(file, "utf8");
      assert.doesNotMatch(text, /\bMIT\b|PolyForm|noncommercial|source-available/i, file);
    }
    assert.match(readFileSync(join(out, "index.html"), "utf8"), /GNU AGPL 3\.0/);
  });
});

describe("deployment config", () => {
  it("serves the build on the production host", () => {
    const config = readFileSync(join(here, "../wrangler.jsonc"), "utf8");
    assert.match(config, /"directory": "\.\/dist"/);
    assert.ok(config.includes(`"pattern": "${PRODUCTION_HOST}"`));
    assert.equal(new URL(content.site.origin).hostname, PRODUCTION_HOST);
  });

  it("sends security headers", () => {
    const headers = read("_headers");
    assert.match(headers, /Content-Security-Policy: default-src 'self'/);
    assert.match(headers, /X-Content-Type-Options: nosniff/);
  });
});

describe("Worker", () => {
  it("prefers Markdown only when the client asks for it", () => {
    assert.equal(prefersMarkdown("text/markdown"), true);
    assert.equal(prefersMarkdown("text/markdown, text/html;q=0.9"), true);
    assert.equal(prefersMarkdown("text/html,application/xhtml+xml,*/*;q=0.8"), false);
    assert.equal(prefersMarkdown("*/*"), false);
    assert.equal(prefersMarkdown(null), false);
    assert.equal(isProductionHost("mugi.abhipraya.dev"), true);
    assert.equal(isProductionHost("pr-1-mugi-site.example.workers.dev"), false);
  });

  // A stand-in for the assets binding that serves files from the build.
  const env = {
    ASSETS: {
      async fetch(request) {
        const path = new URL(request.url).pathname;
        const file = path === "/" ? "index.html" : path.slice(1);
        if (!existsSync(join(out, file))) return new Response("not found", { status: 404 });
        const type = file.endsWith(".md") ? "text/markdown" : "text/html; charset=utf-8";
        return new Response(readFileSync(join(out, file)), { headers: { "content-type": type } });
      },
    },
  };

  it("answers Accept: text/markdown with the Markdown copy", async () => {
    const request = new Request("https://mugi.abhipraya.dev/", {
      headers: { accept: "text/markdown" },
    });
    const response = await worker.fetch(request, env);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^text\/markdown/);
    assert.ok(Number(response.headers.get("x-markdown-tokens")) > 0);
    assert.match(response.headers.get("vary"), /Accept/);
    assert.match(await response.text(), /^# Mugi/);
  });

  it("serves HTML to browsers and indexes only production", async () => {
    const headers = { accept: "text/html,*/*;q=0.8" };
    const production = await worker.fetch(
      new Request("https://mugi.abhipraya.dev/", { headers }),
      env,
    );
    assert.match(production.headers.get("content-type"), /text\/html/);
    assert.equal(production.headers.get("x-robots-tag"), null);

    const preview = await worker.fetch(
      new Request("https://pr-1-mugi-site.example.workers.dev/", { headers }),
      env,
    );
    assert.equal(preview.headers.get("x-robots-tag"), "noindex");
  });
});
