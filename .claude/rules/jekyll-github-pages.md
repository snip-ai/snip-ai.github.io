# Jekyll on GitHub Pages

This is `snip-ai.github.io` — the Jekyll marketing + docs site for **snip**, deployed
to GitHub Pages. It is a **user/org Pages site**, so it serves at the domain **root**
(`https://snip-ai.github.io/`), not under a project subpath.

## Build & deploy = GitHub Actions

- **Deploy happens in CI, not the legacy `github-pages` gem.** `.github/workflows/pages.yml`
  runs Ruby `3.3` + `bundle exec jekyll build` + `upload-pages-artifact` + `deploy-pages`.
- **Push to `main` → auto-deploy.** The workflow also has `workflow_dispatch` for manual runs.
  `concurrency: pages` with `cancel-in-progress: false` protects an in-flight production deploy.
- **One-time setup:** repo → Settings → Pages → Source → **"GitHub Actions"**. Without this the
  workflow's `deploy-pages` step has nowhere to publish.
- **`JEKYLL_ENV: production`** is set in CI — `jekyll-seo-tag` and `jekyll-feed` only emit full
  output under production, so local dev output will look lighter. That's expected.
- **Never touch `_site/`.** It's generated output, gitignored. Edit sources, let CI rebuild.

## baseurl is "" — always use the URL filters

- `_config.yml` sets `baseurl: ""` and `url: "https://snip-ai.github.io"`. The site lives at root.
- **Never hardcode site-absolute paths** like `href="/assets/css/style.css"`. Always pipe through
  `relative_url` (internal links/assets) or `absolute_url` (canonical/feed/social URLs):
  `href="{{ '/assets/css/style.css' | relative_url }}"`.
- **Why it matters:** CI builds with `--baseurl "${{ steps.pages.outputs.base_path }}"`, so Pages
  injects the base path at build time. The filters resolve correctly under any base; raw `/paths`
  silently break if that ever changes. Every existing template already does this — match it.

## Plugins — keep two lists in sync

- **`_config.yml` `plugins:` and the `Gemfile` `:jekyll_plugins` group must agree.** Adding a plugin
  means editing **both**. In use: `jekyll-feed`, `jekyll-seo-tag`, `jekyll-sitemap`.
- Jekyll is `~> 4.3` (modern **dart-sass**), deliberately not the frozen `github-pages` gem — that's
  why CI builds instead of letting Pages build. Plugins outside the GitHub-Pages allowlist are fine
  because **we** run the build.

## SEO / feed / sitemap

- **`jekyll-seo-tag`** renders from `{%- seo -%}` in `_includes/head.html`. It reads page
  `title:`/`description:` front-matter plus `url:`/`repository:`/`author:`/`lang:` from `_config.yml`.
  **Give every page meaningful `title:` and `description:` front-matter** — that's the SEO surface.
- **`jekyll-feed`** renders `{%- feed_meta -%}` in `_includes/head.html` and generates `/feed.xml`.
- **`jekyll-sitemap`** auto-generates `/sitemap.xml` — no template hook needed.
- Don't duplicate `<title>`/`<meta description>`/canonical tags by hand; `seo` owns them.

## Pages, collections, permalinks

- **`permalink: pretty`** → clean directory-style URLs (`/docs/read/`, not `.html`).
- **`docs` collection** (`output: true`, `permalink: /docs/:path/`) holds the documentation under
  `_docs/*.md`. Front-matter defaults apply `layout: doc` to docs, `layout: page` site-wide.
- **`404.html`** at the repo root is served automatically by Pages on unknown paths.

## Local dev

- **Ruby/Bundler are not installed natively on this Windows machine.** Local preview runs via
  **Docker** — `docker compose up` (see `docker-compose.yml`) pulls `ruby:3.3`, runs `bundle install`
  into a cached volume, then `jekyll serve --host 0.0.0.0 --force_polling --livereload` →
  `http://localhost:4000`. `--force_polling` is required because file-change events don't cross the
  Windows bind mount. `docker compose down` stops it.
- **Native alternative** (if Ruby 3.x + Bundler get installed): `bundle install` →
  `bundle exec jekyll serve --livereload`. The `Gemfile` already carries the Windows bits
  (`wdm`, `tzinfo-data`) for that case.
- **`_config.yml` changes require a server restart** — livereload does not pick them up
  (with Docker: `docker compose restart`, or Ctrl-C and `docker compose up` again).

## Build excludes & gitignore

- `_config.yml` `exclude:` keeps non-site files out of the build: `Gemfile`, `Gemfile.lock`,
  `vendor`, `node_modules`, `README.md`, `CLAUDE.md`, `docker-compose.yml`, `.github`, `.claude`,
  `LICENSE`. **Dotfolders (`.github`, `.claude`) are auto-excluded** — listed for clarity.
- **Adding a top-level non-site file?** Add it to `exclude:` or it ships to production.
- Gitignored build artifacts: `_site/`, `.jekyll-cache/`, `.jekyll-metadata`, `vendor/`, `.bundle/`,
  `node_modules/`, and **`Gemfile.lock`**.
- **`Gemfile.lock` is currently gitignored** (CI uses `bundler-cache: true`, which re-resolves it).
  Consider committing it to make CI builds byte-reproducible — a tradeoff worth weighing, not a
  hard rule; the bundler cache works fine without it.

## Sass & assets

- `sass: { style: compressed }`, `_sass/*` compiled via `assets/css/style.scss` → `style.css`.
- Fonts load from Google Fonts with `preconnect` to `fonts.googleapis.com`/`fonts.gstatic.com`.
- **Keep assets light.** The brand is text/ASCII and the pixel-crab logo — favour SVG, avoid heavy
  imagery. No webfont sprawl beyond the existing IBM Plex Sans / JetBrains Mono / Space Grotesk set.

## Writing copy for this site

- **lowercase `snip` always**, even sentence-initial. Terse, technical, honest, engineer-to-engineer:
  mechanism then payoff. No emoji in product copy.
- **Distribution is plugin-only.** The only install copy allowed:

      /plugin marketplace add snip-ai/snip
      /plugin install snip@snip

  Never write `brew install`, `cargo install`, `go install`, `curl | sh`, `npm i`, `snip init`, or
  `snip self-update` — wrong for this product. No separate installer; never patches `settings.json`.
- Slash-commands: `/snip-gain` `/snip-status` `/snip-config` `/snip-enable` `/snip-disable` `/snip-update`.
- **Numbers are NET-honest.** Use the site's established figures (29 languages, `<15ms` hot path,
  ~78–80% Grep/find reduction, 30–70% per code read, v0.3.0, Apache-2.0). **Never "up to 95%".**
- Brand tokens and the full guide live in `.claude/skills/snip-design/readme.md`.
