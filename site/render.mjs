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

const icons = {
  download:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  sparkle:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6-5.6-1.9 5.6-1.9zM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="bars" d="M4 8h16M4 16h16"/><path class="cross" d="m6 6 12 12M18 6 6 18"/></svg>',
  drag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6-6 6 6 6M15 6l6 6-6 6"/></svg>',
};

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
<link rel="preload" href="/fonts/newsreader-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/absans-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#050608">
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
<meta name="twitter:image" content="${image}">`;
}

function navLinks(site) {
  return `<ul>
        <li><a href="/#examples">Examples</a></li>
        <li><a href="/#models">Models</a></li>
        <li><a href="/#install">Install</a></li>
        <li><a href="/#faq">FAQ</a></li>
        <li><a href="${site.repo}">GitHub</a></li>
      </ul>`;
}

// On narrow screens the links move into a menu. It is a <details>, so it opens without JavaScript;
// menu.js only closes it after a choice. Only one of the two navs is ever displayed.
function siteHeader(site) {
  return `<header class="site">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Mugi home"><img src="/images/mugi-icon-192.webp" width="34" height="34" alt="">Mugi</a>
    <nav class="site" aria-label="Main">
      ${navLinks(site)}
    </nav>
    <a class="button dark" href="${site.download}">Download</a>
    <details class="menu">
      <summary aria-label="Menu">${icons.menu}</summary>
      <nav class="menu-panel" aria-label="Main">
        ${navLinks(site)}
      </nav>
    </details>
  </div>
</header>`;
}

function siteFooter(content) {
  const { site, author, credits } = content;
  return `<footer class="site">
  <div class="wrap cols">
    <div>
      <h2 class="footer-brand"><img src="/images/mugi-icon-192.webp" width="30" height="30" alt="">Mugi</h2>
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

/**
 * A before and after comparison. The original sits on the left and Mugi's result on the right.
 * compare.js makes the whole area draggable and the handle keyboard-operable. Without it the
 * comparison stays split in the middle.
 */
function compare({ before, after, width, height, label, eager = false, sizes, className = "" }) {
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const img = (image) => {
    const srcset = image.small
      ? ` srcset="${image.small} 1280w, ${image.src} ${width}w" sizes="${sizes}"`
      : "";
    return `<img src="${image.src}"${srcset} width="${width}" height="${height}" alt="${escapeHtml(image.alt)}" ${loading} decoding="async" draggable="false">`;
  };
  return `<div class="compare${className ? ` ${className}` : ""}" data-compare>
  ${img(after)}
  <div class="before">${img(before)}</div>
  <span class="tag left">${escapeHtml(before.label)}</span>
  <span class="tag right">${escapeHtml(after.label)}</span>
  <div class="divider" aria-hidden="true"></div>
  <div class="handle" role="slider" tabindex="0" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% original">${icons.drag}</div>
</div>`;
}

function exampleCard(example) {
  return `<figure class="card" id="example-${example.id}">
  ${compare({ ...example, label: `Compare the original and the upscale: ${example.title}`, sizes: "(max-width: 960px) 100vw, 400px" })}
  <figcaption class="card-text">
    <h3>${escapeHtml(example.title)}</h3>
    <p>${escapeHtml(example.caption)}</p>
  </figcaption>
</figure>`;
}

