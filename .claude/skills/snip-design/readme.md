# snip — Design System

> **snip** is a **unified token/context optimizer for Claude Code** — one native Rust binary, shipped as a **Claude Code plugin**, that compacts every token-heavy tool surface (**Read · Bash · Grep · Glob**) through hooks, with **zero markdown injected** into the model's context. It strips comments from source on Read (AST-based, 29 languages, code lines kept byte-identical so Edits still apply), rewrites repetitive Grep/Bash output, and spills overflow recoverably — then reports **NET** token savings (input saved − induced re-read cost), not an inflated gross number.

This design system powers the **snip GitHub Pages site** — `snip-ai.github.io`, a **Jekyll** site — covering presentation, installation, usage, technical and contributor docs, plus any other branded snip artifact (slides, mocks, READMEs).

The brand mascot is a **pixel-art red crab** 🦀 — crabs *snip*, and snip snips the dead weight out of your context window.

---

## Sources used

Built directly from the canonical repos (re-import them to push fidelity further):

- **`snip-ai/snip`** — the Rust source of truth. <https://github.com/snip-ai/snip> · Apache-2.0. README, `CLAUDE.md`, `docs/BENCHMARKS.md`, `docs/competitive.md`, `.claude-plugin/marketplace.json`, and `plugins/snip/` (the Claude Code plugin: `hooks.json`, slash-command defs) all informed this system.
- **`snip-ai/snip-ai.github.io`** — the **target** GitHub Pages repo (Jekyll). Currently empty; this is the site this design system dresses. <https://github.com/snip-ai/snip-ai.github.io>
- **Logo**: `uploads/logo.svg` → `assets/logo.svg` (pixel-art crab, 320×320, `crispEdges`).

> Owner: **Aymeric Pasco**. Version at capture: **v0.3.0** (P0–P6 done). Note: an unrelated Go project also named `snip` exists — ignore it; this brand is the Rust Claude-Code-plugin optimizer above.

---

## CONTENT FUNDAMENTALS — how snip writes

**Voice.** Terse, technical, precise, intellectually honest. Engineer-to-engineer. It states a mechanism and a number, then stops. Its signature move is *honesty as a differentiator* — it volunteers the caveat.

- **Lowercase product name, always:** `snip`, never "Snip" or "SNIP" (even sentence-initial in body copy: "snip sits between…").
- **Lead with the mechanism, then the payoff.** "compacts every token-heavy tool surface … with **zero markdown injected**." Numbers are real and bounded (`30–70%` per code read, `~78–80%` on Grep/`find`), never "up to 95%".
- **NET-honesty is the wedge.** Always frame savings as **NET** (input saved − induced cost), and say so. "the figure no competitor publishes." Treat percentages as **±, not to the digit** — the benchmarks doc literally says this. Don't overclaim.
- **Surfaces & hooks are the unit of explanation.** Read / Bash / Grep / Glob, wired via Claude Code hooks (`PreToolUse` / `PostToolUse`). Slash-commands (`/snip-gain`, `/snip-status`, …) are how users talk to it.
- **Distribution is plugin-only.** "install **and** updates both flow through the plugin." Never write "brew install", "go install", "curl | sh", or "snip init" — those are wrong for this product. Install is: `/plugin marketplace add snip-ai/snip` → `/plugin install snip@snip`.
- **Person:** addresses "your context window", "your Edits", "the model". Rarely "we"; the tool speaks for itself ("snip rewrites first, then spills…").
- **Casing:** Title Case for doc section headers (`Quick Start`, `How It Works`); sentence case in UI. Mono lowercase for everything CLI/slash-command.
- **Punchy fragments as closers:** "zero markdown injected." "Hooks always exit 0." "If optimization fails, return the original output unchanged."
- **Emoji:** none in product copy. Personality comes from the crab and ASCII/box-art. The 🦀 in this README is editorial.
- **Vocabulary to reuse:** "unified token/context optimizer" · "zero markdown injected" · "net-token honesty" · "AST-editable compaction" · "recoverable overflow" · "Edit-safe" · "declarative, no regex no scripting" · "byte-identical" · "the model gets the same signal".

---

## VISUAL FOUNDATIONS

The aesthetic is **developer-terminal-meets-clean-docs**: a crisp light reading surface punctuated by dark terminal windows that carry the personality. Restrained, technical, fast-feeling — a fitting skin for a `<15 ms` hot-path Rust binary.

