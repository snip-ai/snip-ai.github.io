# snip-ai.github.io — the snip marketing + docs site

This repo is the **Jekyll 4** marketing + documentation site for **snip**, deployed to
**GitHub Pages via GitHub Actions** (an **org/user site** — `snip-ai.github.io`, served at
the **domain root**, `baseurl: ""`). The site was built from the snip design system and lives
at the repo **root** (not in `docs/` or `gh-pages`). You edit source here; Actions builds and
publishes. You are working on the *site*, not the product — product facts come from `../snip`.

## What snip is

snip is a unified token/context optimizer for Claude Code — one native Rust binary, shipped as
a **Claude Code plugin**, that compacts Read / Bash / Grep / Glob output through hooks with
**zero markdown injected** into the model's context, and reports **NET** savings (input saved −
induced re-read cost). Write the product name **lowercase `snip` always** — even sentence-initial.

## Orientation

- **Site root = repo root.** Landing page is `index.html`; `404.html` is the not-found page.
- **Docs** are the `docs` collection in `_docs/*.md` (`installation`, `slash-commands`, `read`,
  `bash`, `grep-glob`, `configuration`, `architecture`) → output at `/docs/:path/`. The sidebar
  is **`_data/docs_nav.yml`** (sections → pages, `url` matched for the active item).
- **Home data** (stats, surfaces) lives in `_data/` — `stats.yml`, `surfaces.yml`.
- **Layouts** `_layouts/` (`default`, `page`, `doc`, `home`); partials `_includes/`
  (`head`, `header`, `footer`).
- **Styling** is Sass in `_sass/`; entry point `assets/css/style.scss` `@import`s the partials.
  **Brand tokens live in `_sass/_tokens.scss`** — edit there, not inline.
- **Brand system** = the `/snip-design` skill in `.claude/skills/snip-design/` (tokens, voice,
  components, the `ui_kits/website` reference). Read it before any visual/copy work.

## Commands

```bash
docker compose up                       # local preview → http://localhost:4000 (no Ruby needed)
bundle exec jekyll serve --livereload   # alternative, if a native Ruby toolchain is installed
```

- **Ruby is not installed natively on this machine** — `bundle`/`jekyll` fail unless set up.
  Local preview runs via Docker (`docker-compose.yml`, the `ruby:3.3` image). See
  `.claude/rules/jekyll-github-pages.md` before assuming a build is broken.
- **Deploy = push to `main`.** `.github/workflows/pages.yml` runs `jekyll build` (Ruby 3.3,
  `JEKYLL_ENV=production`) and publishes via `actions/deploy-pages`. No manual step.
- **Never edit `_site/`** — it is generated output and overwritten every build.

## Hard rules (non-negotiable)

- **Lowercase `snip`** everywhere in copy, always — never "Snip"/"SNIP".
- **Plugin-only install.** The one correct install copy is:
  `/plugin marketplace add snip-ai/snip` then `/plugin install snip@snip`.
  **NEVER** write `brew install` / `go install` / `cargo install` / `curl | sh` / `npm i`, nor
  `snip init` / `snip self-update` — all wrong for this product. No separate installer.
- **NET-honest, bounded numbers.** 29 languages, `<15ms` hot path, `~78–80%` Grep/`find`
  reduction, `30–70%` per code read; v0.3.0, Apache-2.0. **Never "up to 95%"**; treat
  percentages as ± (not to the digit). Don't invent metrics.
- **No emoji in product copy** — personality is the pixel crab + ASCII/box-art.
- **Links/assets use the `relative_url` filter** (e.g. `{{ '/docs/' | relative_url }}`) so paths
  resolve under the Actions-provided base path. Never hardcode absolute site paths.
- **Keep `_config.yml` `plugins:` ↔ `Gemfile` in sync** (today: `jekyll-feed`,
  `jekyll-seo-tag`, `jekyll-sitemap`). Adding one means editing both.

## Detailed rules

See `.claude/rules/` for the as-built specifics:
- `jekyll-github-pages.md` — Ruby/bundler setup, the Actions build, `baseurl`/`relative_url`,
  plugin↔Gemfile sync, what not to touch (`_site/`).
- `content-voice.md` — the snip voice, lowercase rule, install copy, bounded/NET numbers.
- `site-structure.md` — collections, `_data` shapes, layouts/includes, Sass partials, nav.

For full brand/visual guidance (color, type, components, terminal windows) use the
**`/snip-design`** skill in `.claude/skills/snip-design/`.

## Source of truth

Product facts, numbers, and behavior come from the **snip repo** (github.com/snip-ai/snip,
locally **`../snip`**): `README.md`, `CLAUDE.md`, and `docs/`. When a metric or claim is in
question, read it there — **do not invent or round-up metrics** to make the marketing land.
