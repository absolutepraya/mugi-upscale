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
  badge: { text: "Private by design: nothing leaves your Mac", href: "#faq" },
  // The heading reads as one line of text; the accent part is set in italics.
  heading: "Upscale AI images to 4K,",
  headingAccent: "right on your Mac",
  // The answer-first summary. Search and AI engines quote this, so keep it factual and complete.
  summary:
    "Mugi is an image upscaler for Apple Silicon Macs, free for personal use. It enlarges AI-generated images, photos, paintings, and anime to 4K or 8K with four models, SeedVR2, DRCT-L, HAT-L, and Anime 6B, that run on your Mac's GPU through Metal. Your images never leave your computer.",
  note: "Needs macOS 14 or later on an Apple Silicon Mac.",
  // The full-width opening image: a before and after comparison of one AI-generated photo.
  image: {
    width: 2400,
    height: 1339,
    caption:
      "An AI-generated 1,376 × 768 launch photo, upscaled to 3,840 × 2,143 with SeedVR2. Drag to compare.",
    before: {
      src: "/images/rocket-launch-original-2400.webp",
      small: "/images/rocket-launch-original-1280.webp",
      label: "Original",
      alt: "An AI-generated photo of a rocket trail over a coastal launch site, enlarged from 1,376 pixels wide and soft",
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
    caption:
      "A 299 × 299 JPEG upscaled to 1,000 × 1,000. Blurry smears become distinct brushstrokes, and the bristle texture on the coats is rebuilt rather than stretched.",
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
    caption:
      "A close-up of a 1,376 × 768 image upscaled to 3,840 × 2,143. Look at the launch towers, the roads, and the shoreline.",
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
    caption:
      "A lightly compressed 256 × 256 cartoon upscaled 2× to 512 × 512. Compare the outlines around the ears and the fine whisker lines.",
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
    how: "Generative diffusion upscaling that rebuilds realistic texture. It can add new detail and change fine shapes or color.",
    setup: "One-click download in the app, about 4 GB",
  },
  {
    name: "DRCT-L",
    bestFor: "Clean graphics, logos, and fine hatch lines",
    how: "Keeps shapes, colors, and lettering faithful to the source.",
    setup: "Included",
  },
  {
    name: "HAT-L",
    bestFor: "Soft or compressed photos",
    how: "Reduces blocks and halos from compression while keeping detail.",
    setup: "Included",
  },
  {
    name: "Anime 6B",
    bestFor: "Anime and cartoons",
    how: "Keeps outlines clean. Start near 2× for the best results.",
    setup: "Included",
  },
];

export const features = [
  {
    title: "Runs entirely on your Mac",
    body: "Every model runs on the GPU through Metal. Mugi never uploads your images, and it works offline once its models are installed.",
  },
  {
    title: "Four models, with guidance",
    body: "Each model shows what it is best for and how it handles detail, texture, outlines, and compression, so you can pick before you run it.",
  },
  {
    title: "Compare models side by side",
    body: "Run any two models on the same image and compare them before you save one.",
  },
  {
    title: "Inspect at 1:1",
    body: "Pan and zoom the original and the result together at one image pixel per display pixel.",
  },
  {
    title: "Up to 8K output",
    body: "Size the result by scale, long edge, width, or height, up to 8,192 pixels. Mugi keeps the aspect ratio.",
  },
  {
    title: "The formats you use",
    body: "Opens PNG, JPEG, WebP, and TIFF. Saves 8-bit sRGB PNG by default, or JPEG, TIFF, or HEIC, with color profiles and orientation handled.",
  },
  {
    title: "Auto-save",
    body: "Optionally save every result to a folder you choose as soon as it is ready.",
  },
  {
    title: "Safe updates",
    body: "Mugi checks for a new version at most once a day, verifies the download against its SHA-256 checksum, and only installs when you click Update.",
  },
];

export const installSteps = [
  "Download the Apple Silicon DMG from the latest release on GitHub.",
  "Open it and drag Mugi into your Applications folder.",
  "Open Mugi. If macOS blocks it, follow the installation guide, because the app uses ad-hoc signing.",
  "Add a photo, pick a model, and click Upscale. Click Download beside SeedVR2 the first time you want it.",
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