- **Color.** A two-pole palette pulled straight from the logo: **crab red** (`--red-500 #E5392E`, with coral `#FF7D6E` and deep shells down to `#5E130E`) as the single accent, and a **slate-blue neutral ramp** (the crab's claws: `#566270 → #A7B4C2 → #EEF3F8`) that bottoms out in near-black **ink** (`#14181B`, `#1E2327` — the terminal void). Red is used *sparingly* — CTAs, the wordmark cursor, one stat, accent rules. Slate does the structural work. Terminal/diff output adds ANSI-style **green** (`#4ECB71` saved/kept), **amber** (warn), **cyan** (info), **violet** (sparklines).
- **Type.** **Space Grotesk** (display/headings — technical-geometric, tight `-0.02em` tracking), **IBM Plex Sans** (body & docs — developer-neutral, 1.5–1.65 leading), **JetBrains Mono** (the native voice — commands, slash-commands, code, ASCII dashboards, badges, button labels, eyebrows). When in doubt, mono. Headings heavy (700) and tightly tracked; body calm.
- **Spacing.** 4px base grid (`--space-1..10`). Marketing sections breathe (`64–96px` vertical rhythm); docs are denser. Reading column caps ~720px.
- **Backgrounds.** Mostly flat — `--paper #FBFCFD` light, `--ink-900` dark. **No gradients**, no photography, no illustration washes. Texture comes from **ASCII/box-drawing art** (`│ ─ ┌ ┘ █ ▇ ░ ▁▃▅▇`) inside terminal windows and from monospace tables/diffs. The crab is the only "image".
- **Animation.** Minimal and functional. Fast (`120–200ms`), `ease-out` (`cubic-bezier(.22,1,.36,1)`). No bounces, no parallax, no infinite loops. Buttons brighten on hover and nudge `1px` down on press. That's the whole motion vocabulary.
- **Hover states.** Buttons: `filter: brightness(1.08)`. Links: shift toward coral (`--red-400`). Nav items: color darkens + red underline/left-rule appears.
- **Press states.** `translateY(1px)` — a small physical click. No scale-down.
- **Borders.** Crisp **1px hairlines** in slate (`--border-subtle #E3EAF1`, `--border-default #C9D3DD`); `--border-dark #3A434C` inside terminals. The tool feel comes from honest thin lines, not heavy outlines.
- **Shadows.** Soft, slate-tinted, low-drama (`--shadow-xs..lg`, all `rgba(20,24,27,…)`). The exception is `--shadow-terminal` — a deeper cool lift that floats terminal windows; `--shadow-accent` (a crab-red glow) is reserved for a primary CTA on dark.
- **Corner radii.** Small and square-ish — a CLI brand. `3px` badges/inline-code, `5px` buttons/inputs, `8px` cards, `12px` terminal windows. `pill` only for tags/badges.
- **Cards.** White surface, `8px` radius, 1px subtle hairline, `--shadow-xs`. Quiet containers — content (numbers, mono, diffs) carries the weight. **No colored left-border accent cards.**
- **Terminal windows** are the hero component: `--ink-800` body, `--ink-900` title bar with three traffic-light dots + a centered mono label, monospace content where box-art and diffs render verbatim. This is where snip's personality lives — show real tool output, a before/after Read compaction, or the `gain` report.
- **Transparency / blur.** Used once: the sticky header is `rgba(251,252,253,0.85)` + `backdrop-filter: blur(10px)`. Otherwise surfaces are opaque.
- **Imagery vibe.** Essentially none, by design. The brand is text, numbers, diffs, and one charming pixel crab. Cool slate + one warm red.

---

## ICONOGRAPHY

snip's repo ships **no icon set** — its visual language is **typographic and ASCII-driven**, so this system follows suit:

- **The crab logo** (`assets/logo.svg`) is the one true graphic — pixel-art, `image-rendering: pixelated`, used at 30–96px. Never recolor or smooth it.
- **ASCII / Unicode box-drawing as "icons":** `│ ─ ┌ ┐ └ ┘ ├ ┤ ═` for diagrams (surface → hook → optimizer pipelines), `█ ▇ ▅ ▃ ▁ ░` for bars, `▁█▇` for sparklines, `+ -` (green/red) for diff lines, `✓ ✕ ! ›` for status glyphs, `★` for stars, `$` (coral) as the shell prompt and `›`/`/` for slash-commands. Deliberate — they hold the terminal aesthetic and add zero asset weight.
- **No emoji** in product UI (the crab covers personality).
- **If you need line icons** (rare — copy/external-link affordances on the docs site), use **Lucide** (<https://lucide.dev>) at `1.75px` stroke to match the crisp-hairline feel — **a flagged substitution**, since the repo provides none. Prefer mono glyphs first.
- Status colors map to the terminal palette: green = saved/kept/pass, amber = warn, cyan = info, red = danger/primary.

---

## VISUAL — fonts substitution note

snip ships no custom typeface. **Space Grotesk + IBM Plex Sans + JetBrains Mono are chosen matches** (loaded via Google Fonts in `tokens/fonts.css`), picked to read as a modern terminal-tool brand. **If you have brand fonts, drop the files in and swap the `@import` — please send them so we can lock this in.**

---

## Index — what's in this system

**Root**
- `styles.css` — the single entry point consumers link. `@import`s the four token files.
- `readme.md` — this guide. · `SKILL.md` — Agent-Skill front-matter (works as a Claude Code skill).

**`tokens/`** (all reachable from `styles.css`)
- `colors.css` — crab-red scale, slate/ink neutrals, terminal accents, semantic aliases.
- `typography.css` — families, 1.250 type scale, weights, leading, tracking.
- `spacing.css` — 4px spacing scale, radii, borders, shadows, motion, layout widths.
- `fonts.css` — Google Fonts `@import` (substitution; see note).

**`assets/`** — `logo.svg` (pixel crab master) · `logo.png` (320×320 raster fallback).

**`components/core/`** — reusable React primitives (namespace `window.SnipDesignSystem_f68b89`)
- `Button` · `Badge` · `Terminal` (signature) · `CommandLine` (copyable command / slash-command) · `StatCard` · `Callout`. Plus `core.card.html` (Components specimen).

**`guidelines/`** — foundation specimen cards: color (red / slate / terminal), type (display / body / mono / scale), spacing (scale / radii / elevation), brand (logo).

**`ui_kits/website/`** — the snip marketing + docs site (the `snip-ai.github.io` design), interactive
- `index.html` — mounts the site; toggle **Home ⇆ Docs** in the header.
- `Site.jsx` — shell (sticky header nav + footer). · `Landing.jsx` — hero, before/after Read compaction, NET-savings stats, the four surfaces. · `Docs.jsx` — wiki-style sidebar + content (Install, Slash-commands, Surfaces, Configuration).

**Starting points:** `Button`, `Terminal`, and the website screen are tagged for consuming projects.
