// Checks a deployed copy of the homepage over the network.
// Usage: node site/scripts/smoke.mjs <base-url> [--production]
// CI runs it against each pull request preview and against production after a deploy.

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith("--"));
const production = args.includes("--production");
if (!target) {
  console.error("Usage: node site/scripts/smoke.mjs <base-url> [--production]");
  process.exit(2);
}
const base = new URL("/", target);
// A new custom domain can take a minute or two to get DNS and a certificate.
const attempts = 60;

async function get(path, headers = {}) {
  const url = new URL(path, base);
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { headers, redirect: "manual" });
      // A fresh deploy or custom domain can take a moment to answer everywhere.
      if (response.status < 500 && response.status !== 404) return response;
      if (response.status === 404 && path.startsWith("/does-not-exist")) return response;
      lastError = new Error(`${url} answered ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw lastError;
}

const failures = [];
function check(condition, message) {
  console.log(`${condition ? "ok  " : "FAIL"} ${message}`);
  if (!condition) failures.push(message);
}

const home = await get("/", { accept: "text/html" });
const html = await home.text();
check(home.status === 200, `GET / is 200 (got ${home.status})`);
check(home.headers.get("content-type")?.includes("text/html"), "GET / is HTML");
check(html.includes('<link rel="canonical" href="https://mugi.abhipraya.dev/">'), "canonical URL");
const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
let graph = [];
try {
  graph = JSON.parse(ld?.[1] ?? "")["@graph"] ?? [];
} catch {
  // Reported by the check below.
}
check(
  graph.some((node) => node["@type"] === "SoftwareApplication"),
  "JSON-LD describes the app",
);
check(home.headers.has("content-security-policy"), "security headers are set");
const robotsTag = home.headers.get("x-robots-tag") ?? "";
if (production) check(!robotsTag.includes("noindex"), "production can be indexed");
else check(robotsTag.includes("noindex"), "preview is not indexed");

const markdown = await get("/", { accept: "text/markdown" });
check(markdown.headers.get("content-type")?.includes("text/markdown"), "Markdown for agents");
check((await markdown.text()).startsWith("# Mugi"), "Markdown body starts with the title");

for (const [path, type] of [
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "xml"],
  ["/llms.txt", "text/plain"],
  ["/index.md", "text/markdown"],
  ["/images/mugi-social-card.jpg", "image/jpeg"],
  ["/compare.js", "javascript"],
  ["/menu.js", "javascript"],
]) {
  const response = await get(path);
  check(
    response.status === 200 && response.headers.get("content-type")?.includes(type),
    `${path} is ${type} (got ${response.status} ${response.headers.get("content-type")})`,
  );
}

const missing = await get("/does-not-exist");
check(missing.status === 404, `unknown paths return 404 (got ${missing.status})`);

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed on ${base.href}`);
  process.exit(1);
}
console.log(`\nAll checks passed on ${base.href}`);
