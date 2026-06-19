---
title: Languages
description: The 29 languages snip compacts on Read, their file extensions, and what "supported" means — comment stripping and Edit-safe code collapse.
badges:
  - { text: "Reference", variant: accent }
  - { text: "29 languages", variant: dark }
---

snip compacts your Read tool output for **29 languages**. On a Read, it parses the file with a real language grammar, strips the comments, and — in higher modes — collapses code, so the file costs your context window fewer tokens. This page lists every supported language with its common extensions, and explains what "supported" actually buys you.

For how the compaction works and how to change its strength, see [Read]({{ '/docs/read/' | relative_url }}).

## What "Supported" Means

A *surface* is a tool snip optimizes; Read is one of them. When you Read a file in a supported language, snip:

- **Strips comments and docstrings** in `soft` mode (the default), leaving every remaining byte of code identical.
- **Can also collapse code** in `medium` and `high` mode, for an extra reduction on top.
- **Stays Edit-safe in every mode.** Your Edits keep applying to the real file — snip maps the compacted view the model saw back to the actual bytes automatically. You never run a recovery command by hand.

Savings are density-dependent: comment-rich logic shrinks a lot, a near-pure data table barely at all. The published range is **~30–70% per code read** — a **gross**, per-read figure. Your **NET** savings (input saved minus any induced re-read cost) are typically lower — never higher — and are the figure `/snip-gain` reports. Token counts are a fast estimate, not exact billing, so treat the percentages as ±.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Edit-safe by default</div>
    <div class="callout__body">In <code>soft</code> mode snip changes nothing but comments, so any non-comment text you copy out of a Read still matches the file verbatim and your Edits just work.</div>
  </div>
</div>

## The 29 Languages

Each row lists the common extensions snip recognizes for that language.

| Language | Extensions |
|---|---|
| Rust | `.rs` |
| Python | `.py`, `.pyi` |
| JavaScript | `.js`, `.mjs`, `.cjs`, `.jsx` |
| TypeScript | `.ts`, `.mts`, `.cts` |
| TSX | `.tsx` |
| Go | `.go` |
| C | `.c`, `.h` |
| C++ | `.cpp`, `.cc`, `.cxx`, `.hpp`, `.hh`, `.hxx` |
| Java | `.java` |
| Ruby | `.rb` |
| Bash | `.sh`, `.bash` |
| C# | `.cs` |
| PHP | `.php` |
| CSS (incl. SCSS) | `.css`, `.scss` |
| Lua | `.lua` |
| Elixir | `.ex`, `.exs` |
| Kotlin | `.kt`, `.kts` |
| Scala | `.scala`, `.sc` |
| YAML | `.yaml`, `.yml` |
| TOML | `.toml` |
| SQL | `.sql` |
| HTML | `.html`, `.htm` |
| Swift | `.swift` |
| Dart | `.dart` |
| R | `.r`, `.R` |
| Zig | `.zig`, `.zon` |
| Julia | `.jl` |
| Haskell | `.hs`, `.hs-boot` |
| Objective-C | `.m`, `.mm` |

## First Matching Extension Wins

An extension maps to exactly one language — the first match wins. The clearest case is `.h`: snip treats it as **C**, not C++. If a file's extension isn't one snip recognizes, the Read passes through untouched.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Code-collapse coverage</div>
    <div class="callout__body">In <code>medium</code> and <code>high</code> mode, the deeper code collapse applies to brace-style languages (Rust, C, C++, Java, C#, CSS, Swift, Dart, R, Zig, Julia, Objective-C). Other languages get a lighter whitespace pass, and Python uses an indent-aware collapse. Comment stripping works for all 29 in every mode.</div>
  </div>
</div>

## Languages Not on the List

If a file is in a language snip doesn't support — for example **Markdown**, **Perl**, or **Groovy** — the Read is **pass-through**: you get the original output, unchanged, with no compaction. Nothing breaks; the file simply isn't compacted. The same happens for an unknown extension or any file larger than about 1 MB (skipped to protect the fast Read path).

## See Also

- [Read]({{ '/docs/read/' | relative_url }}) — the modes (`soft` / `medium` / `high`), and how compaction and Edit-safety work.
- [Configuration]({{ '/docs/configuration/' | relative_url }}) — set the Read mode with `optimizers.read.mode`.
