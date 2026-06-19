# snip-ai.github.io

The marketing + documentation site for **[snip](https://github.com/snip-ai/snip)** —
the unified token/context optimizer for Claude Code. Built with **Jekyll 4** and
deployed to **GitHub Pages via GitHub Actions**.

## Run locally

**With Docker (no Ruby needed):**

```bash
docker compose up          # → http://localhost:4000  (Ctrl-C to stop)
docker compose down        # stop + remove the container
```

First run pulls `ruby:3.3` and resolves the `Gemfile` (a few minutes); gems are cached
in a named volume, so later runs start fast. Live-reload is on. See `docker-compose.yml`.

**With a native Ruby toolchain** (Ruby 3.x + Bundler):

```bash
bundle install
bundle exec jekyll serve --livereload
# → http://localhost:4000
```

## Deploy

Push to `main`. The workflow in `.github/workflows/pages.yml` builds the site and
publishes it.

**One-time setup:** in the repo, go to **Settings → Pages → Build and deployment →
Source → "GitHub Actions"**. No other configuration is needed.

## Structure

```
_config.yml              site config (title, plugins, collections)
Gemfile                  Jekyll 4 + plugins
index.html               landing page (layout: home)
_docs/                   documentation collection → /docs/<name>/
  installation.md  slash-commands.md  read.md  bash.md
  grep-glob.md     configuration.md   architecture.md
docs/index.html          redirect /docs/ → /docs/installation/
404.html
_layouts/                default · home · page · doc
_includes/               head · header · footer
_data/
  docs_nav.yml           documentation sidebar (sections → pages)
  surfaces.yml           the four optimized surfaces (home)
  stats.yml              headline metrics (home)
_sass/                   tokens · base · layout · components · syntax · home · docs
assets/
  css/style.scss         imports the _sass partials
  img/logo.svg           the pixel-crab logo
```

## Editing content

- **Docs pages** live in `_docs/`. Add a page → add it to `_data/docs_nav.yml` so it
  appears in the sidebar (and in the prev/next pager). Front-matter `badges:` render
  the pills above the title.
- **Home page** data (stats, surfaces) lives in `_data/` — edit YAML, not markup.
- **Design tokens** (colours, type, spacing) live in `_sass/_tokens.scss` as CSS
  custom properties. Change them in one place and the whole site follows.

## Notes

- Fonts (Space Grotesk · IBM Plex Sans · JetBrains Mono) load from Google Fonts.
- Fenced code blocks render as dark "terminal" panels via `_sass/_syntax.scss`.
- This site's design is generated from the **snip design system**; see that project
  for the full brand guide, component specimens, and tokens.
