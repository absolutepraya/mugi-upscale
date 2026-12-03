# Mugi

Local upscaler for AI-generated images and photos on Apple Silicon. A SwiftUI app (`macOS/`) drives a Python engine (`upscale.py`, `seedvr2.py`) that runs DRCT-L, HAT-L, SeedVR2, or Anime 6B through Metal. See `README.md` for what the app does and how to use it. The homepage at https://mugi.abhipraya.dev lives in `site/` (see Homepage below).

## Commands

Run everything from the repository root. The JS tooling is only for formatting and linting; the app itself has no Node code.

| Task                                         | Command                                                       |
| -------------------------------------------- | ------------------------------------------------------------- |
| Install dev tooling                          | `pnpm install --frozen-lockfile`                              |
| All fast checks (what CI runs)               | `pnpm run check`                                              |
| Format all files                             | `pnpm run fmt`                                                |
| Check formatting only                        | `pnpm run fmt:check`                                          |
| Lint                                         | `pnpm run lint`                                               |
| Unit tests                                   | `pnpm run test`                                               |
| Script syntax checks                         | `pnpm run check:syntax`                                       |
| `uv.lock` matches `pyproject.toml`           | `pnpm run check:lock`                                         |
| Shellcheck (needs `brew install shellcheck`) | `pnpm run lint:shell`                                         |
| Real upscale smoke test (manual only)        | `pnpm run test:manual`                                        |
| Build the dev app ("Mugi Dev")               | `./build-app.sh`                                              |
| Build the production app ("Mugi")            | `./build-app.sh --release`                                    |
| First-time setup of Python env, weights      | `./setup.sh`                                                  |
| Build the homepage into `site/dist`          | `pnpm run site:build`                                         |
| Run the homepage locally with its Worker     | `pnpm run site:dev`                                           |
| Check a deployed homepage                    | `pnpm run site:smoke <url>`                                   |
| Check the live production homepage           | `pnpm run site:smoke https://mugi.abhipraya.dev --production` |
| Regenerate the homepage images               | `sh site/scripts/make-images.sh`                              |
| Rebuild the homepage fonts                   | see `site/scripts/make-fonts.py`                              |
| Rebuild the link preview image               | see `site/scripts/make-social-card.py`                        |

Run `pnpm run check` before every commit. It must stay fast: no model loading, no image upscaling, no network.

`pnpm run check` covers the format check, lint, `check:syntax`, `check:lock`, and the unit tests. `lint:shell` is separate because it needs `shellcheck` installed; CI runs it.

## CI

- `.github/workflows/ci.yml` runs on pull requests and pushes to `main`. A new push to a PR cancels the run it supersedes.
- **`lint-test`** (Ubuntu): `pnpm run check` and `pnpm run lint:shell`. It gates the next job.
- **`check`** (macOS): `./build-app.sh` and `./build-app.sh --release`, then verifies both signatures.
- Both must pass before merging. Merge PRs with a merge commit, as the history does.
- `.github/workflows/site.yml` builds, tests, and deploys the homepage. On pull requests and pushes to `main`, it runs only when `site/`, `package.json`, `pnpm-lock.yaml`, or the workflow changes. Pull requests from this repository get a Workers Preview named `pr-<number>` on `workers.dev`, smoke-tested and linked in a PR comment. Previews are not deleted: Cloudflare removes the least recently deployed one when the Worker reaches 100. Pushes to `main` deploy production through the `mugi-site` environment and smoke-test https://mugi.abhipraya.dev. Running the workflow by hand (`workflow_dispatch`) on `main` also deploys production, even when nothing in `site/` changed. Fork PRs are built and tested without secrets.
- Dependabot (`.github/dependabot.yml`) opens weekly PRs for GitHub Actions, npm, and uv. Actions are pinned by SHA and tools by exact version, so these PRs are how they stay current.

## Rules

