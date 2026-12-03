// Everything the homepage says lives here. build.mjs renders it to HTML, Markdown and llms.txt,
// so the page, its structured data and the copies for agents always agree.
// Keep each fact in step with README.md.

export const site = {
  origin: "https://mugi.abhipraya.dev",
  name: "Mugi",
  title: "Mugi: Local AI Image Upscaler for Apple Silicon Macs",
  description:
    "Upscale AI-generated images and photos to 4K or 8K on your Mac. Mugi runs SeedVR2, DRCT-L, HAT-L, and Anime 6B locally through Metal. Free for personal use.",
  repo: "https://github.com/absolutepraya/mugi-upscale",
  download: "https://github.com/absolutepraya/mugi-upscale/releases/latest",
  installGuide: "https://github.com/absolutepraya/mugi-upscale/blob/main/packaging/INSTALL.md",
  license: "https://github.com/absolutepraya/mugi-upscale/blob/main/LICENSE",
  socialImage: "/images/mugi-social-card.jpg",
  logo: "/images/mugi-icon-512.png",
  requirements: "macOS 14 or later on an Apple Silicon Mac (M1 or newer)",
};

export const author = {
  id: "https://abhipraya.dev/#person",
  name: "Daffa Abhipraya Putra",
  shortName: "Daffa Abhipraya",
  url: "https://abhipraya.dev/",
  sameAs: [
    "https://github.com/absolutepraya",
    "https://www.linkedin.com/in/daffaabhipraya/",
    "https://blog.abhipraya.dev/",
  ],
};

export const hero = {
  // The heading reads as one line of text; the accent part is set in italics.
  heading: "Upscale AI images to 4K,",
  headingAccent: "right on your Mac",
  // The answer-first summary. Search and AI engines quote this, so keep it factual and complete.
  summary:
    "Mugi upscales AI images and photos to 4K or 8K on Apple Silicon Macs. Four models, including SeedVR2, run on your Mac's GPU, so nothing leaves your computer. Free for personal use.",
  note: "macOS 14 or later, Apple Silicon only.",
  // The full-width opening image: a before and after comparison of one AI-generated photo.
  image: {
    width: 2400,
    height: 1339,
    caption: "Left: the photo at 540p. Right: SeedVR2 at 4K. Drag to compare.",
    before: {
      src: "/images/rocket-launch-original-2400.webp",
      small: "/images/rocket-launch-original-1280.webp",
      label: "Original, 540p",
      alt: "An AI-generated photo of a rocket trail over a coastal launch site, enlarged from a 540p copy and soft",
    },
    after: {
      src: "/images/rocket-launch-seedvr2-2400.webp",
      small: "/images/rocket-launch-seedvr2-1280.webp",
      label: "Mugi, SeedVR2",
      alt: "The same launch photo upscaled to 4K by SeedVR2, with sharp towers, roads, and shoreline",
    },
  },
  screenshot: {
    src: "/images/mugi-app-window-seedvr2-upscale.webp",
    width: 1674,
    height: 1258,
    alt: "The Mugi window showing an original rocket launch photo next to its 4K SeedVR2 upscale, with the four models listed below",
  },
};

export const examples = [
  {
    id: "painting",
    title: "An oil painting, rebuilt with SeedVR2",
    caption: "299 px to 1,000 px. Smears turn back into brushstrokes.",
    width: 1000,
    height: 1000,
    before: {
      src: "/images/oil-painting-chefs-original.webp",
      label: "Original, enlarged",
      alt: "Original small oil painting of three chefs in tall white hats, enlarged and blurry",
    },
    after: {
      src: "/images/oil-painting-chefs-seedvr2.webp",
      label: "Mugi, SeedVR2",
      alt: "The same painting upscaled by SeedVR2 with crisp brushstrokes",
    },
  },
  {
    id: "launch",
    title: "Fine detail in an AI-generated photo",
    caption: "A close-up of a 4K upscale. Watch the towers and roads.",
    width: 900,
    height: 480,
    before: {
      src: "/images/rocket-launch-detail-original.webp",
      label: "Original, enlarged",
      alt: "Enlarged crop of the original launch site with soft towers and roads",
    },
    after: {
      src: "/images/rocket-launch-detail-seedvr2.webp",
      label: "Mugi, SeedVR2",
      alt: "The same crop after SeedVR2 with sharper towers, roads, and shoreline",
    },
  },
  {
    id: "cartoon",
    title: "Clean outlines in a cartoon with Anime 6B",
    caption: "256 px to 512 px. Outlines and whiskers stay crisp.",
    width: 512,
    height: 512,
    before: {
      src: "/images/cartoon-cat-original.webp",
      label: "Original, enlarged",
      alt: "Original cartoon of an orange cat against mountains, enlarged with soft edges",
    },
    after: {
      src: "/images/cartoon-cat-anime-6b.webp",
      label: "Mugi, Anime 6B",
      alt: "The same cartoon upscaled by Anime 6B with clean outlines",
    },
  },
];

