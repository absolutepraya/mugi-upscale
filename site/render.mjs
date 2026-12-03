// Renders the homepage content (content.mjs) into every file the site serves.
// Pure functions with no file system access, so the tests can call them directly.

const escapes = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => escapes[char]);
}

function absolute(site, path) {
  return new URL(path, site.origin).href;
}

/** The schema.org graph for the homepage. Every value matches text that is visible on the page. */
export function structuredData(content) {
  const { site, author, hero, features, faq, models } = content;
  const home = absolute(site, "/");
  const app = `${home}#app`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        url: home,
        name: site.name,
        description: site.description,
        inLanguage: "en",
        publisher: { "@id": author.id },
      },
      {
        "@type": "WebPage",
        "@id": `${home}#webpage`,
        url: home,
        name: site.title,
        description: site.description,
        inLanguage: "en",
        isPartOf: { "@id": `${home}#website` },
        about: { "@id": app },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absolute(site, hero.screenshot.src),
          width: hero.screenshot.width,
          height: hero.screenshot.height,
          caption: hero.screenshot.alt,
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": app,
        name: site.name,
        url: home,
        description: hero.summary,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: "AI image upscaler",
        operatingSystem: "macOS 14 or later",
        processorRequirements: "Apple Silicon (arm64)",
        downloadUrl: site.download,
        installUrl: site.download,
        screenshot: absolute(site, hero.screenshot.src),
        image: absolute(site, site.logo),
        featureList: features.map((feature) => feature.title),
        keywords: ["AI image upscaler", "Mac", "Apple Silicon", ...models.map((m) => m.name)].join(
          ", ",
        ),
        isAccessibleForFree: true,
        license: site.license,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@id": author.id },
        publisher: { "@id": author.id },
        sameAs: [site.repo],
      },
      {
        "@type": "Person",
        "@id": author.id,
        name: author.name,
        alternateName: author.shortName,
        url: author.url,
        sameAs: author.sameAs,
      },
      {
        "@type": "FAQPage",
        "@id": `${home}#faq`,
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

// JSON inside a script element must not contain "</", or the browser ends the element early.
function jsonForScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

const styles = `
:root {
  color-scheme: light dark;
  --bg: #fbf7f0;
  --surface: #ffffff;
  --surface-2: #f3ede3;
  --text: #1d2430;
  --muted: #586273;
  --border: rgba(29, 36, 48, 0.12);
  --accent: #3f6f9f;
  --accent-strong: #2f5884;
  --accent-soft: #dce7f2;
  --leaf: #4e7027;
  --shadow: 0 24px 60px -24px rgba(29, 36, 48, 0.35);
  --radius: 18px;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #10151c;
    --surface: #171f29;
    --surface-2: #1d2733;
    --text: #edf1f6;
    --muted: #a5afbd;
    --border: rgba(237, 241, 246, 0.12);
    --accent: #8db3da;
    --accent-strong: #a9c7e6;
    --accent-soft: #22344a;
    --leaf: #97c46a;
    --shadow: 0 24px 60px -24px rgba(0, 0, 0, 0.7);
  }
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font: 17px/1.6 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
  text-rendering: optimizeLegibility;
}
img { display: block; max-width: 100%; height: auto; }
a { color: var(--accent); text-underline-offset: 0.18em; }
a:hover { color: var(--accent-strong); }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; border-radius: 6px; }
h1, h2, h3 { line-height: 1.15; letter-spacing: -0.02em; text-wrap: balance; margin: 0; }
p { margin: 0; text-wrap: pretty; }
.wrap { width: min(1080px, 100% - 40px); margin-inline: auto; }
.skip { position: absolute; left: -9999px; }
.skip:focus { left: 16px; top: 16px; background: var(--surface); padding: 8px 14px; z-index: 10; }

header.site { padding: 18px 0; }
header.site .wrap { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.brand { display: flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; font-weight: 700; font-size: 1.15rem; }
.brand img { border-radius: 9px; }
nav.site ul { display: flex; gap: 22px; list-style: none; margin: 0; padding: 0; }
nav.site a { color: var(--muted); text-decoration: none; font-size: 0.95rem; }
nav.site a:hover { color: var(--text); }
@media (max-width: 640px) { nav.site li:not(:last-child) { display: none; } }

.hero { text-align: center; padding: 56px 0 24px; }
.eyebrow { display: inline-block; font-size: 0.85rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--leaf); margin-bottom: 14px; }
.hero h1 { font-size: clamp(2.3rem, 5.6vw, 3.9rem); max-width: 16ch; margin-inline: auto; }
.hero .summary { font-size: clamp(1.05rem, 2vw, 1.2rem); color: var(--muted); max-width: 62ch; margin: 22px auto 0; }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 30px; }
.button { display: inline-flex; align-items: center; gap: 9px; padding: 13px 22px; border-radius: 999px; font-weight: 600; text-decoration: none; border: 1px solid transparent; transition: transform 0.15s ease, background 0.15s ease; }
.button:active { transform: scale(0.98); }
.button.primary { background: var(--accent-strong); color: #fff; }
.button.primary:hover { background: var(--accent); color: #fff; }
@media (prefers-color-scheme: dark) { .button.primary, .button.primary:hover { color: #10151c; } }
.button.secondary { background: var(--surface); color: var(--text); border-color: var(--border); }
.button.secondary:hover { color: var(--text); background: var(--surface-2); }
.button svg { width: 18px; height: 18px; }
.note { margin-top: 14px; font-size: 0.9rem; color: var(--muted); }
.shot { margin: 48px auto 0; max-width: min(980px, 100%); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); border: 1px solid var(--border); }

section { padding: 72px 0 8px; }
.section-head { max-width: 680px; margin-bottom: 30px; }
.section-head h2 { font-size: clamp(1.8rem, 3.6vw, 2.5rem); }
.section-head p { color: var(--muted); margin-top: 12px; }

.examples { display: grid; gap: 28px; grid-template-columns: 1fr 1fr; align-items: start; }
.examples figure:first-child { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 0 32px; align-items: center; }
.examples figure:first-child figcaption { padding: 14px 20px 14px 0; }
.examples figure:first-child h3 { font-size: 1.45rem; }
.examples figure:first-child figcaption p { font-size: 1.02rem; margin-top: 10px; }
@media (max-width: 760px) {
  .examples, .examples figure:first-child { grid-template-columns: 1fr; }
  .examples figure:first-child figcaption { padding: 14px 6px 4px; }
}
.example { margin: 0; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px; }
.example figcaption { padding: 14px 6px 4px; }
.example h3 { font-size: 1.15rem; }
.example figcaption p { color: var(--muted); font-size: 0.95rem; margin-top: 6px; }
.compare { position: relative; overflow: hidden; border-radius: 12px; background: var(--surface-2); --pos: 50%; user-select: none; touch-action: pan-y; }
.compare img { width: 100%; height: 100%; object-fit: cover; }
.compare .before { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
.compare .divider { position: absolute; top: 0; bottom: 0; left: var(--pos); width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25); pointer-events: none; }
.compare .divider::after { content: ""; position: absolute; top: 50%; left: 50%; width: 38px; height: 38px; margin: -19px 0 0 -19px; border-radius: 50%; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231d2430' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6-6 6 6 6M15 6l6 6-6 6'/%3E%3C/svg%3E") center / 20px no-repeat; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3); }
.compare input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
.compare input:focus-visible ~ .divider::after { outline: 3px solid var(--accent); outline-offset: 3px; }
.tag { position: absolute; top: 12px; padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 600; color: #fff; background: rgba(16, 21, 28, 0.62); backdrop-filter: blur(6px); pointer-events: none; }
.tag.left { left: 12px; }
.tag.right { right: 12px; }

.table-wrap { overflow-x: auto; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); }
table { width: 100%; border-collapse: collapse; font-size: 0.97rem; }
th, td { text-align: left; vertical-align: top; padding: 16px 18px; border-bottom: 1px solid var(--border); }
tr:last-child td { border-bottom: 0; }
thead th { font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); background: var(--surface-2); }
tbody th { white-space: nowrap; }
td.how { color: var(--muted); min-width: 260px; }
@media (max-width: 640px) {
  table, tbody, tr, th, td { display: block; }
  thead { display: none; }
  tbody tr { padding: 16px 18px; border-bottom: 1px solid var(--border); }
  tbody tr:last-child { border-bottom: 0; }
  tbody th, td { padding: 0; border: 0; }
  tbody th { font-size: 1.05rem; margin-bottom: 6px; }
  td { margin-top: 6px; }
  td.how { min-width: 0; }
  td::before { content: attr(data-label) ": "; font-weight: 600; color: var(--text); }
}

.grid { display: grid; gap: 18px; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 22px; }
.card h3 { font-size: 1.05rem; }
.card p { color: var(--muted); font-size: 0.95rem; margin-top: 8px; }

ol.steps { counter-reset: step; list-style: none; padding: 0; margin: 0; display: grid; gap: 14px; max-width: 720px; }
ol.steps li { counter-increment: step; position: relative; padding: 16px 20px 16px 64px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; }
ol.steps li::before { content: counter(step); position: absolute; left: 18px; top: 14px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 0.9rem; background: var(--accent-soft); color: var(--accent-strong); }
.after-steps { margin-top: 18px; color: var(--muted); max-width: 720px; }

.faq { max-width: 780px; display: grid; gap: 12px; }
.faq details { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 0 20px; }
.faq summary { cursor: pointer; list-style: none; padding: 18px 28px 18px 0; position: relative; font-weight: 600; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: "+"; position: absolute; right: 0; top: 14px; font-size: 1.4rem; font-weight: 400; color: var(--muted); }
.faq details[open] summary::after { content: "\\2212"; }
.faq details p { padding: 0 0 18px; color: var(--muted); }
.faq h3 { font-size: 1rem; display: inline; letter-spacing: 0; }

.cta { text-align: center; padding: 88px 0 24px; }
.cta h2 { font-size: clamp(1.8rem, 3.6vw, 2.5rem); }
.cta p { color: var(--muted); margin-top: 12px; }

footer.site { margin-top: 72px; padding: 40px 0 56px; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.9rem; }
footer.site .cols { display: grid; gap: 28px; grid-template-columns: 1.3fr 1fr 1fr; }
@media (max-width: 760px) { footer.site .cols { grid-template-columns: 1fr; } }
footer.site h2 { font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px; color: var(--text); }
footer.site ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
footer.site p + p { margin-top: 8px; }
`;

const downloadIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>';
const githubIcon =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>';

function head(content, { title, description, path, robots }) {
  const { site } = content;
  const url = path ? absolute(site, path) : null;
  const image = absolute(site, site.socialImage);
  const pageLinks = url
    ? `<link rel="canonical" href="${url}">
<link rel="alternate" type="text/markdown" href="${absolute(site, "/index.md")}" title="This page as Markdown">
<meta property="og:url" content="${url}">`
    : "";
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="${robots}">
${pageLinks}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#fbf7f0" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#10151c" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${escapeHtml(site.name)}">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Mugi app upscaling a rocket launch photo on a Mac">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${image}">
<style>${styles}</style>`;
}

function siteHeader() {
  return `<header class="site">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Mugi home"><img src="/images/mugi-icon-192.webp" width="34" height="34" alt="">Mugi</a>
    <nav class="site" aria-label="Main">
      <ul>
        <li><a href="/#examples">Examples</a></li>
        <li><a href="/#models">Models</a></li>
        <li><a href="/#install">Install</a></li>
        <li><a href="/#faq">FAQ</a></li>
        <li><a href="https://github.com/absolutepraya/mugi-upscale">GitHub</a></li>
      </ul>
    </nav>
  </div>
</header>`;
}

function siteFooter(content) {
  const { site, author, credits } = content;
  return `<footer class="site">
  <div class="wrap cols">
    <div>
      <h2>Mugi</h2>
      <p>A local AI image upscaler for Apple Silicon Macs, made by <a href="${author.url}">${escapeHtml(author.shortName)}</a>.</p>
      <p>Source-available under the <a href="${site.license}">PolyForm Noncommercial License 1.0.0</a>. Free for noncommercial use.</p>
    </div>
    <div>
      <h2>Links</h2>
      <ul>
        <li><a href="${site.download}">Download the latest release</a></li>
        <li><a href="${site.repo}">Source code on GitHub</a></li>
        <li><a href="${site.installGuide}">Installation guide</a></li>
        <li><a href="/index.md">This page as Markdown</a></li>
      </ul>
    </div>
    <div>
      <h2>Model credits</h2>
      <ul>
${credits.map((c) => `        <li><a href="${c.url}">${escapeHtml(c.name)}</a>, ${escapeHtml(c.note)}</li>`).join("\n")}
      </ul>
    </div>
  </div>
</footer>`;
}

function compareFigure(example, index) {
  const { width, height, before, after } = example;
  const loading = index === 0 ? "eager" : "lazy";
  return `<figure class="example" id="example-${example.id}">
  <div class="compare" style="aspect-ratio: ${width} / ${height}" data-compare>
    <img src="${after.src}" width="${width}" height="${height}" alt="${escapeHtml(after.alt)}" loading="${loading}" decoding="async">
    <div class="before"><img src="${before.src}" width="${width}" height="${height}" alt="${escapeHtml(before.alt)}" loading="${loading}" decoding="async"></div>
    <span class="tag left">${escapeHtml(before.label)}</span>
    <span class="tag right">${escapeHtml(after.label)}</span>
    <input type="range" min="0" max="100" value="50" aria-label="Compare the original and the upscale of ${escapeHtml(example.title.toLowerCase())}">
    <div class="divider" aria-hidden="true"></div>
  </div>
  <figcaption>
    <h3>${escapeHtml(example.title)}</h3>
    <p>${escapeHtml(example.caption)}</p>
  </figcaption>
</figure>`;
}

export function renderHtml(content) {
  const { site, hero, examples, models, features, installSteps, faq } = content;
  return `<!doctype html>
<html lang="en">
<head>
${head(content, { title: site.title, description: site.description, path: "/", robots: "index, follow, max-image-preview:large" })}
<script type="application/ld+json">${jsonForScript(structuredData(content))}</script>
<script src="/compare.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${siteHeader()}
<main id="main">
  <div class="wrap">
    <section class="hero" aria-labelledby="title">
      <span class="eyebrow">${escapeHtml(hero.eyebrow)}</span>
      <h1 id="title">${escapeHtml(hero.heading)}</h1>
      <p class="summary">${escapeHtml(hero.summary)}</p>
      <div class="actions">
        <a class="button primary" href="${site.download}">${downloadIcon}Download for Mac</a>
        <a class="button secondary" href="${site.repo}">${githubIcon}View on GitHub</a>
      </div>
      <p class="note">${escapeHtml(hero.note)}</p>
      <img class="shot" src="${hero.screenshot.src}" width="${hero.screenshot.width}" height="${hero.screenshot.height}" alt="${escapeHtml(hero.screenshot.alt)}" fetchpriority="high">
    </section>

    <section id="examples" aria-labelledby="examples-title">
      <div class="section-head">
        <h2 id="examples-title">See the difference</h2>
        <p>Drag across each image to compare the original, enlarged to the same size, with Mugi's result.</p>
      </div>
      <div class="examples">
${examples.map(compareFigure).join("\n")}
      </div>
    </section>

    <section id="models" aria-labelledby="models-title">
      <div class="section-head">
        <h2 id="models-title">Which model should I use?</h2>
        <p>Use SeedVR2 for AI-generated photos and paintings. The other three are faster and stay closer to the source.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th scope="col">Model</th><th scope="col">Best for</th><th scope="col">How it behaves</th><th scope="col">Setup</th></tr></thead>
          <tbody>
${models.map((m) => `            <tr><th scope="row">${escapeHtml(m.name)}</th><td data-label="Best for">${escapeHtml(m.bestFor)}</td><td class="how" data-label="How it behaves">${escapeHtml(m.how)}</td><td data-label="Setup">${escapeHtml(m.setup)}</td></tr>`).join("\n")}
          </tbody>
        </table>
      </div>
    </section>

    <section id="features" aria-labelledby="features-title">
      <div class="section-head">
        <h2 id="features-title">What Mugi does</h2>
        <p>A native SwiftUI app with a Python engine underneath, built for upscaling one image at a time with care.</p>
      </div>
      <div class="grid">
${features.map((f) => `        <div class="card"><h3>${escapeHtml(f.title)}</h3><p>${escapeHtml(f.body)}</p></div>`).join("\n")}
      </div>
    </section>

    <section id="install" aria-labelledby="install-title">
      <div class="section-head">
        <h2 id="install-title">How to install Mugi</h2>
        <p>${escapeHtml(site.requirements)}. The download includes DRCT-L, HAT-L, and Anime 6B.</p>
      </div>
      <ol class="steps">
${installSteps.map((step) => `        <li>${escapeHtml(step)}</li>`).join("\n")}
      </ol>
      <p class="after-steps">Prefer to build it yourself? The <a href="${site.repo}#from-source">README</a> covers building from source and the command line tool.</p>
    </section>

    <section id="faq" aria-labelledby="faq-title">
      <div class="section-head">
        <h2 id="faq-title">Questions and answers</h2>
      </div>
      <div class="faq">
${faq.map((item) => `        <details><summary><h3>${escapeHtml(item.q)}</h3></summary><p>${escapeHtml(item.a)}</p></details>`).join("\n")}
      </div>
    </section>

    <section class="cta" aria-labelledby="cta-title">
      <h2 id="cta-title">Give your images a second life</h2>
      <p>Download Mugi and upscale your first image in a few minutes.</p>
      <div class="actions">
        <a class="button primary" href="${site.download}">${downloadIcon}Download for Mac</a>
      </div>
    </section>
  </div>
</main>
${siteFooter(content)}
</body>
</html>
`;
}

export function renderNotFound(content) {
  return `<!doctype html>
<html lang="en">
<head>
${head(content, { title: "Page not found | Mugi", description: content.site.description, path: null, robots: "noindex" })}
</head>
<body>
${siteHeader()}
<main id="main">
  <div class="wrap">
    <section class="hero">
      <h1>This page does not exist</h1>
      <p class="summary">The link may be old or mistyped.</p>
      <div class="actions"><a class="button primary" href="/">Go to the Mugi homepage</a></div>
    </section>
  </div>
</main>
</body>
</html>
`;
}

export function renderMarkdown(content) {
  const { site, author, hero, examples, models, features, installSteps, faq, credits } = content;
  const lines = [
    `# ${site.title}`,
    "",
    `> ${hero.summary}`,
    "",
    `- Download: ${site.download}`,
    `- Source code: ${site.repo}`,
    `- Requirements: ${site.requirements}`,
    `- License: PolyForm Noncommercial License 1.0.0 (source-available, free for noncommercial use): ${site.license}`,
    `- Made by: [${author.name}](${author.url})`,
    "",
    "## Examples",
    "",
    ...examples.flatMap((e) => [
      `### ${e.title}`,
      "",
      e.caption,
      "",
      `![${e.before.alt}](${absolute(site, e.before.src)})`,
      "",
      `![${e.after.alt}](${absolute(site, e.after.src)})`,
      "",
    ]),
    "## Which model should I use?",
    "",
    "| Model | Best for | How it behaves | Setup |",
    "| --- | --- | --- | --- |",
    ...models.map((m) => `| ${m.name} | ${m.bestFor} | ${m.how} | ${m.setup} |`),
    "",
    "## What Mugi does",
    "",
    ...features.map((f) => `- **${f.title}.** ${f.body}`),
    "",
    "## How to install Mugi",
    "",
    ...installSteps.map((step, i) => `${i + 1}. ${step}`),
    "",
    `Installation guide: ${site.installGuide}`,
    "",
    "## Questions and answers",
    "",
    ...faq.flatMap((item) => [`### ${item.q}`, "", item.a, ""]),
    "## Model credits",
    "",
    ...credits.map((c) => `- [${c.name}](${c.url}), ${c.note}`),
    "",
  ];
  return lines.join("\n");
}