- **Never run the real upscale in CI.** `scripts/smoke-upscale.sh` (`pnpm run test:manual`) loads a real model and is for local use only. Do not add it to `.github/workflows/`.
- **Unit tests stub `torch` and `spandrel`** (see `tests/test_engine.py`) so they need only Pillow. Keep new tests free of model weights and the GPU.
- **Formatting is Oxfmt, linting is Oxlint** (`.oxfmtrc.json`, `.oxlintrc.json`). Oxlint only understands JS and TS, and Oxfmt does not format Python, Swift, or shell. The Swift, Python, and shell sources have no formatter or linter; match the surrounding style.
- **Python dependencies are pinned** in `pyproject.toml` and `uv.lock`. Use `uv run --locked`.
- `models/`, `seedvr2-runtime/`, `.venv/`, `input/`, `output/`, and `build/` are gitignored. Do not commit them.

## Build identities

- **Dev** (`./build-app.sh`, default): `build/Mugi Dev.app`, bundle ID `dev.abhipraya.local-upscaler.dev`, version `dev`, yellow icon. Use it for all local testing. It has its own settings and SeedVR2 cache, and runs next to an installed Mugi.
- **Release** (`./build-app.sh --release`): `Mugi`, bundle ID `dev.abhipraya.local-upscaler`. Only the DMG script and CI use it.
- Never run a dev build as the installed app, and never change the production bundle ID, because that would orphan users' settings.

## Icons

- The app icons in `macOS/icon/` (`mugi-1024.png`, `mugi-dev-1024.png`) keep macOS's transparent margin on purpose, so they sit correctly in the Dock. `macOS/icon/make-icns.sh` builds `macOS/AppIcon.icns`, and `make-icns.sh dev` builds `macOS/AppIcon-dev.icns`.
- The yellow dev icon is generated from the base icon by `macOS/icon/make-dev-icon.py`. If the base icon changes, rerun it, then `make-icns.sh` and `make-icns.sh dev`.
- `assets/` holds padding-free copies of both icons for the README, T3 Code, and other uses. Regenerate them with `macOS/icon/make-tight-icons.py`. Do not use the padded app icons where an icon would look small.

## Git worktrees

`t3.json` registers `scripts/setup-worktree.mjs`, which T3 Code runs automatically in every new worktree (and adds Check and Format buttons to its scripts menu). It links `models/` from the main checkout, runs `pnpm install --frozen-lockfile`, then `./setup.sh`. If a worktree looks unprepared, run `node scripts/setup-worktree.mjs`.

## Pull requests

- **Include at least one screenshot of what changed** in the PR description whenever the PR changes the app (its UI or behavior you can see). Show the changed window, state, or setting so a reviewer sees the change without building it. Capture just that window rather than the whole screen, and check that nothing private is visible.
- **Skip the screenshot** for PRs that do not change the app, such as the README, license, `AGENTS.md`, CI, or other config and tooling. Say in the PR that the change has nothing to show.
- **Host screenshots as assets of the `pr-assets` prerelease**, never on a third-party image host. GitHub cannot attach an image to a PR description through its API, so the description links to the asset. This is the one prerelease that is allowed, and it is kept for good so merged PRs keep their images.
  1. If the prerelease does not exist, create it once: `gh release create pr-assets --prerelease --latest=false --title "PR screenshots" --notes "Screenshots for pull request descriptions. This is not a release."`
  2. Open the PR, then upload each image named `pr-<number>-<what>.png` with `gh release upload pr-assets <file> --clobber`.
  3. Link it in the description: `![what changed](https://github.com/absolutepraya/mugi-upscale/releases/download/pr-assets/pr-<number>-<what>.png)`, with a sentence on what to look at.

## Releases

Releases are automated. Do not create them by hand with `gh release create`. The only exception is the `pr-assets` prerelease under Pull requests, which the updater ignores because it reads only the latest full release.

1. Merge to `main` and wait for CI to pass.
2. Start the **macOS Release** workflow (`.github/workflows/macos-release.yml`) from `main` with a new `MAJOR.MINOR.PATCH` version.
3. It builds the DMG and publishes a release titled `Mugi <version>` (tag `v<version>`) with `mugi-<version>-arm64.dmg`, its `.sha256`, `packaging/INSTALL.md`, and generated notes.

The app updates itself from these releases (`macOS/Updater.swift`). It reads the latest release from the GitHub API without a token, so the repository must stay public, and it expects the assets `mugi-<version>-arm64.dmg` and `mugi-<version>-arm64.dmg.sha256` and a DMG whose app has the production bundle ID and the release version. Keep the asset names and that packaging if you change the release workflow or `packaging/build-dmg.sh`. To test an update end to end, build a copy with a lower `CFBundleShortVersionString` and a different bundle ID outside `/Applications`.

