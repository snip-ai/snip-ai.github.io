---
title: Overview
description: snip is a token/context optimizer for Claude Code — one plugin that compacts Read, Bash, Grep, and Glob output, with zero markdown injected.
badges:
  - { text: "Getting started", variant: accent }
  - { text: "v0.3.0", variant: neutral }
  - { text: "Apache-2.0", variant: dark }
---

## What snip Is

snip is a unified token/context optimizer for Claude Code. It ships as a single Claude Code plugin wrapping one native binary, and it shrinks the output of the tools Claude Code uses most — Read, Bash, Grep, and Glob — before that output reaches the model.

It does this through Claude Code **hooks**: callbacks Claude Code fires around a tool. snip sits between the tool and the model and rewrites the tool *output* — not your files, and not the model's prose. The result is fewer tokens spent on noise, and more of your context window left for the work.

## The Problem

Every time Claude Code reads a file, runs a command, or searches your repo, the full result lands in your context window. A `find` over a large tree, a verbose `cargo` log, a code file thick with comments — most of those tokens are not signal the model needs, but you pay for all of them, and they crowd out the rest of the conversation.

snip compacts that output at the source. The model gets the same signal; you keep the tokens.

## The Mental Model

snip wraps four token-heavy **surfaces** (the tools it can touch) and wires each to a Claude Code hook:

| Surface | Hook | What snip does |
|---|---|---|
| Read | `PostToolUse` | strips comments, optionally collapses code |
| Grep / Glob | `PostToolUse` | groups by file and directory, dedupes, truncates |
| Bash | `PreToolUse` | runs the command, then compacts recognized output |

When one of these tools runs, snip's hook fires, rewrites the output, and hands the smaller version back to Claude Code. The model never sees snip itself — no banner, no prose, no instructions. **zero markdown injected.**

```text
tool runs  ──▶  snip hook compacts the output  ──▶  model sees the smaller version
```

## What Makes It Different

- **Multi-surface.** snip optimizes Read *and* Bash *and* Grep/Glob in one tool — not just one of them.
- **AST-editable compaction.** On Read, snip can compact the first read of your code without breaking the model's later Edits. snip maps the compacted text the model saw back to the real bytes automatically, so an Edit still applies to the file on disk. This is **Edit-safe**, in every Read mode.
- **Recoverable overflow.** When output is still too large after compaction, snip does not truncate and lose the rest. It rewrites first, shows a bounded view, and **spills** the full optimized output to a session file with a one-line breadcrumb — so the model can read the rest only if it actually needs it. Nothing is thrown away.
- **NET-token honesty.** snip reports **NET** savings — input saved *minus* the cost of any re-read it induced (recovering a spill) — not an inflated gross number. That is the figure `/snip-gain` stands behind.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Why NET, not gross</div>
    <div class="callout__body">Gross is how much smaller the output got. NET subtracts the tokens the model spends if it later re-reads something snip spilled to disk — the honest number, because over-compressing can quietly cost more than it saves. Token counts are fast estimates, not exact billing, so treat percentages as ± and hedge with <code>~</code>.</div>
  </div>
</div>

## What snip Does Not Do

- It **never injects markdown or prose** into the model's context — it compacts the tool output, it does not add words.
- It **never writes to your source files.** All of snip's state — config, stats, the session cache, spills, the binary itself — lives under its own data directory, never in your repo.
- It **never breaks Claude Code.** snip's hooks always exit 0: on any error, panic, or unsupported platform, you get the original tool output unchanged. A no-inflation guard means snip never hands back a view larger than the original — a Read that would save less than ~5% is left untouched.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Safe by default</div>
    <div class="callout__body">If snip can't help — offline, an unsupported platform, a file too large, anything unexpected — it gets out of the way and passes the original output straight through. The worst case is no savings, never a broken session.</div>
  </div>
</div>

## Where to Go Next

- **[Installation]({{ '/docs/installation/' | relative_url }})** — the two-line plugin install and what happens on first run.
- **[Quick start]({{ '/docs/quick-start/' | relative_url }})** — see snip compact real output and check your savings with `/snip-gain`.
