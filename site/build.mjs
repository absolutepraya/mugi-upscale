// Builds the homepage into site/dist: copies site/public, then renders the pages from content.mjs.
// Usage: node site/build.mjs [output directory]
// No dependencies and no network, so `pnpm run check` can run it.

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import * as content from "./content.mjs";
import {
  renderHtml,
  renderLlmsTxt,
  renderMarkdown,
  renderNotFound,
  renderRobots,
  renderSitemap,
} from "./render.mjs";

const here = dirname(fileURLToPath(import.meta.url));

/** The date the site last changed, from git, so the sitemap's lastmod is stable between builds. */
export function lastModified() {
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", here], {
      cwd: here,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  } catch {
    // Not a git checkout: fall back to today.
  }
  return new Date().toISOString().slice(0, 10);
}

export function build(outDir = join(here, "dist"), date = lastModified()) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, "public"), outDir, { recursive: true });
  const files = {
    "index.html": renderHtml(content),
    "index.md": renderMarkdown(content),
    "404.html": renderNotFound(content),
    "llms.txt": renderLlmsTxt(content),
    "robots.txt": renderRobots(content),
    "sitemap.xml": renderSitemap(content, date),
  };
  for (const [name, text] of Object.entries(files)) writeFileSync(join(outDir, name), text);
  return outDir;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = build(process.argv[2] ? resolve(process.argv[2]) : undefined);
  console.log(`Built the site into ${out}`);
}