The workflow fails if `v<version>` already exists. To redo a release, delete both the release and its tag (`gh release delete v<version> --cleanup-tag`) first, because a leftover tag keeps pointing at the old commit. The user-facing name is **Mugi**; the repository is `mugi-upscale`. Do not reintroduce the old placeholder name "4K Upscaler".

## License

The code is open source under the GNU Affero General Public License 3.0, AGPL-3.0-only (`LICENSE`, the unmodified text from gnu.org). Anyone may use it, commercially too, but must share the source of a changed version they distribute or serve over a network. Never call it "MIT" or permissive, and never add MIT or other permissive headers or badges. The owner holds all the copyright, so a separate license for closed-source use comes from them; releases before the change stay under PolyForm Noncommercial 1.0.0. Keep third-party licenses and credits intact. DRCT-L and HAT-L are CC BY 4.0. See the upstream licensing for SeedVR2 and the Real-ESRGAN license in `packaging/`.

## Homepage

- `site/` is a static page on Cloudflare Workers Static Assets: Worker `mugi-site`, custom domain `mugi.abhipraya.dev` (zone `abhipraya.dev`), configured in `site/wrangler.jsonc`. It uses Wrangler, pinned in `package.json`, not the `cf` CLI.
- All copy lives in `site/content.mjs`. `site/build.mjs` renders it into `index.html`, `index.md` (the page as Markdown), `llms.txt`, `robots.txt`, `sitemap.xml`, and `404.html`, so the page, its JSON-LD, and the agent copies always agree. Never hand-edit `site/dist/`.
- The look lives in `site/public/styles.css`: a light cream page in the app icon's colors (cream, leaf green for actions, sky blue for accents), with pill buttons and rounded cards. Body text is Absans and headings are Fraunces at its softest settings, both self-hosted from `site/public/fonts/` under the SIL Open Font License, with their license files beside them. The opening image is a full-width before and after comparison of the launch photo; `site/public/compare.js` drives every comparison (a vertical swipe still scrolls the page on touch screens), and the page still works without it. Below 820 px the nav moves into a `<details>` menu that `site/public/menu.js` closes after a choice. Check changes at phone widths (320 to 430 px) as well as on desktop.
- The Worker (`site/worker/`) answers `Accept: text/markdown` on `/` with `index.md`, and adds `X-Robots-Tag: noindex` on every host except production, so previews stay out of search.
- The JSON-LD links the app to the author entity `https://abhipraya.dev/#person`, the same `@id` the portfolio uses. Keep it.
- SEO and AEO rules, enforced by `site/test/site.test.mjs`: one `h1`, the answer-first summary right under it, structured data that matches visible text (the FAQ word for word), alt text and dimensions on every image, no em dashes or middle dots, and never "MIT" or "PolyForm".
- Keep each fact in step with `README.md`: when features, models, requirements, or the license change, update `site/content.mjs` in the same PR.
- CI uses the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The token is used only by this repo and named "GitHub Actions: mugi-upscale site". It has the Workers Editor role on the account plus Workers Routes Write and Zone Read on `abhipraya.dev`. Editor can deploy and create previews, but cannot create or delete Workers or delete previews. Never reuse a local token in CI.
- Previews only get URLs because the Worker has `preview_urls: true` and already has a production deployment. A Worker with no production deployment serves no preview URLs.
- `site:smoke` expects `X-Robots-Tag: noindex` unless you pass `--production`, which instead checks that the page can be indexed. Use `--production` only for https://mugi.abhipraya.dev.
- Preview URLs on `workers.dev` are public. They carry `noindex`, but do not put anything private on the site.

## Docs

Keep the docs in step with the code in the same PR. When the app's UI or the CLI options change, update `README.md` (the "Use the app" steps, the Settings list, and the CLI table). When a command, CI job, build identity, or release step changes, update this file. When anything the homepage states changes, update `site/content.mjs`. `CLAUDE.md` is a symlink to `AGENTS.md`; edit `AGENTS.md`.
