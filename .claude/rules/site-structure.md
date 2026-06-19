# Site structure

The `snip-ai.github.io` repo is the **Jekyll** marketing + docs site for snip — an
org/user Pages site served at the **domain root** (`baseurl: ""`). Built via GitHub
Actions (`.github/workflows/pages.yml`), **not** the frozen `github-pages` gem:
Jekyll `~> 4.3`, kramdown/GFM, rouge, plugins `jekyll-feed` / `jekyll-seo-tag` /
`jekyll-sitemap`. Every push to `main` builds and deploys. Brand voice rules from the
sibling repo apply to all example copy: **lowercase `snip` always**, terse, mechanism
then payoff, no emoji, NET-honest. Install is **plugin-only** — never `brew`/`go`/
`cargo`/`curl | sh`/`snip init`.

## Page map

- **`index.html`** (`layout: home`) — the landing page. Hero + before/after + stats +
  surfaces. Hero/before-after copy is **inline HTML** in this file; stats and surfaces
  are looped from `_data/`.
- **`_docs/*.md`** — the `docs` collection. Output URL is `/docs/<name>/`
  (`collections.docs.permalink: /docs/:path/`). Front-matter defaults give every doc
  `layout: doc`. Current pages: `installation`, `slash-commands`, `read`, `bash`,
  `grep-glob`, `configuration`, `architecture`.
- **`docs/index.html`** — a `layout: null` redirect: `/docs/` → `/docs/installation/`
  (meta-refresh + canonical, `sitemap: false`).
- **`404.html`** — `layout: default`, `permalink: /404.html`, `sitemap: false`.

## Layouts (`_layouts/`)

- **`default.html`** — the HTML shell: `<head>` (via `head.html`) + skip-link +
  `header.html` + `<main id="main">{{ content }}</main>` + `footer.html`. Everything
  inherits this.
- **`home.html`** — `default` + raw `{{ content }}`. Used only by `index.html`.
- **`page.html`** — `default` wrapped in `.container > article.prose`
  (`--container-prose`); renders `page.title` as `<h1>`. The front-matter **default
  layout** for top-level pages.
- **`doc.html`** — `default` + the docs shell: `.docs-sidebar` (data-driven nav) +
  `.docs-content` (badges → `<h2>{{ page.title }}</h2>` → body → prev/next pager). The
  pager flattens `_data/docs_nav.yml` into an ordered list and matches `page.url`, so
  **a doc must be listed in `docs_nav.yml` to get a working prev/next**.

## Includes (`_includes/`)

- **`head.html`** — meta + `{%- seo -%}` (jekyll-seo-tag) + favicon (`logo.svg`/
  `logo.png`) + Google Fonts (Space Grotesk, IBM Plex Sans, JetBrains Mono) + the
  compiled `/assets/css/style.css` + `{%- feed_meta -%}`.
- **`header.html`** — brand wordmark `snip_` (blinking cursor span) + primary nav
  (`Home` / `Docs`; Docs points at `/docs/installation/`, active when the url contains
  `/docs/`) + license meta + GitHub button (`site.github_repo_url`).
- **`footer.html`** — a brand/blurb block plus three link columns (Docs / Project /
  Community), then a full-width bottom bar (license + tagline). Project/Community links
  are built from `site.github_repo_url`.

## Data (`_data/`)

- **`docs_nav.yml`** — the docs sidebar: a list of `{ title, items: [{ title, url }] }`
  sections. `url` is matched against each doc's output URL for the active-state
  highlight **and** drives the prev/next pager order. Sidebar order = file order here.
- **`surfaces.yml`** — the four surface cards on the home page: `{ name, hook,
  optimizer, desc }`. Rendered by the `surface-grid` loop in `index.html`.
- **`stats.yml`** — the home headline metrics: `{ value, label, note, bar, accent }`.
  `bar` (0–100) draws the fill bar (omit/0 = none); `accent: true` styles one card red.
  HTML-escape in `value` (e.g. `&lt;15ms`).

## Styles (`_sass/` → `assets/css/style.scss`)

`assets/css/style.scss` compiles to `/assets/css/style.css` and `@import`s the partials
**in this order** (order matters — tokens first, cascade after):

`_tokens` → `_base` → `_layout` → `_components` → `_syntax` → `_home` → `_docs`.

- **`_tokens.scss`** — the **single source** for design tokens, exposed as CSS custom
  properties on `:root`: color ramps (`--red-*`, `--ink-*`/`--slate-*`, `--term-*`),
  semantic surfaces/text/borders, type (`--font-*`, `--text-*`, weights, leading,
  tracking), spacing (4px grid `--space-1..10`), radii, shadows, motion, layout
  (`--container-wide` 1120px, `--container-prose` 720px, `--header-h`, `--sidebar-w`).
  Change a brand value **here only** and the whole site follows.
- **`_syntax.scss`** — rouge token colors on a dark terminal block, so fenced code in
  docs renders as a dark "terminal" panel matching `.terminal`.
- `_base` / `_layout` / `_components` / `_home` / `_docs` — element resets, page scaffold,
  shared components (buttons, badges, cards, terminals, callouts), and the home/docs
  page-specific styles. `assets/img/logo.svg` + `logo.png` are the pixel-crab mark.

## Common tasks

### Add a docs page

1. **Create `_docs/<name>.md`** with front-matter `title:` (the default layout `doc` is
   applied automatically — don't set it). Body is **kramdown/GFM**; fenced code blocks
   render as dark terminal panels (rouge + `_syntax.scss`). The slug becomes
   `/docs/<name>/`.
2. **Register it in `_data/docs_nav.yml`** under a section's `items` with `{ title, url:
   /docs/<name>/ }`. This is what puts it in the sidebar **and** the prev/next pager —
   an unregistered doc renders but is unreachable from the nav.

### Edit home content

- **Stats / surface cards** → edit the YAML in `_data/stats.yml` / `_data/surfaces.yml`.
  Edit data, not markup.
- **Hero, install snippet, before/after** → inline HTML in `index.html`. Keep the
  install copy exactly two lines: `/plugin marketplace add snip-ai/snip` then
  `/plugin install snip@snip`.

### Change a brand token

Edit the CSS custom property in **`_sass/_tokens.scss`** — one place, the whole site
follows. Don't hardcode hex/px in components; reference `var(--token)`.

### Doc badges

Add a `badges:` list to a doc's front-matter; each renders as a pill above the title:

```text
badges:
  - { text: "Surface", variant: accent }
  - { text: "29 languages", variant: dark }
  - { text: "Edit-safe", variant: success, dot: true }
```

`variant` defaults to `neutral` (in use: `accent` / `neutral` / `dark` / `success`);
`dot: true` prepends a status dot.

### Navigation

- **Top nav (Home / Docs)** is hardcoded in `_includes/header.html`.
- **Docs sidebar** is data-driven via `_data/docs_nav.yml` — never edit `doc.html` to add
  a link; add it to the data file.

## Brand system

The full brand guide, tokens, and component specimens live in the **`snip-design`
skill** (`.claude/skills/snip-design/readme.md`) — invoke **`/snip-design`** for any
visual/design work. `_sass/_tokens.scss` is the site's port of those tokens; keep the
two in sync when the design system moves.