export function renderHtml(content) {
  const { site, hero, examples, models, features, installSteps, faq } = content;
  const { image } = hero;
  return `<!doctype html>
<html lang="en">
<head>
${head(content, { title: site.title, description: site.description, path: "/", robots: "index, follow, max-image-preview:large" })}
<link rel="preload" as="image" href="${image.after.src}" imagesrcset="${image.after.small} 1280w, ${image.after.src} ${image.width}w" imagesizes="100vw" fetchpriority="high">
<script type="application/ld+json">${jsonForScript(structuredData(content))}</script>
<script src="/compare.js" defer></script>
<script src="/menu.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${siteHeader(site)}
<main id="main">
  <section class="hero" aria-labelledby="title">
    ${compare({ ...image, label: "Compare the original launch photo with Mugi's SeedVR2 upscale", eager: true, sizes: "100vw", className: "hero-compare" })}
    <div class="hero-copy">
      <a class="badge" href="${hero.badge.href}">${icons.sparkle}${escapeHtml(hero.badge.text)}${icons.arrow}</a>
      <h1 id="title">${escapeHtml(hero.heading)} <em>${escapeHtml(hero.headingAccent)}</em></h1>
      <p class="summary">${escapeHtml(hero.summary)}</p>
      <div class="actions">
        <a class="button dark" href="${site.download}">${icons.download}Download for Mac</a>
        <a class="button light" href="${site.repo}">${icons.github}View on GitHub</a>
      </div>
      <p class="note">${escapeHtml(hero.note)}</p>
    </div>
    <div class="hero-foot">
      <div class="wrap">
        <p class="caption">${escapeHtml(image.caption)}</p>
        <ul class="models-strip" aria-label="Models">
${models.map((m) => `          <li>${escapeHtml(m.name)}</li>`).join("\n")}
        </ul>
      </div>
    </div>
  </section>

  <section class="block" id="examples" aria-labelledby="examples-title">
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">See the difference</span>
        <h2 id="examples-title">Detail that was never there, <em>rebuilt</em></h2>
        <p>Drag across each image. The left side is the original enlarged to the same size, the right side is Mugi's result.</p>
      </div>
      <div class="examples">
${examples.map(exampleCard).join("\n")}
        <div class="card shot-card">
          <div class="card-text">
            <h3>One window, four models</h3>
            <p>Add a photo, pick a model, and click Upscale. Compare two models side by side, inspect both at 1:1, and save the one you like.</p>
          </div>
          <img src="${hero.screenshot.src}" width="${hero.screenshot.width}" height="${hero.screenshot.height}" alt="${escapeHtml(hero.screenshot.alt)}" loading="lazy" decoding="async">
        </div>
      </div>
    </div>
  </section>

  <section class="block" id="models" aria-labelledby="models-title">
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">Models</span>
        <h2 id="models-title">Which model should I use?</h2>
        <p>Use SeedVR2 for AI-generated photos and paintings. The other three are faster and stay closer to the source.</p>
      </div>
      <div class="models">
${models
  .map(
    (m, i) => `        <article class="card model${i === 0 ? " featured" : ""}">
          <h3>${escapeHtml(m.name)}</h3>
          <p class="best">${escapeHtml(m.bestFor)}</p>
          <p class="how">${escapeHtml(m.how)}</p>
          <span class="setup">${escapeHtml(m.setup)}</span>
        </article>`,
  )
  .join("\n")}
      </div>
    </div>
  </section>

  <section class="block" id="features" aria-labelledby="features-title">
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">Features</span>
        <h2 id="features-title">What Mugi does</h2>
        <p>A native SwiftUI app with a Python engine underneath, built for upscaling one image at a time with care.</p>
      </div>
      <div class="features">
${features.map((f, i) => `        <div class="feature"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${escapeHtml(f.title)}</h3><p>${escapeHtml(f.body)}</p></div>`).join("\n")}
      </div>
    </div>
  </section>

  <section class="block" id="install" aria-labelledby="install-title">
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">Install</span>
        <h2 id="install-title">How to install Mugi</h2>
        <p>${escapeHtml(site.requirements)}. The download includes DRCT-L, HAT-L, and Anime 6B.</p>
      </div>
      <ol class="install">
${installSteps.map((step) => `        <li class="card">${escapeHtml(step)}</li>`).join("\n")}
      </ol>
      <p class="after-steps">Prefer to build it yourself? The <a href="${site.repo}#from-source">README</a> covers building from source and the command line tool.</p>
    </div>
  </section>

  <section class="block" id="faq" aria-labelledby="faq-title">
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">FAQ</span>
        <h2 id="faq-title">Questions and answers</h2>
      </div>
      <div class="faq">
${faq.map((item) => `        <details><summary><h3>${escapeHtml(item.q)}</h3></summary><p>${escapeHtml(item.a)}</p></details>`).join("\n")}
      </div>
    </div>
  </section>

  <section class="cta" aria-labelledby="cta-title">
    <div class="cta-bg"><img src="${image.after.small}" width="1280" height="714" alt="" loading="lazy" decoding="async"></div>
    <h2 id="cta-title">Give your images a <em>second life</em></h2>
    <p>Download Mugi and upscale your first image in a few minutes. Free for personal use.</p>
    <div class="actions">
      <a class="button light" href="${site.download}">${icons.download}Download for Mac</a>
      <a class="button dark" href="${site.repo}">${icons.github}View on GitHub</a>
    </div>
  </section>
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
${siteHeader(content.site)}
<main id="main" class="not-found">
  <div>
    <h1>This page does not exist</h1>
    <p>The link may be old or mistyped.</p>
    <a class="button light" href="/">Go to the Mugi homepage</a>
  </div>
</main>
<script src="/menu.js" defer></script>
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
