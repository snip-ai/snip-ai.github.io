# Content voice

How to write copy and docs for the snip site (`snip-ai.github.io`) on-brand. The
full guide is [`.claude/skills/snip-design/readme.md`](../skills/snip-design/readme.md)
("CONTENT FUNDAMENTALS"); this file is the scannable version for writing prose.
**Source of truth for every product fact and number is the snip repo**
(`C:\DEVS\perso\snip` / <https://github.com/snip-ai/snip>): `README.md`, `CLAUDE.md`,
`docs/BENCHMARKS.md`. Don't invent metrics — check there.

## The name

- **`snip` is always lowercase** — even sentence-initial. "snip sits between the
  tool and the model." Never `Snip`, never `SNIP`, not in headings, not in alt text.
- **Back-tick anything CLI:** subcommands, slash-commands, config paths, hooks
  (`/snip-gain`, `optimizers.read.mode`, `PostToolUse`, `edit-fix`). The prose name
  `snip` is *not* back-ticked.

## Voice

- **Terse, technical, precise, intellectually honest.** Engineer-to-engineer. State
  a mechanism and a number, then stop. No marketing adjectives, no hype, no filler.
- **Lead with the mechanism, then the payoff.** Not "save tokens!" but "strips
  comments on Read via tree-sitter — 30–70% per code read." The *how* earns the *what*.
- **Honesty is the differentiator.** Volunteer the caveat. The wedge is the figure
  no competitor publishes, so the copy that names the limit wins the trust.
- **Punchy fragments as closers.** "zero markdown injected." "Hooks always exit 0."
  "If optimization fails, return the original output unchanged." Earn them — one per
  passage, not a tic.
- **Person:** address "your context window", "your Edits", "the model". The tool
  speaks for itself ("snip rewrites first, then spills…"). "we" is rare and editorial.

## Numbers — real, bounded, NET

- **Use the published, bounded figures. Never round up, never "up to 95%".**
  - **29 languages** on Read (tree-sitter, Edit-safe).
  - **`<15ms`** hot path (no SQLite/tiktoken on the path).
  - **~78–80%** Grep/`find` reduction (structural rewrite). The site renders this `~80%`.
  - **30–70% per code read**; Read `high` mode tops out around **~46%** on the bench
    corpus. Density-dependent — a pure data table yields ~8%, comment-rich logic ~46%.
  - **v0.3.0**, **Apache-2.0**.
- **Percentages are ±, not to the digit.** `docs/BENCHMARKS.md` says this literally:
  counts use the `bytes/4`-class `estimate_tokens` heuristic, not an exact tokenizer,
  so numbers are directionally honest, not billing-exact. Hedge with `~` and ranges.
- **Always frame savings as NET — and say so.** NET = input saved − induced re-read
  cost (the spilled-output recovery). Gross per-surface figures exist (the bench
  table), but the headline number snip stands behind is the NET one `gain` reports.
  Net-token honesty is the wedge no competitor publishes; name it every time savings
  come up. If you cite a gross figure, label it gross.

## Distribution — plugin-only

- **The only install copy allowed**, verbatim:

  ```text
  /plugin marketplace add snip-ai/snip
  /plugin install snip@snip
  ```

  Install **and** updates both flow through the plugin.
- **Hard ban — never write any of these.** They are wrong for this product:
  `brew install`, `go install`, `cargo install`, `curl | sh`, `npm i`, `snip init`,
  `snip self-update`.
- **No separate installer; snip never patches `settings.json`.** On first run the
  plugin downloads the prebuilt binary, verifies its checksum, installs it under the
  OS data dir; hooks run it by absolute path. To remove it, uninstall the plugin.

## What to explain, and how

- **Surfaces & hooks are the unit of explanation.** The four token-heavy surfaces —
  **Read · Bash · Grep · Glob** — wired via Claude Code hooks (`PreToolUse` /
  `PostToolUse`). Explain a feature by naming its surface, its hook, and its optimizer
  (`read` / `command` / `search`).
- **Slash-commands are how users talk to it.** `/snip-gain` · `/snip-status` ·
  `/snip-config` · `/snip-enable` · `/snip-disable` · `/snip-update`. Use these for
  user-facing actions; use subcommands (`read-hook`, `edit-fix`, `resolve`, …) only
  in internals/contributor docs.
- **No markdown is injected into the model's context** — say this plainly; it's the
  core mechanism. snip compacts the tool *output*, not by adding prose.

## Casing

- **Title Case** for doc section headers — `Quick Start`, `How It Works`, `Platforms`.
- **Sentence case** in UI strings and callout bodies.
- **Mono lowercase** for everything CLI/slash-command — `/snip-gain`, `read-hook`,
  `optimizers.read.mode`. Never title-case a command.

## No emoji

- **None in product copy.** Personality is carried by the pixel crab, ASCII/box-art,
  terminal windows, and real before/after diffs. The `🦀` in the design README is
  editorial only. Status glyphs (`✓ ✕ ! ›`) used in callouts are fine — they're UI,
  not emoji.

## Reusable vocabulary

Reach for the house terms; they keep copy consistent and on-message:

- **unified token/context optimizer** (the one-liner)
- **zero markdown injected**
- **net-token honesty** / **NET** (input saved − induced cost)
- **AST-editable compaction** · **Edit-safe** · **byte-identical**
- **recoverable overflow** (rewrite first, then spill, then count the re-read)
- **declarative, no regex no scripting**
- **the model gets the same signal**

## Quick checklist before you publish a page

- `snip` lowercase everywhere, including the first word of a sentence.
- Every metric traceable to `README.md` / `CLAUDE.md` / `docs/BENCHMARKS.md`; ranges
  hedged with `~`; no "up to 95%".
- Savings framed as NET, with the caveat volunteered.
- Install copy is the two plugin lines and nothing else; no banned install verb anywhere.
- Headers Title Case, commands mono lowercase, no emoji in product copy.
