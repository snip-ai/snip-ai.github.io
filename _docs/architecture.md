---
title: Architecture
description: How snip works — surfaces dispatched to optimizers, the lifecycle of one hook call, and the always-exit-0 guarantees that make it safe to leave on.
badges:
  - { text: "How it works", variant: accent }
---

snip sits between a Claude Code tool and the model: when a tool produces a big chunk of output, snip rewrites that output to be smaller before the model ever sees it, then gets out of the way. This page explains the mechanism — how a single tool call flows through snip, and the guarantees that make it safe to leave on permanently.

Two terms up front. A **surface** is a Claude Code tool whose input or output snip is allowed to touch (Read, Bash, Grep, Glob, plus Edit and Write for safety). A **hook** is a callback Claude Code fires around a tool; snip is wired to these so it can act at the right moment.

## The Framework Idea

snip is one small native binary. For each surface it dispatches the tool's data to an **optimizer** — the component that knows how to compact that kind of output. There are three optimizers: `read` (for Read), `command` (for Bash), and `search` (for Grep and Glob).

The design principle is **declarative-first**. Most of what an optimizer does is expressed as plain data — a catalog of recognized commands and a fixed vocabulary of transforms, with no regex and no scripting. Only one job needs real code: reshaping source files on Read, where snip parses the actual syntax tree to strip comments and collapse code structurally. Everything data can express stays data; the dedicated code path is reserved for what data cannot.

## Surfaces and Hooks

Each surface is wired to exactly one Claude Code hook. `PostToolUse` fires *after* a tool runs, so snip rewrites the tool's **output**. `PreToolUse` fires *before*, so snip rewrites the tool's **input**.

| Surface | Hook | What snip does |
|---|---|---|
| Read | `PostToolUse` | strips comments and collapses code (the `read` optimizer) |
| Grep / Glob | `PostToolUse` | groups by file and directory, dedupes, truncates (the `search` optimizer) |
| Bash | `PreToolUse` | runs the command and compacts recognized output (the `command` optimizer) |
| Edit / Write | `PreToolUse` | keeps your Edits applying to the real file bytes; guards a Write that would save a compacted view |
| — | `PreCompact` | clears this session's cache (dedupe entries and spills) |
| — | `SessionStart` | checks that the binary version matches the plugin |

Read, Grep, and Glob are *output* surfaces — they shrink what comes back. Bash is special: it runs at `PreToolUse`, so snip executes your command itself and hands back the compacted result. Edit and Write are not about saving tokens at all; they exist to keep code edits safe (see [Read]({{ '/docs/read/' | relative_url }})).

The two bottom rows are maintenance hooks, not surfaces — they keep state tidy and the binary current.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Timeouts</div>
    <div class="callout__body">Each tool hook is bounded at 15s by Claude Code; the maintenance hooks at 10s. The actual work is far under that — typical compaction is well under 15 ms.</div>
  </div>
</div>

## Lifecycle of One Hook Call

Here is what happens, in order, when the model Reads a file:

1. Claude Code runs the Read tool and produces the file's output.
2. The `PostToolUse` hook fires and hands snip the tool's output on its standard input.
3. snip checks the master switch. If snip is off, it prints nothing and stops here.
4. snip picks the optimizer for this surface — `read` — and checks that optimizer is enabled.
5. The optimizer rewrites the output: comments stripped, code collapsed per the configured mode.
6. snip returns the smaller output to Claude Code, which passes it to the model in place of the original.

The model sees the compacted output and nothing else. snip does **not** add a prose explanation, a wrapper, or any markdown into the model's context — it edits the tool *output* in place. The model gets the same signal in fewer tokens. zero markdown injected.

If no optimizer matches the output, or the result would not be smaller, snip prints nothing and the original output flows through untouched. That is called **pass-through**, and it is the safe default for every uncertain case.

```text
Claude Code runs Read
        │
        ▼
   PostToolUse hook ──► snip
                          │  master switch on?
                          │  optimizer enabled + matches?
                          ▼
                     rewrite output  ──►  smaller output to the model
                          │
                          └─ (anything uncertain) ──► pass-through, original kept
```

## The Guarantees (the Trust Story)

These are not aspirations — they are why snip is safe to leave on for every session.

- **Hooks always exit 0.** Any error, and even an internal panic, is caught; snip then returns the original output unchanged. A snip bug can never fail your tool call or block the session.
- **The hot path is fast and never blocks.** Token counting uses a cheap `bytes/4`-class estimate — no heavyweight tokenizer, no database on the path. Typical work is well under 15 ms. (Very large files, about 1 MB and up, are skipped entirely so a giant or minified file can't blow the latency budget.)
- **snip never writes to your source files.** All of its state — config, the stats database, the session cache, overflow spills, the binary itself — lives under your OS data dir. Your repo is never touched.
- **Nothing is injected in-band.** snip compacts the tool output; it never adds prose to the model's context. The model gets the same signal in fewer tokens.
- **A no-inflation guard.** snip never emits a view larger than the original. A Read that wouldn't save at least ~5% is left untouched. snip can't cost you tokens.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Fail-safe by construction</div>
    <div class="callout__body">Offline, an unsupported platform, a missing tool, a corrupt download, an outright crash — every failure mode resolves to the same place: the original, unmodified tool output. snip can degrade, but it cannot break Claude Code.</div>
  </div>
</div>

## The Master Switch and Per-Optimizer Switches

snip has one global on/off and three optimizer on/offs, all in config.

- **Master switch** — `master_enabled` (default `true`). When off, every tool surface passes through immediately. `/snip-disable` turns it off, `/snip-enable` turns it back on. (The maintenance hooks still run — disabling snip does not stop cache cleanup or the version check.)
- **Per-optimizer switches** — `optimizers.<name>.enabled` (default `true`), where `<name>` is `read`, `command`, or `search`. Turn off just one surface without touching the rest.

```json
{
  "master_enabled": true,
  "optimizers": {
    "read":    { "enabled": true, "mode": "soft" },
    "command": { "enabled": true },
    "search":  { "enabled": true }
  }
}
```

An optimizer runs only if the master switch **and** its own switch are on. Set these by dotted path with `/snip-config` — see [Configuration]({{ '/docs/configuration/' | relative_url }}).

## When Output Is Still Too Big: Recoverable Overflow

Compaction shrinks output but can't guarantee a fit — a huge file may still be large after rewriting. For that, snip has a final stage: **recoverable overflow**. It shows a bounded view, writes the *full* rewritten output to a session file, and leaves a one-line breadcrumb pointing the model at that file — to be read only if the trimmed view isn't enough. Nothing is discarded.

Crucially, if the model does re-read a spill file, snip charges that re-read against its own savings. That is what makes the headline figure **NET** (input saved − the induced re-read cost) rather than an overstated gross number. Token counts are a `bytes/4`-class estimate, not an exact tokenizer, so treat the percentages as ± and directionally honest. The full mechanism is on the [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) page.

## See Also

- [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) — cap, spill, breadcrumb, and how recovery is accounted.
- [Configuration]({{ '/docs/configuration/' | relative_url }}) — the master switch, per-optimizer switches, and overflow budgets.
- [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) — what NET means and how `/snip-gain` reports it.