export const models = [
  {
    name: "SeedVR2",
    bestFor: "AI-generated photos and paintings",
    how: "Rebuilds realistic texture. It may invent fine detail.",
    setup: "One-click download, 4 GB",
  },
  {
    name: "DRCT-L",
    bestFor: "Clean graphics, logos, and fine hatch lines",
    how: "Keeps shapes, colors, and text faithful.",
    setup: "Included",
  },
  {
    name: "HAT-L",
    bestFor: "Soft or compressed photos",
    how: "Cleans up compression without losing detail.",
    setup: "Included",
  },
  {
    name: "Anime 6B",
    bestFor: "Anime and cartoons",
    how: "Keeps outlines clean. Best near 2×.",
    setup: "Included",
  },
];

export const features = [
  {
    title: "Runs entirely on your Mac",
    body: "Every model runs on your GPU. Nothing is uploaded, and it works offline.",
  },
  {
    title: "Four models, with guidance",
    body: "Each model says what it's best at, so you can pick before you run it.",
  },
  {
    title: "Compare models side by side",
    body: "Run two models on one image and keep the better one.",
  },
  {
    title: "Inspect at 1:1",
    body: "Pan and zoom the original and the result together, pixel for pixel.",
  },
  {
    title: "Up to 8K output",
    body: "Set the size by scale, edge, width, or height, up to 8,192 px.",
  },
  {
    title: "The formats you use",
    body: "Opens PNG, JPEG, WebP, and TIFF. Saves PNG, JPEG, TIFF, or HEIC.",
  },
  {
    title: "Auto-save",
    body: "Save each result to a folder the moment it's done.",
  },
  {
    title: "Safe updates",
    body: "Checks once a day, verifies every download, and waits for your click.",
  },
];

export const installSteps = [
  "Download the DMG from GitHub.",
  "Drag Mugi into Applications.",
  "Open it. If macOS blocks it, see the install guide.",
  "Add a photo, pick a model, click Upscale.",
];

// Shown on the page and published as FAQPage structured data, so both stay identical.
export const faq = [
  {
    q: "Is Mugi free?",
    a: "Yes, for personal use, hobby projects, study, and research, and for charities, schools, and public institutions. Mugi is source-available under the PolyForm Noncommercial License 1.0.0. It is not open source: selling it, running it as a paid service, or using it inside a for-profit company needs a commercial license from the author.",
  },
  {
    q: "Does Mugi upload my images?",
    a: "No. Every model runs locally on your Mac's GPU through Metal. Mugi only goes online to check for app updates and to download the SeedVR2 weights when you ask it to.",
  },
  {
    q: "Which Macs does Mugi run on?",
    a: "Apple Silicon Macs (M1 or newer) with macOS 14 or later. Intel Macs are not supported. SeedVR2 adapts its working resolution to your unified memory, up to about 4K on a Mac with 24 GB.",
  },
  {
    q: "Which model should I use for AI-generated images?",
    a: "Start with SeedVR2. It rebuilds realistic texture, which suits AI photos and paintings. Use Anime 6B for anime and cartoons, DRCT-L for clean graphics and logos, and HAT-L for soft or compressed photos. Compare Models runs two of them side by side.",
  },
  {
    q: "How large can the output be?",
    a: "Up to 8,192 pixels on the long edge. You can set the size by scale, long edge, width, or height, and Mugi keeps the original aspect ratio.",
  },
  {
    q: "Can SeedVR2 change my image?",
    a: "It can. SeedVR2 is generative, so it may introduce new detail and change the color or shape of fine features. Check foliage, fog, fine edges, and repeating textures at 1:1 before you save, or use DRCT-L or HAT-L when you need strict fidelity.",
  },
  {
    q: "How long does an upscale take?",
    a: "It depends on the image size, the model, and your Mac. DRCT-L, HAT-L, and Anime 6B work tile by tile. SeedVR2 is a diffusion model and may take several minutes. Mugi shows progress and elapsed time while it works.",
  },
  {
    q: "Is there a command line version?",
    a: "Yes. The same engine runs from the terminal with upscale.py and uv, for single images or whole folders. See the README on GitHub for the options.",
  },
];

// Third-party models and their licenses, shown in the footer.
export const credits = [
  {
    name: "DRCT-L",
    url: "https://huggingface.co/Phips/4xNomos2_hq_drct-l",
    note: "by Philip Hofmann, CC BY 4.0",
  },
  {
    name: "HAT-L",
    url: "https://huggingface.co/Phips/4xNomos8kSCHAT-L",
    note: "by Philip Hofmann, CC BY 4.0",
  },
  {
    name: "Anime 6B",
    url: "https://github.com/xinntao/Real-ESRGAN/blob/master/docs/anime_model.md",
    note: "Real-ESRGAN by Xintao Wang and contributors, BSD 3-Clause",
  },
  {
    name: "SeedVR2",
    url: "https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler",
    note: "by ByteDance Seed, through the ComfyUI integration",
  },
];