export function renderLlmsTxt(content) {
  const { site, hero, models, author } = content;
  return [
    `# ${site.name}`,
    "",
    `> ${hero.summary}`,
    "",
    `Mugi is a native macOS app (SwiftUI) with a Python engine. It runs ${models.map((m) => m.name).join(", ")} on the GPU through Metal. It needs ${site.requirements}. It is source-available under the PolyForm Noncommercial License 1.0.0, free for noncommercial use, and made by ${author.name}.`,
    "",
    "## Docs",
    "",
    `- [Homepage as Markdown](${absolute(site, "/index.md")}): features, model guide, install steps, and FAQ`,
    `- [README](${site.repo}#readme): full usage, settings, command line options, and how it works`,
    `- [Installation guide](${site.installGuide}): opening the ad-hoc signed app on macOS`,
    "",
    "## Links",
    "",
    `- [Download the latest release](${site.download})`,
    `- [Source code](${site.repo})`,
    `- [License](${site.license})`,
    `- [Author](${author.url})`,
    "",
  ].join("\n");
}

export function renderSitemap(content, lastModified) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${absolute(content.site, "/")}</loc>
    <lastmod>${lastModified}</lastmod>
${[content.hero.screenshot, ...content.examples.map((e) => e.after)]
  .map(
    (img) =>
      `    <image:image><image:loc>${absolute(content.site, img.src)}</image:loc></image:image>`,
  )
  .join("\n")}
  </url>
</urlset>
`;
}

export function renderRobots(content) {
  return `User-agent: *
Content-Signal: search=yes, ai-input=yes
Allow: /

Sitemap: ${absolute(content.site, "/sitemap.xml")}
`;
}
